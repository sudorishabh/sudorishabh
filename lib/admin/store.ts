import 'server-only';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

/*
  Where the admin panel reads and saves content.

  github — commits to the repository through the GitHub contents API; the
           host redeploys on push. Needs GITHUB_CONTENT_TOKEN (fine-grained,
           Contents: read & write) and GITHUB_CONTENT_REPO ("owner/name";
           Vercel's VERCEL_GIT_REPO_OWNER/SLUG are used when it is unset).
           GITHUB_CONTENT_BRANCH defaults to "main".
  local  — writes the files in this checkout. The default under `next dev`,
           or force it anywhere with ADMIN_STORAGE=local.

  Every file carries a version (its git blob SHA). Saves send the version
  they were based on, so a stale tab can't overwrite a newer change.
*/

export type StorageMode = 'github' | 'local' | 'none';

export interface StorageInfo {
  mode: StorageMode;
  /** Human-readable target, e.g. "owner/repo@main" or "local files". */
  target: string;
  /** Link to the repository branch, when there is one. */
  url?: string;
}

export interface StoredFile {
  text: string;
  version: string;
}

export interface SaveResult {
  version: string;
  /** Commit page on GitHub (github mode only). */
  commitUrl?: string;
}

export interface FileEntry {
  name: string;
  path: string;
  size: number;
}

export interface Change {
  message: string;
  date: string;
  url: string;
  author: string;
}

export class StoreError extends Error {
  constructor(
    readonly code: 'conflict' | 'unconfigured' | 'forbidden' | 'upstream',
    message: string,
  ) {
    super(message);
  }
}

/** Paths the admin may touch. Everything else is refused. */
const WRITABLE = [/^content\/data\/[a-z-]+\.json$/, /^public\/images\/(?:[a-z0-9-]+\/)*[a-z0-9][a-z0-9._-]*\.(?:webp|png|jpe?g|gif|avif)$/];
const LISTABLE = [/^public\/images(?:\/[a-z0-9-]+)*$/];

function assertPath(p: string, rules: RegExp[]) {
  if (p.includes('..') || !rules.some((r) => r.test(p))) throw new StoreError('forbidden', `Path not allowed: ${p}`);
}

/** Same hash git gives a blob, so local and GitHub versions mean the same thing. */
const blobSha = (bytes: Buffer) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

function githubConfig() {
  const token = process.env.GITHUB_CONTENT_TOKEN;
  const owner = process.env.VERCEL_GIT_REPO_OWNER;
  const slug = process.env.VERCEL_GIT_REPO_SLUG;
  const repo = process.env.GITHUB_CONTENT_REPO || (owner && slug ? `${owner}/${slug}` : '');
  const branch = process.env.GITHUB_CONTENT_BRANCH || 'main';
  return token && repo ? { token, repo, branch } : null;
}

export function storageInfo(): StorageInfo {
  const gh = githubConfig();
  if (process.env.ADMIN_STORAGE === 'local') return { mode: 'local', target: 'local files' };
  if (gh) return { mode: 'github', target: `${gh.repo}@${gh.branch}`, url: `https://github.com/${gh.repo}/tree/${gh.branch}` };
  if (process.env.NODE_ENV !== 'production') return { mode: 'local', target: 'local files' };
  return { mode: 'none', target: 'not configured' };
}

/* ── local files ─────────────────────────────────────────────────────── */

const abs = (p: string) => path.join(process.cwd(), ...p.split('/'));

const local = {
  async read(p: string): Promise<StoredFile | null> {
    try {
      const bytes = await readFile(abs(p));
      return { text: bytes.toString('utf8'), version: blobSha(bytes) };
    } catch {
      return null;
    }
  },

  async write(p: string, bytes: Buffer, base: string | null): Promise<SaveResult> {
    const current = await local.read(p);
    if (base !== null && current && current.version !== base) {
      throw new StoreError('conflict', 'This file changed since you opened it. Reload to get the latest version.');
    }
    await mkdir(path.dirname(abs(p)), { recursive: true });
    // Write beside the target and rename, so a crash never leaves half a file.
    const tmp = `${abs(p)}.${process.pid}.tmp`;
    await writeFile(tmp, bytes);
    await rename(tmp, abs(p));
    return { version: blobSha(bytes) };
  },

  async bytes(p: string): Promise<Buffer | null> {
    try {
      return await readFile(abs(p));
    } catch {
      return null;
    }
  },

  async list(dir: string): Promise<FileEntry[]> {
    try {
      const names = await readdir(abs(dir), { withFileTypes: true });
      const files = names.filter((n) => n.isFile() && !n.name.startsWith('.'));
      return Promise.all(files.map(async (n) => ({ name: n.name, path: `${dir}/${n.name}`, size: (await stat(abs(`${dir}/${n.name}`))).size })));
    } catch {
      return [];
    }
  },
};

/* ── GitHub contents API ─────────────────────────────────────────────── */

async function gh(pathname: string, init: RequestInit = {}) {
  const cfg = githubConfig();
  if (!cfg) throw new StoreError('unconfigured', 'GitHub storage is not configured.');
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}${pathname}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 401 || res.status === 403) throw new StoreError('forbidden', 'GitHub refused the token. Check that it can read and write repository contents.');
  return { res, cfg };
}

const contentsPath = (p: string) => `/contents/${p.split('/').map(encodeURIComponent).join('/')}`;

const github = {
  async read(p: string): Promise<StoredFile | null> {
    const cfg = githubConfig();
    const { res } = await gh(`${contentsPath(p)}?ref=${encodeURIComponent(cfg?.branch ?? '')}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new StoreError('upstream', `GitHub returned ${res.status} reading ${p}.`);
    const json = (await res.json()) as { sha: string; content?: string; encoding?: string };
    if (json.encoding === 'base64' && json.content) {
      return { text: Buffer.from(json.content, 'base64').toString('utf8'), version: json.sha };
    }
    // Files over 1 MB come without inline content; ask for the raw bytes.
    const raw = await gh(`${contentsPath(p)}?ref=${encodeURIComponent(cfg?.branch ?? '')}`, { headers: { Accept: 'application/vnd.github.raw+json' } });
    return { text: await raw.res.text(), version: json.sha };
  },

  async write(p: string, bytes: Buffer, base: string | null, message: string): Promise<SaveResult> {
    const cfg = githubConfig()!;
    // New files have no base; for uploads that may replace a file, look its SHA up.
    const sha = base ?? (await github.read(p).catch(() => null))?.version;
    const { res } = await gh(contentsPath(p), {
      method: 'PUT',
      body: JSON.stringify({ message, content: bytes.toString('base64'), branch: cfg.branch, ...(sha ? { sha } : {}) }),
    });
    if (res.status === 409 || res.status === 422) {
      throw new StoreError('conflict', 'This file changed on GitHub since you opened it. Reload to get the latest version.');
    }
    if (!res.ok) throw new StoreError('upstream', `GitHub returned ${res.status} saving ${p}.`);
    const json = (await res.json()) as { content: { sha: string }; commit: { html_url: string } };
    return { version: json.content.sha, commitUrl: json.commit.html_url };
  },

  async bytes(p: string): Promise<Buffer | null> {
    const cfg = githubConfig();
    const { res } = await gh(`${contentsPath(p)}?ref=${encodeURIComponent(cfg?.branch ?? '')}`, { headers: { Accept: 'application/vnd.github.raw+json' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new StoreError('upstream', `GitHub returned ${res.status} reading ${p}.`);
    return Buffer.from(await res.arrayBuffer());
  },

  async list(dir: string): Promise<FileEntry[]> {
    const cfg = githubConfig();
    const { res } = await gh(`${contentsPath(dir)}?ref=${encodeURIComponent(cfg?.branch ?? '')}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new StoreError('upstream', `GitHub returned ${res.status} listing ${dir}.`);
    const items = (await res.json()) as { type: string; name: string; path: string; size: number }[];
    return items.filter((i) => i.type === 'file' && !i.name.startsWith('.')).map(({ name, path, size }) => ({ name, path, size }));
  },
};

/* ── public API ──────────────────────────────────────────────────────── */

function adapter() {
  const { mode } = storageInfo();
  if (mode === 'none') {
    throw new StoreError('unconfigured', 'Saving is not configured. Set GITHUB_CONTENT_TOKEN and GITHUB_CONTENT_REPO, or ADMIN_STORAGE=local.');
  }
  return mode === 'github' ? github : local;
}

/** Reads a file in the store, falling back to the copy bundled with this build when saving isn't configured. */
export async function readFileText(p: string): Promise<StoredFile | null> {
  assertPath(p, WRITABLE);
  return storageInfo().mode === 'none' ? local.read(p) : adapter().read(p);
}

/** Raw bytes of a stored file (images), current even before a redeploy. */
export async function readFileBytes(p: string): Promise<Buffer | null> {
  assertPath(p, WRITABLE);
  return storageInfo().mode === 'none' ? local.bytes(p) : adapter().bytes(p);
}

export async function saveFile(p: string, bytes: Buffer, base: string | null, message: string): Promise<SaveResult> {
  assertPath(p, WRITABLE);
  return adapter().write(p, bytes, base, message);
}

export async function listFiles(dir: string): Promise<FileEntry[]> {
  assertPath(dir, LISTABLE);
  return storageInfo().mode === 'none' ? local.list(dir) : adapter().list(dir);
}

/** The latest commits that touched site content (github mode only). */
export async function recentChanges(limit = 6): Promise<Change[]> {
  if (storageInfo().mode !== 'github') return [];
  try {
    const cfg = githubConfig()!;
    const { res } = await gh(`/commits?sha=${encodeURIComponent(cfg.branch)}&path=content%2Fdata&per_page=${limit}`);
    if (!res.ok) return [];
    const commits = (await res.json()) as { html_url: string; commit: { message: string; author: { name: string; date: string } } }[];
    return commits.map((c) => ({ message: c.commit.message.split('\n')[0], date: c.commit.author.date, url: c.html_url, author: c.commit.author.name }));
  } catch {
    return [];
  }
}

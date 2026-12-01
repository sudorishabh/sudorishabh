# sudorishabh.com

Personal site of Rishabh Negi. Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4.

- `/` — portfolio: dot-matrix hero, Ask my portfolio, stack, work with expandable galleries, open source, experience, writing, contact, a ⌘K command menu with a small terminal, and a printable résumé at `/#cv`
- `/writing` and `/writing/<slug>` — notes index and reader, with an RSS feed at `/writing/rss.xml`
- `/scraps` — photos, thoughts, quotes, links and music in a masonry wall with a lightbox

## Run it

```bash
pnpm install
pnpm dev         # http://localhost:3000
pnpm build       # production build
pnpm start       # serve the build
pnpm typecheck   # tsc --noEmit
pnpm lint
```

## Edit content

Edit everything in the admin panel at `/admin` (below), or by hand in the JSON files in `content/data/`. Either way no component changes are needed.

| File | What it controls |
| --- | --- |
| `content/data/profile.json` | Name, intro, contact details, contact note, footer sign-off |
| `content/data/socials.json` | Profile links (icon is a key of `BRAND` in `content/icons.ts`) |
| `content/data/skills.json` | Stack categories and tools |
| `content/data/projects.json` | Work: projects, links, galleries |
| `content/data/experience.json` | Jobs, education, certifications and talks |
| `content/data/github.json` | GitHub account, pinned repositories, language mix |
| `content/data/now.json` | The "Now" panel (`null` hides it) |
| `content/data/notes.json` | Writing notes and topic colours |
| `content/data/scraps.json` | The scraps wall |
| `content/data/ask.json` | Suggested questions under "Ask my portfolio" |
| `content/data/settings.json` | Palette, default theme, surfaces, hero background, logo style, motion, writing and scraps layout |

`content/portfolio.ts`, `notes.ts`, `scraps.ts` and `lib/config.ts` type this data and derive what components read. `content/icons.ts` holds brand glyphs and the tech → logo/colour registry.

Sections render only when they have content. An empty experience, pinned-repo list, "Now", notes or scraps hides the matching section, its dock entry, its command-menu items and its links, and the section numbering closes up. Fill one in and it appears.

A few features wait for data:

- **Stack timeline** — give every tool a "using since" year and the play/scrub timeline appears.
- **Contribution heatmap** — loaded live from GitHub on the server and refreshed daily (`GITHUB_TOKEN` switches to the GraphQL API). To pin one by hand, add `"calendar": [{ "date": "2026-03-14", "count": 6 }, …]` to `github.json`.
- **Screenshots** — set a project's cover image or gallery images (16:10). Until then an illustrated placeholder is drawn: `editor`, `dashboard`, `terminal`, `chat` or `mobile`. A terminal project can set its own commands and output under `term`.

Projects, notes and scraps can be marked **draft**: they stay in the admin panel but are left off the site, its feed and its command menu.

Images go in `public/images/` and are referenced as `/images/…`.

## Admin panel

`/admin` is a password-protected editor for every file above, plus a media library for images.

- **Sign in** with `ADMIN_PASSWORD`. Sessions are an HttpOnly cookie signed with `ADMIN_SESSION_SECRET` (falls back to the password, so changing it signs you out everywhere) and last seven days.
- **Saving in production** commits the changed JSON file (or uploaded image) to the repository through the GitHub API. The host redeploys on push, so changes go live in about a minute. Each save is one commit, so history and rollback come from git.
- **Saving in development** (`pnpm dev`) writes straight to the files in your checkout. Commit them yourself.
- **Conflicts** — every save carries the version it was based on. If the file changed meanwhile (another tab, a push), the save is refused and the editor offers a reload.
- **Validation** — one schema per file in `lib/admin/docs.ts` drives both the form and the server-side checks. To add a field, add it to the type, the JSON and that schema.
- **Images** — PNG, JPEG, WebP, GIF or AVIF up to 4 MB, type-checked from the file's bytes. SVG uploads are refused because they can carry script.

Environment (copy `.env.example` to `.env.local`):

| Variable | Needed for |
| --- | --- |
| `ADMIN_PASSWORD` | Signing in. Without it the panel stays locked. |
| `ADMIN_SESSION_SECRET` | Optional. A long random string to sign sessions with. |
| `GITHUB_CONTENT_TOKEN` | Saving in production. A fine-grained token for this repository with **Contents: Read and write**. |
| `GITHUB_CONTENT_REPO` | `owner/name`. On Vercel it defaults to the deployed repository. |
| `GITHUB_CONTENT_BRANCH` | Branch to commit to. Defaults to `main`. |
| `ADMIN_STORAGE` | Set to `local` to write files on disk in production (a VPS with a persistent checkout). |
| `GITHUB_TOKEN` | Optional, read-only: the contribution heatmap via GraphQL. |
| `ANTHROPIC_API_KEY` | Optional: turns on Ask my portfolio. |

Without a content token in production the panel opens read-only, showing the content bundled with the deploy.

## Ask my portfolio

A panel under the hero where visitors ask questions about the site. `POST /api/ask` answers with Claude (`claude-opus-5-5`, low effort) using only the site's own content: every section becomes an entry with an id (`lib/ask/context.ts`), the model cites the ids it used, and the panel shows them as links back to the section. The prompt is built on the server from the content files, so visitors can only send questions, not instructions.

- Set `ANTHROPIC_API_KEY` on the server to turn it on. Without it the panel, its command-menu entry and the terminal's `ask` command are hidden.
- The menu sends any query of three or more characters to Ask; the terminal has `ask <question>`.
- Questions are capped at 400 characters, follow-ups send the last three exchanges, and each IP gets 8 questions a minute (per server instance).
- Suggested questions live in `content/data/ask.json`. Keep them answerable from what's on the page.

## Theming

Colours are CSS variables generated by `lib/theme/palette.ts` and exposed to Tailwind as `bg-surface`, `text-fg-muted`, `border-line`, `text-c1`…`text-c5`, `bg-accent`, etc. The root layout renders both themes into one stylesheet and an inline script applies the visitor's choice before first paint, so there is no flash. The toggle is remembered in `localStorage` under `pf-theme`.

## Keyboard

- `⌘K` / `Ctrl K` or `/` — command menu
- `` ` `` or type `>` in the menu — terminal (`help` lists commands, `ask <question>` asks the portfolio)
- `←` `→` `Esc` — project galleries and the scraps lightbox
- `Esc` — close the résumé; `⌘P` prints it

import Anthropic from '@anthropic-ai/sdk';
import { ask, askEnabled, MAX_HISTORY, MAX_QUESTION, type AskTurn } from '@/lib/ask/server';

/*
  POST { messages: [{ role, content }, …] } → { answer, sources }.
  The last message is the visitor's question; earlier ones are the thread so
  far. Only plain text turns are accepted, and the prompt is built server-side.
*/

const MAX_ANSWER = 2000;
const WINDOW_MS = 60_000;
const PER_WINDOW = 8;

/* Best effort: per instance, so a cold start resets it. Enough to stop a stuck loop or a casual flood. */
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const t = Date.now();
  const recent = (hits.get(ip) ?? []).filter((x) => t - x < WINDOW_MS);
  recent.push(t);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > PER_WINDOW;
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

function parseTurns(body: unknown): AskTurn[] | null {
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_HISTORY + 1) return null;
  const turns: AskTurn[] = [];
  for (const [i, m] of raw.entries()) {
    const role = (m as { role?: unknown })?.role;
    const content = (m as { content?: unknown })?.content;
    // Strictly alternating, starting and ending with the visitor.
    const want = i % 2 === 0 ? 'user' : 'assistant';
    if (role !== want || typeof content !== 'string' || !content.trim()) return null;
    if (content.length > (role === 'user' ? MAX_QUESTION : MAX_ANSWER)) return null;
    turns.push({ role: want, content: content.trim() });
  }
  return turns.at(-1)?.role === 'user' ? turns : null;
}

export async function POST(req: Request) {
  if (!askEnabled()) return json({ error: 'Ask is not configured.' }, 503);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (limited(ip)) return json({ error: 'Too many questions. Try again in a minute.' }, 429);

  const turns = parseTurns(await req.json().catch(() => null));
  if (!turns) return json({ error: 'Send messages as alternating user and assistant text, ending with a question.' }, 400);

  try {
    return json(await ask(turns));
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'Busy right now. Try again shortly.' }, 429);
    if (e instanceof Anthropic.APIError) console.error(`ask: API error ${e.status}`, e.message);
    else console.error('ask:', e);
    return json({ error: 'Could not reach the model.' }, 502);
  }
}

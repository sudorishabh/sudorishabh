'use client';

import { useImperativeHandle, useRef, useState, type FormEvent, type Ref } from 'react';
import { ASK_SUGGESTIONS } from '@/content/ask';
import { ICONS } from '@/content/icons';
import { profile } from '@/content/portfolio';
import { ASK_BY_ID, ASK_ENTRIES } from '@/lib/ask/context';
import { Icon } from '@/components/icons';
import { MONO_LABEL } from '@/components/section-header';

/** Lets the command menu and terminal ask a question or focus the input. */
export interface AskHandle {
  ask: (q: string) => void;
  focus: () => void;
}

interface Turn {
  id: number;
  q: string;
  pending?: boolean;
  answer?: string;
  sources?: string[];
  meta?: string;
  failed?: string;
}

const MAX_QUESTION = 400;
/** Earlier exchanges sent along so follow-ups make sense (matches the route's limit). */
const HISTORY = 3;
const LINK = 'text-fg underline decoration-line-strong underline-offset-[3px] transition-colors duration-200 hover:decoration-fg-subtle';

function Dots() {
  return (
    <span
      aria-hidden='true'
      className='inline-flex items-center gap-[3px]'>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className='size-1 animate-typing-dot rounded-full bg-accent'
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

function Avatar() {
  return (
    <span
      aria-hidden='true'
      className='relative grid size-[26px] flex-none place-items-center overflow-hidden rounded-full bg-surface-2 font-serif text-[11px] text-fg-subtle italic shadow-[inset_0_0_0_1px_var(--line-strong)]'>
      {profile.initials}
      {profile.photo && (
        // eslint-disable-next-line @next/next/no-img-element -- 26px decorative avatar, already loaded by the hero
        <img
          src={profile.photo}
          alt=''
          loading='lazy'
          className='absolute inset-0 size-full object-cover'
        />
      )}
    </span>
  );
}

/**
 * "Ask my portfolio": questions answered by Claude from this page's content
 * only, with cited sections that scroll to the source.
 */
export function AskPortfolio({ ref, goTo }: { ref?: Ref<AskHandle>; goTo: (id: string) => void }) {
  const [thread, setThread] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const busyRef = useRef(false);
  const nextId = useRef(0);

  const scrollLog = () =>
    requestAnimationFrame(() => {
      const el = logRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });

  const ask = async (raw: string, history: Turn[] = thread) => {
    const q = raw.trim().slice(0, MAX_QUESTION);
    if (!q || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const id = ++nextId.current;
    const messages = history
      .filter((t) => t.answer)
      .slice(-HISTORY)
      .flatMap((t) => [
        { role: 'user', content: t.q },
        { role: 'assistant', content: t.answer as string },
      ]);
    messages.push({ role: 'user', content: q });
    setThread([...history, { id, q, pending: true }]);
    setInput('');
    scrollLog();

    const t0 = performance.now();
    let patch: Partial<Turn>;
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages }) });
      const data = (await res.json().catch(() => ({}))) as { answer?: string; sources?: string[]; error?: string };
      if (!res.ok || !data.answer) throw new Error(res.status === 429 ? (data.error ?? 'Too many questions.') : '');
      const sources = (data.sources ?? []).filter((s) => ASK_BY_ID[s]);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      patch = { answer: data.answer, sources, meta: `${secs}s · ${sources.length || 'no'} source${sources.length === 1 ? '' : 's'}` };
    } catch (e) {
      patch = { failed: (e instanceof Error && e.message) || 'Couldn’t reach the model just now.' };
    }
    busyRef.current = false;
    setBusy(false);
    setThread((th) => th.map((t) => (t.id === id ? { ...t, ...patch, pending: false } : t)));
    scrollLog();
  };

  useImperativeHandle(ref, () => ({ ask: (q) => void ask(q), focus: () => inputRef.current?.focus({ preventScroll: true }) }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  const retry = (t: Turn) => void ask(t.q, thread.filter((x) => x.id !== t.id));

  const live = !!input.trim() && !busy;

  return (
    <section
      id='ask'
      aria-labelledby='ask-title'
      className='scroll-mt-6 pt-[72px]'>
      <div
        data-reveal=''
        className='overflow-hidden rounded-2xl border border-line bg-surface/72'>
        <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-5 pt-4 pb-3'>
          <h2
            id='ask-title'
            className={`flex items-center gap-[9px] ${MONO_LABEL} tracking-[0.08em] text-fg uppercase`}>
            <Icon
              d={ICONS.ask}
              size={13}
              strokeWidth={1.8}
              className='text-accent'
            />
            Ask my portfolio
          </h2>
          <p className={`${MONO_LABEL} text-fg-subtle`}>Grounded in {ASK_ENTRIES.length} entries on this page</p>
        </div>

        {thread.length === 0 ? (
          <div className='flex flex-col gap-3.5 px-5 pb-[18px]'>
            <p className='max-w-[56ch] text-[14.5px] leading-[1.6] text-pretty text-fg-muted'>
              Ask anything about my work. Answers only use what’s on this page and cite their sources. If something isn’t here, it’ll say so.
            </p>
            {ASK_SUGGESTIONS.length > 0 && (
              <ul
                aria-label='Suggested questions'
                className='flex flex-wrap gap-1.5'>
                {ASK_SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type='button'
                      onClick={() => void ask(s)}
                      className='h-[30px] rounded-full border border-line-strong px-3 text-[13px] text-fg-muted transition-colors duration-200 hover:border-fg-subtle hover:bg-surface-2 hover:text-fg'>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <ol
            ref={logRef}
            aria-live='polite'
            aria-label='Conversation'
            className='flex max-h-[460px] flex-col gap-6 overflow-y-auto px-5 pt-1 pb-[22px]'>
            {thread.map((t) => (
              <li
                key={t.id}
                className='flex flex-col gap-3'>
                <p className='max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-surface-2 px-3.5 py-2 text-[14px] leading-[1.5] text-pretty text-fg'>{t.q}</p>
                <div className='flex items-start gap-3'>
                  <Avatar />
                  <div className='flex min-w-0 flex-1 flex-col gap-2.5 pt-0.5'>
                    {t.pending && (
                      <p className={`inline-flex min-h-6 items-center gap-[9px] ${MONO_LABEL} text-fg-subtle`}>
                        <Dots />
                        Reading the page
                      </p>
                    )}
                    {t.answer && (
                      <>
                        <p className='text-[15px] leading-[1.65] text-pretty text-fg'>{t.answer}</p>
                        {!!t.sources?.length && (
                          <ul
                            aria-label='Sources'
                            className='flex flex-wrap gap-1.5'>
                            {t.sources.map((id) => {
                              const e = ASK_BY_ID[id];
                              return (
                                <li key={id}>
                                  <a
                                    href={`#${e.target}`}
                                    onClick={(ev) => {
                                      ev.preventDefault();
                                      goTo(e.target);
                                    }}
                                    className='inline-flex h-6 items-center gap-1.5 rounded-full border border-line-strong pr-2.5 pl-2 font-mono text-[11px] leading-none font-medium text-fg-muted transition-colors duration-200 hover:border-fg-subtle hover:text-fg'>
                                    <span
                                      className='size-1.5 rounded-full'
                                      style={{ background: e.tone }}
                                    />
                                    {e.label}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                        <p className='font-mono text-[10.5px] leading-[1.4] font-medium text-fg-subtle'>{t.meta}</p>
                      </>
                    )}
                    {t.failed && (
                      <p className='text-[14px] leading-[1.6] text-fg-muted'>
                        {t.failed}{' '}
                        <button
                          type='button'
                          onClick={() => retry(t)}
                          className={LINK}>
                          Try again
                        </button>{' '}
                        or{' '}
                        <a
                          href={`mailto:${profile.email}`}
                          className={LINK}>
                          email me
                        </a>
                        .
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        <form
          onSubmit={submit}
          className='flex items-center gap-1.5 border-t border-line py-2 pr-2 pl-5 transition-colors duration-200 focus-within:bg-surface-2/60'>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            type='text'
            maxLength={MAX_QUESTION}
            autoComplete='off'
            aria-label='Ask a question about my work'
            placeholder='Ask about projects, stack, how I work…'
            className='h-[38px] min-w-0 flex-1 border-0 bg-transparent text-[14.5px] text-fg outline-none placeholder:text-fg-subtle'
          />
          {thread.length > 0 && (
            <button
              type='button'
              disabled={busy}
              onClick={() => {
                setThread([]);
                inputRef.current?.focus();
              }}
              className={`h-[30px] flex-none rounded-full px-2.5 ${MONO_LABEL} leading-none text-fg-subtle transition-colors duration-200 hover:bg-surface-2 hover:text-fg disabled:opacity-50`}>
              Clear
            </button>
          )}
          <button
            type='submit'
            aria-label='Send question'
            disabled={!live}
            className={`grid size-[38px] flex-none place-items-center rounded-full transition-colors duration-200 ${live ? 'bg-accent text-on-accent' : 'bg-surface-2 text-fg-subtle'}`}>
            <Icon
              d='M12 19V5M6 11l6-6 6 6'
              size={15}
            />
          </button>
        </form>
      </div>
    </section>
  );
}

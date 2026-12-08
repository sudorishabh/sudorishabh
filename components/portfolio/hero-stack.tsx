'use client';

import { education, experience, projects, skills } from '@/content/portfolio';
import { logoFor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { LogoImg } from '@/components/logo-img';
import { MONO_LABEL } from '@/components/section-header';

/** Daily drivers first, then by the year each tool was picked up. */
const TOOLS = skills
  .flatMap((c) => c.items.map((it) => ({ ...it, cat: c.category })))
  .sort((a, b) => (b.core ? 1 : 0) - (a.core ? 1 : 0) || (a.since ?? 9999) - (b.since ?? 9999));

/** Tooltip for one tool: category, years used and where it was used. */
function describe(name: string, cat: string, since?: number) {
  const k = name.toLowerCase();
  const where = new Set<string>();
  experience.forEach((e) => e.stack.some((t) => t.toLowerCase() === k) && where.add(e.company));
  education.forEach((e) => e.stack.some((t) => t.toLowerCase() === k) && where.add(e.short));
  projects.forEach((p) => p.tech.some((t) => t.toLowerCase() === k) && where.add(p.title));
  return [name, cat, since ? `since ${since}` : '', where.size ? `used at ${[...where].join(', ')}` : ''].filter(Boolean).join(' · ');
}

/** The stack as a row of tool chips under the intro. Hidden when there are no tools. */
export function HeroStack({ center }: { center: boolean }) {
  const { dark } = useTheme();
  if (!TOOLS.length) return null;

  return (
    <div
      id='skills'
      className={`flex flex-col gap-2.5 ${center ? 'items-center' : 'items-start'}`}>
      <p className={`${MONO_LABEL} text-fg-subtle`}>Stack</p>
      <ul
        aria-label='Stack'
        className={`flex flex-wrap gap-1.5 ${center ? 'justify-center' : 'justify-start'}`}>
        {TOOLS.map((it) => {
          const lg = logoFor(it.name, dark);
          return (
            <li
              key={it.name}
              title={describe(it.name, it.cat, it.since)}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-surface pr-2.5 pl-2 text-[12.5px] ${it.core ? 'font-medium text-fg' : 'text-fg-muted'}`}>
              <span
                aria-hidden='true'
                className='relative grid size-3.5 flex-none place-items-center'>
                <LogoImg
                  src={lg.logo}
                  size={14}
                  className='block size-full object-contain'
                  fallback={
                    <span
                      className='absolute inset-0 grid place-items-center rounded-[24%] font-mono text-[6px] leading-none font-bold'
                      style={{ background: lg.fbBg, color: lg.fbFg }}>
                      {lg.mono}
                    </span>
                  }
                />
              </span>
              {it.name}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

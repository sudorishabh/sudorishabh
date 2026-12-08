'use client';

import { useTheme } from '@/lib/theme/provider';
import { MoonIcon, SunIcon } from './icons';

export function ThemeToggle({ bordered = true, className = '' }: { bordered?: boolean; className?: string }) {
  const { dark, toggle } = useTheme();
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  return (
    <button
      type='button'
      onClick={(e) => toggle(e.currentTarget)}
      aria-label={label}
      title={label}
      className={`grid size-[34px] flex-none place-items-center rounded-full text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg ${bordered ? 'border border-line-strong' : ''} ${className}`}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

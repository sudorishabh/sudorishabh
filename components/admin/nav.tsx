'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/icons';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

/** Sidebar links on wide screens, a scrolling strip on narrow ones. */
export function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label='Admin sections'
      className='-mx-1 flex gap-0.5 overflow-x-auto px-1 md:mx-0 md:flex-col md:overflow-visible md:px-0'>
      {items.map((item) => {
        const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`flex h-9 flex-none items-center gap-2.5 rounded-[10px] px-3 text-[13.5px] transition-colors duration-150 ${
              active ? 'bg-surface-2 font-medium text-fg' : 'text-fg-muted hover:bg-surface-2/60 hover:text-fg'
            }`}>
            <Icon
              d={item.icon}
              size={15}
              strokeWidth={1.8}
              className={active ? 'text-accent' : ''}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

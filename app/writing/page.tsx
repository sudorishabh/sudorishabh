import type { Metadata } from 'next';
import { profile } from '@/content/portfolio';
import { WritingIndex } from '@/components/writing/writing-index';
import { WritingShell } from '@/components/writing/writing-shell';

export const metadata: Metadata = {
  title: `Writing — ${profile.name}`,
  description: `Notes by ${profile.name} on building product interfaces and the systems behind them.`,
  alternates: { types: { 'application/rss+xml': '/writing/rss.xml' } },
};

export default function WritingPage() {
  return (
    <WritingShell>
      <WritingIndex />
    </WritingShell>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NOTES } from '@/content/notes';
import { profile } from '@/content/portfolio';
import { Article } from '@/components/writing/article';
import { WritingShell } from '@/components/writing/writing-shell';

type Params = { slug: string };

/** Every note is prerendered; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return NOTES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const note = NOTES.find((n) => n.slug === slug);
  if (!note) return {};
  return {
    title: `${note.title} — ${profile.name}`,
    description: note.excerpt,
    openGraph: { type: 'article', title: note.title, description: note.excerpt, publishedTime: note.date },
  };
}

export default async function NotePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const note = NOTES.find((n) => n.slug === slug);
  if (!note) notFound();
  return (
    <WritingShell>
      <Article note={note} />
    </WritingShell>
  );
}

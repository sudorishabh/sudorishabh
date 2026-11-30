import type { Metadata } from 'next';
import { profile } from '@/content/portfolio';
import { Portfolio } from '@/components/portfolio/portfolio';

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: profile.intro,
};

export default function Home() {
  return <Portfolio />;
}

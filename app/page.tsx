import { github } from '@/content/portfolio';
import { askEnabled } from '@/lib/ask/server';
import { getContributions } from '@/lib/github';
import { Portfolio } from '@/components/portfolio/portfolio';

/* Regenerated in the background once a day so the contribution graph stays current (matches CONTRIBUTIONS_REVALIDATE). */
export const revalidate = 86400;

/* Title and description come from the root layout, which derives them from the profile. */
export default async function Home() {
  const contributions = github.calendar ?? (await getContributions(github.username));
  return (
    <Portfolio
      contributions={contributions}
      askEnabled={askEnabled()}
    />
  );
}

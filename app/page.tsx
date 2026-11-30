import { github } from '@/content/portfolio';
import { Portfolio } from '@/components/portfolio/portfolio';

/* Title and description come from the root layout, which derives them from the profile. */
export default function Home() {
  return <Portfolio contributions={github.calendar} />;
}

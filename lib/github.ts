import type { ContributionDay } from './contrib';

/*
  Server-only: loads a public GitHub contribution calendar for the hero.

  With GITHUB_TOKEN set (any token, no scopes needed) it asks the GraphQL API,
  which is the supported route. Without one it reads the public calendar
  fragment GitHub serves to profile pages. Either way the result is cached
  and refreshed once a day, and any failure returns null so the page still
  renders — the hero simply falls back to its palette sweep.
*/

/** How often the calendar is refetched, in seconds. */
export const CONTRIBUTIONS_REVALIDATE = 60 * 60 * 24;

const LEVELS: Record<string, number> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

interface GraphQLDay {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}

async function fromGraphQL(login: string, token: string): Promise<ContributionDay[] | null> {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
    next: { revalidate: CONTRIBUTIONS_REVALIDATE },
  });
  if (!res.ok) return null;
  const json = await res.json();
  const weeks: { contributionDays: GraphQLDay[] }[] | undefined = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!weeks) return null;
  return weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
}

/**
 * The public calendar is a table of day cells carrying `data-date` and
 * `data-level`, each labelled by a <tool-tip for="…"> reading
 * "N contributions on …" (or "No contributions on …").
 */
export function parseCalendarHtml(html: string): ContributionDay[] | null {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(\d[\d,]*|No) contributions?\b/g)) {
    counts.set(m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, '')));
  }
  const days: ContributionDay[] = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    if (!date) continue;
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const level = Number(tag.match(/\bdata-level="(\d)"/)?.[1] ?? 0);
    days.push({ date, count: (id && counts.get(id)) || 0, level });
  }
  return days.length ? days : null;
}

async function fromProfilePage(login: string): Promise<ContributionDay[] | null> {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
    headers: { Accept: 'text/html' },
    next: { revalidate: CONTRIBUTIONS_REVALIDATE },
  });
  if (!res.ok) return null;
  return parseCalendarHtml(await res.text());
}

/** The last year of contributions for `login`, or null when GitHub can't be reached. */
export async function getContributions(login: string): Promise<ContributionDay[] | null> {
  try {
    const token = process.env.GITHUB_TOKEN;
    return (token && (await fromGraphQL(login, token))) || (await fromProfilePage(login));
  } catch {
    return null;
  }
}

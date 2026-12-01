/*
 * Every section of the portfolio is driven from the JSON files in
 * content/data — edit them in the admin panel at /admin, or by hand.
 * This module types that data and derives what the components read.
 *
 * Sections render only when they have something to show: an empty
 * `experience`, `github.pinned` or `now` hides that section, its dock entry
 * and its command-menu items. Fill them in and they appear.
 *
 * Images: put files in /public/images and reference them as '/images/name.webp'.
 */
import experienceData from "./data/experience.json";
import githubData from "./data/github.json";
import nowData from "./data/now.json";
import profileData from "./data/profile.json";
import projectsData from "./data/projects.json";
import skillsData from "./data/skills.json";
import socialsData from "./data/socials.json";
import { BRAND } from "./icons";
import { NOTES, WRITING_URL } from "./notes";

export interface Profile {
  name: string;
  initials: string;
  role: string;
  intro: string;
  focusLine: string;
  /** Hero portrait, 4:5. Without one, the initials are shown. */
  photo?: string;
  /** Text drawn in the interactive dot-matrix header. Empty = your name. */
  matrixText?: string;
  /** e.g. 'Available from March'. Shown in the terminal's `whoami`. */
  availability?: string;
  location: string;
  timezone: string;
  tzLabel: string;
  email: string;
  /** '#cv' opens the printable résumé generated from this data, or set a PDF path. */
  resumeUrl: string;
  site: string;
  signoff: string;
}

export interface Social {
  label: string;
  href: string;
  /** SVG path of the brand glyph. */
  icon: string;
}
/** Brand glyphs a social link can use (keys of BRAND). */
export type SocialIcon = keyof typeof BRAND;
export interface SkillItem {
  name: string;
  /** Year you started using it. Powers the stack timeline once every tool has one. */
  since?: number;
  /** Daily driver: renders brighter. */
  core?: boolean;
}
export interface SkillGroup {
  category: string;
  items: SkillItem[];
}
export type ProjectLayout = "editor" | "dashboard" | "terminal" | "mobile" | "chat";
export interface Shot {
  caption: string;
  image?: string;
}
/** Text in the terminal illustration. Any line left out keeps its default. */
export interface TermLines {
  /** Prompt directory. Default: ~/<id>. */
  cwd?: string;
  /** First command, typed out. Default: pnpm install. */
  command?: string;
  /** Dimmed output under it. */
  output?: string;
  /** After the ✓, then a highlighted value. */
  result?: string;
  resultValue?: string;
  /** Second command, typed out. Default: pnpm start. */
  command2?: string;
  /** After the ▸, then a highlighted value. Default: ready on <domain>. */
  status?: string;
  statusValue?: string;
}
export interface Project {
  id: string;
  title: string;
  year: string;
  kind: string;
  description: string;
  tech: string[];
  live?: string;
  repo?: string;
  domain: string;
  /** 1–5 → palette colour. */
  tone: number;
  /** Illustrated first slide, shown until you set `image`. */
  layout: ProjectLayout;
  image?: string;
  /** Kept in the admin panel but left off the site. */
  draft?: boolean;
  /** Terminal illustration text (layout 'terminal'). */
  term?: TermLines;
  /** Square app icon. Falls back to the first letter. */
  logo?: string;
  /** Gallery slides. The first uses the illustration or `image`. */
  shots: Shot[];
}
export interface Repo {
  name: string;
  desc: string;
  lang: string;
  stars: number;
  forks: number;
  href?: string;
}
export interface GitHubInfo {
  username: string;
  url: string;
  /**
   * null = load the calendar live from GitHub (refreshed daily; set GITHUB_TOKEN
   * to use the API). Or pin one by hand as [{ date: '2026-03-14', count: 6 }, …].
   */
  calendar: { date: string; count: number; level?: number }[] | null;
  repos?: number;
  prsMerged?: number;
  languages: { name: string; pct: number }[];
  pinned: Repo[];
}
export interface Job {
  period: string;
  role: string;
  company: string;
  current?: boolean;
  /** Powers the "used at …" readout when hovering a tool in the Stack section. */
  stack: string[];
  summary: string;
  logo?: string;
}
export interface School {
  period: string;
  degree: string;
  school: string;
  short: string;
  stack: string[];
  note: string;
  logo?: string;
}
export interface Achievement {
  title: string;
  issuer: string;
  year: string;
}
export interface NowItem {
  label: string;
  text: string;
}

export interface NowData {
  /** YYYY-MM-DD */
  updated: string;
  items: NowItem[];
}

const { contactNote: note, ...profileFields } = profileData;

export const profile: Profile = profileFields;

export const socials: Social[] = [
  ...(socialsData as { label: string; href: string; icon: SocialIcon }[]).map((s) => ({
    ...s,
    icon: BRAND[s.icon] ?? BRAND.writing,
  })),
  // Appears once there is something to read.
  ...(NOTES.length
    ? [{ label: "Writing", href: WRITING_URL, icon: BRAND.writing }]
    : []),
];

export const skills: SkillGroup[] = skillsData;

export const projects: Project[] = (projectsData as Project[]).filter((p) => !p.draft);

export const github: GitHubInfo = { calendar: null, ...(githubData as Partial<GitHubInfo>) } as GitHubInfo;

export const experience: Job[] = experienceData.jobs as Job[];

export const education: School[] = experienceData.education as School[];

export const achievements: Achievement[] = experienceData.achievements as Achievement[];

/** What you're doing right now. null hides the panel. */
export const now: NowData | null = nowData as NowData | null;

export const contactNote: string = note;

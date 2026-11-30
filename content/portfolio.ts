/*
 * Every section of the portfolio is driven from this file.
 *
 * Sections render only when they have something to show: an empty
 * `experience`, `github.pinned` or `now` hides that section, its dock entry
 * and its command-menu items. Fill them in and they appear.
 *
 * Images: put files in /public/images and reference them as '/images/name.webp'.
 */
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
  icon: string;
}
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
export type ProjectLayout = "editor" | "dashboard" | "terminal" | "mobile";
export interface Shot {
  caption: string;
  image?: string;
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

export const profile: Profile = {
  name: "Rishabh Negi",
  initials: "RN",
  role: "Software Engineer",
  intro:
    "I build fast product interfaces and the systems behind them — from the first pixel to the query plan.",
  focusLine: "Full-stack · TypeScript, React and Node",
  matrixText: "",
  location: "India · remote",
  timezone: "Asia/Kolkata",
  tzLabel: "IST",
  email: "rishabhnegi175@gmail.com",
  resumeUrl: "#cv",
  site: "sudorishabh.com",
  signoff: "Designed & built in India.",
};

export const socials: Social[] = [
  {
    label: "GitHub",
    href: "https://github.com/sudorishabh",
    icon: BRAND.github,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sudorishabh",
    icon: BRAND.linkedin,
  },
  // Appears once there is something to read.
  ...(NOTES.length
    ? [{ label: "Writing", href: WRITING_URL, icon: BRAND.writing }]
    : []),
];

export const skills: SkillGroup[] = [
  {
    category: "Interfaces",
    items: [
      { name: "TypeScript", core: true },
      { name: "React", core: true },
      { name: "Next.js", core: true },
      { name: "Tailwind CSS" },
      { name: "Framer Motion" },
    ],
  },
  {
    category: "Systems",
    items: [
      { name: "Node.js", core: true },
      { name: "PostgreSQL" },
      { name: "Prisma" },
      { name: "tRPC" },
    ],
  },
  {
    category: "Shipping",
    items: [{ name: "Docker" }, { name: "AWS" }, { name: "Vercel" }],
  },
];

export const projects: Project[] = [
  {
    id: "sudorishabh",
    title: "sudorishabh.com",
    year: "2026",
    kind: "This site",
    description:
      "A portfolio driven entirely from typed content files: an interactive dot-matrix hero, a command menu with a small terminal, and a printable résumé generated from the same data.",
    tech: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    live: "https://sudorishabh.com",
    repo: "https://github.com/sudorishabh/sudorishabh",
    domain: "sudorishabh.com",
    tone: 2,
    layout: "terminal",
    shots: [
      { caption: "Hero" },
      { caption: "Command menu" },
      { caption: "Résumé" },
    ],
  },
];

export const github: GitHubInfo = {
  username: "sudorishabh",
  url: "https://github.com/sudorishabh",
  calendar: null,
  languages: [],
  pinned: [],
};

export const experience: Job[] = [];

export const education: School[] = [];

export const achievements: Achievement[] = [];

/** What you're doing right now. null hides the panel. */
export const now: { updated: string; items: NowItem[] } | null = null;

export const contactNote =
  "Got something worth building? I read everything that lands.";

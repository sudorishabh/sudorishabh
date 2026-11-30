import { NOTES } from './notes';
import { achievements, education, experience, github, projects, skills } from './portfolio';

export interface SectionInfo {
  id: string;
  label: string;
  /** 1–5 → palette colour. */
  tone: number;
}

/*
  The dock, the command menu, the terminal's `ls` and the numbered section
  headers all read this list, so a section with no content disappears from
  every one of them at once and the numbering closes up behind it.
*/
const CANDIDATES: (SectionInfo & { show: boolean })[] = [
  { id: 'skills', label: 'Stack', tone: 1, show: skills.length > 0 },
  { id: 'work', label: 'Work', tone: 2, show: projects.length > 0 },
  { id: 'opensource', label: 'Open source', tone: 3, show: github.pinned.length > 0 },
  { id: 'experience', label: 'Experience', tone: 4, show: experience.length + education.length + achievements.length > 0 },
  { id: 'writing', label: 'Writing', tone: 5, show: NOTES.length > 0 },
  { id: 'contact', label: 'Contact', tone: 1, show: true },
];

export const SECTIONS: SectionInfo[] = CANDIDATES.filter((s) => s.show).map(({ id, label, tone }) => ({ id, label, tone }));

export const hasSection = (id: string): boolean => SECTIONS.some((s) => s.id === id);

/** '01', '02' … in the order the sections appear. */
export const sectionNumber = (id: string): string => String(SECTIONS.findIndex((s) => s.id === id) + 1).padStart(2, '0');

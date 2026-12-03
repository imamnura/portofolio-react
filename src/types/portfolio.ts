import type { Lang } from "../constants/dictionary";

export type Localized<T> = Record<Lang, T>;

export type SubMission = {
  id: string;
  title: string;
  /** English title when it differs from `title`. */
  titleEn?: string;
  summary: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
  scale: Localized<string>;
  url?: string;
};

export type Metric = {
  id: string;
  label: Localized<string>;
  context?: Localized<string>;
} & (
  | { kind: "counter"; value: number; prefix?: string; suffix?: string }
  | { kind: "text"; text: Localized<string> }
);

export type Profile = {
  name: string;
  location: string;
  phone: string;
  wa: string;
  email: string;
  linkedin: string;
  github: string;
  /** GitHub username for contribution chart (ghchart.rshah.org) */
  githubUsername: string;
  website: string;
  cvUrl: string;
  summary: Record<Lang, string>;
  /** Career start as "YYYY-MM", used to derive years of experience */
  careerStart: string;
};

export type Experience = {
  company: string;
  location: string;
  role: string;
  periodId: string;
  periodEn: string;
  highlightsId: string[];
  highlightsEn: string[];
  id?: string;
  current?: boolean;
  summary?: Localized<string>;
  stack?: string[];
  missions?: SubMission[];
};

export type Project = {
  title: string;
  descId: string;
  descEn: string;
  tags: string[];
  demoUrl: string;
  images: string[];
};

export type Certification = {
  title: string;
  /** English title when it differs from `title`. */
  titleEn?: string;
  issuer: string;
  descId: string;
  descEn: string;
};

export type SkillsMap = Record<string, string[]>;

export type Education = {
  school: string;
  location: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM" */
  end: string;
  gpa: number;
  gpaScale: number;
  degree: Localized<string>;
};

export type SiteData = {
  profile: Profile;
  skills: SkillsMap;
  experiences: Experience[];
  projects: Project[];
  certifications: Certification[];
  education: Education;
};

import "server-only";
import { getTranslations } from "next-intl/server";
import projects from "@/data/projects";
import { localizeProject } from "@/data/projects-i18n";
import { config } from "@/data/config";
import { competencies, skills, spokenLanguages } from "@/data/skills";
import { experience as experienceData, sortedExperience } from "@/data/experience";
import { educationTimeline, experienceTimeline } from "@/data/timeline";
import { experienceYears } from "@/data/profile";
import { pick } from "@/data/types";
import { getGithubProfile, GITHUB_USER } from "@/lib/github";
import { getCommittersRank } from "@/lib/committers";
import type { TimelineItem } from "@/components/profile/timeline";

/**
 * Rezyume uchun yagona ma'lumot manbai: /resume sahifasi ham, yuklab olinadigan PDF ham
 * (src/app/cv/[locale]/Husanbek_Suyunov_CV.pdf) shu funksiyadan foydalanadi.
 * Matnlar src/data/* va messages/*.json dan olinadi — CV'ni alohida tahrirlash shart emas.
 */

/** Rezyumedagi asosiy loyihalar tartibi */
export const KEY_PROJECT_IDS = [
  "itc-host",
  "itc-academy",
  "marosimgo",
  "itc-lms",
  "itc-academy-bot",
  "goodever",
];

export type ResumeProject = {
  id: string;
  title: string;
  category: string;
  description: string;
  role?: string;
  outcome?: string;
  inProgress: boolean;
  contributions: string[];
  capabilities: string[];
  live?: string;
  github?: string;
};

export type ResumeData = {
  name: string;
  title: string;
  location: string;
  currentRoles: { id: string; role: string; organization: string }[];
  contacts: { label: string; href: string }[];
  facts: { value: string; label: string }[];
  summary: string;
  competencies: { id: string; title: string; description: string }[];
  experience: TimelineItem[];
  projects: ResumeProject[];
  skills: { level: "core" | "familiar"; label: string; items: string[] }[];
  education: TimelineItem[];
  languages: { id: string; name: string; level: string }[];
  achievements: { text: string; href?: string }[];
  labels: {
    summary: string;
    competencies: string;
    experience: string;
    projects: string;
    skills: string;
    education: string;
    languages: string;
    achievements: string;
    current: string;
    role: string;
    contribution: string;
    capabilities: string;
    inProgress: string;
  };
};

export async function getResumeData(locale: string): Promise<ResumeData> {
  const [t, tl, tk, tp, ts, gh, rank] = await Promise.all([
    getTranslations({ locale, namespace: "resume" }),
    getTranslations({ locale, namespace: "cvSkills.langs" }),
    getTranslations({ locale, namespace: "cvSkills" }),
    getTranslations({ locale, namespace: "experienceSection" }),
    getTranslations({ locale, namespace: "projectsSection" }),
    getGithubProfile(),
    getCommittersRank(),
  ]);

  const years = experienceYears();
  const experience = experienceTimeline(locale, {
    present: tp("present"),
    kinds: {
      teaching: tp("kinds.teaching"),
      management: tp("kinds.management"),
      development: tp("kinds.development"),
    },
  });

  const keyProjects: ResumeProject[] = KEY_PROJECT_IDS.map((id) => projects.find((p) => p.id === id))
    .filter((p): p is (typeof projects)[number] => Boolean(p))
    .map((base) => {
      const p = localizeProject(base, locale);
      return {
        id: p.id,
        title: p.title,
        category: p.category,
        description: p.description,
        role: p.role ? pick(p.role, locale) : undefined,
        outcome: p.outcome ? pick(p.outcome, locale) : undefined,
        inProgress: p.status === "inProgress",
        contributions: (p.contributions ?? []).map((c) => pick(c, locale)),
        capabilities: (p.capabilities ?? []).map((c) => pick(c, locale)),
        live: p.live,
        github: p.github,
      };
    });

  const achievements: ResumeData["achievements"] = [
    { text: t("rank", { rank: rank.rank, total: rank.total, contribs: rank.contribs }), href: rank.url },
  ];
  if (gh) achievements.push({ text: t("repos", { count: gh.public_repos }) });

  return {
    name: "Husan Suyunov",
    title: t("title"),
    location: t("location"),
    currentRoles: sortedExperience()
      .filter((e) => e.end === null)
      .map((r) => ({ id: r.id, role: pick(r.role, locale), organization: pick(r.organization, locale) })),
    contacts: [
      { label: config.email, href: `mailto:${config.email}` },
      { label: "+998 97 521 66 86", href: "tel:+998975216686" },
      { label: "t.me/husanbek_coder", href: config.social.telegram },
      { label: `github.com/${GITHUB_USER}`, href: `https://github.com/${GITHUB_USER}` },
      { label: "linkedin.com/in/husan-suyunov-b6887933b", href: config.social.linkedin },
      { label: "husanbek-coder.uz", href: config.site },
    ],
    facts: [
      { value: `${years}+`, label: t("facts.years") },
      { value: String(experienceData.length), label: t("facts.positions") },
      { value: String(projects.length), label: t("facts.projects") },
      { value: `#${rank.rank}`, label: t("facts.rank") },
    ],
    summary: t("summary", { years }),
    competencies: competencies.map((c) => ({
      id: c.id,
      title: pick(c.title, locale),
      description: pick(c.description, locale),
    })),
    experience,
    projects: keyProjects,
    skills: (["core", "familiar"] as const).map((level) => ({
      level,
      label: tk(`levels.${level}`),
      items: skills.filter((sk) => sk.level === level).map((sk) => sk.name),
    })),
    education: educationTimeline(locale, tp("present")),
    languages: spokenLanguages.map((l) => ({
      id: l.id,
      name: pick(l.name, locale),
      level: l.level ?? `(${tl("native")})`,
    })),
    achievements,
    labels: {
      summary: t("summaryTitle"),
      competencies: t("competenciesTitle"),
      experience: t("experienceTitle"),
      projects: t("projectsTitle"),
      skills: t("skillsTitle"),
      education: t("educationTitle"),
      languages: t("languagesTitle"),
      achievements: t("achievementsTitle"),
      current: tp("current"),
      role: t("role"),
      contribution: t("contribution"),
      capabilities: t("capabilities"),
      inProgress: ts("inProgress"),
    },
  };
}

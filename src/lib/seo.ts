import type { Metadata } from "next";
import { config } from "@/data/config";
import { alternatesFor, localizedPath } from "@/i18n/helpers";
import { ogLocales, type Locale } from "@/i18n/routing";

/** JSON-LD tugunlarini bir-biriga bog'lash uchun doimiy ID'lar */
export const PERSON_ID = `${config.site}/#person`;
export const WEBSITE_ID = `${config.site}/#website`;

export const absoluteUrl = (locale: string, path: string) =>
  `${config.site}${localizedPath(locale, path)}`;

export const SITE_NAME = "Husan Suyunov";

/** <title> shabloni: sahifa faqat o'z sarlavhasini beradi, ism shu yerdan qo'shiladi */
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

/** Open Graph va Twitter title shablonni ishlatmaydi — ism qo'lda qo'shiladi */
export const withSiteName = (title: string) => `${title} | ${SITE_NAME}`;

/** Umumiy OG rasm (src/app/opengraph-image.tsx). openGraph qayta yozilsa, avtomatik qo'shilmaydi */
export const DEFAULT_OG_IMAGE = {
  url: `${config.site}/opengraph-image`,
  width: 1200,
  height: 630,
};

/**
 * Ichki sahifa metadata'si: title, description, canonical/hreflang va o'ziga xos Open Graph.
 * openGraph berilmasa, Next.js layout'dagisini (bosh sahifa sarlavhasi va URL'i) meros qiladi.
 */
export const pageMetadata = (
  locale: string,
  path: string,
  title: string,
  description: string
): Metadata => {
  const fullTitle = withSiteName(title);
  return {
    title,
    description,
    alternates: alternatesFor(locale, path),
    openGraph: {
      type: "website",
      title: fullTitle,
      description,
      url: absoluteUrl(locale, path),
      siteName: SITE_NAME,
      locale: ogLocales[locale as Locale],
      images: [{ ...DEFAULT_OG_IMAGE, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
};

/** Matnni so'z chegarasida qisqartiradi (title ~60, description ~160 belgi) */
export const clampText = (text: string, max: number) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
};

/** Google qidiruvida sahifa ustidagi "Bosh sahifa › Loyihalar › ..." yo'li */
export const breadcrumbJsonLd = (locale: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(locale, item.path),
  })),
});

type PageType = "WebPage" | "ProfilePage" | "CollectionPage" | "ContactPage" | "AboutPage";

/** Sahifa turi + breadcrumb. ProfilePage/AboutPage'da asosiy obyekt — Person */
export const pageJsonLd = ({
  type,
  locale,
  path,
  name,
  description,
  crumbs,
  extra,
}: {
  type: PageType;
  locale: string;
  path: string;
  name: string;
  description: string;
  crumbs: { name: string; path: string }[];
  extra?: Record<string, unknown>;
}) => [
  {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: absoluteUrl(locale, path),
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    ...(type === "ProfilePage" || type === "AboutPage" ? { mainEntity: { "@id": PERSON_ID } } : {}),
    ...extra,
  },
  breadcrumbJsonLd(locale, crumbs),
];

/**
 * Sertifikat uchun schema.org EducationalOccupationalCredential:
 * nomi, beruvchi tashkilot, berilgan sana (dateCreated), ID va tekshirish havolasi.
 */
export const certificateJsonLd = (
  c: {
    slug: string;
    title: string;
    description: string;
    kind: string;
    date: string;
    credentialId: string;
    verifyUrl?: string;
    image: string;
    skills: string[];
    issuer: { name: string; url: string };
  },
  locale: string
) => {
  const url = absoluteUrl(locale, `/certificates/${c.slug}`);
  return {
    "@type": "EducationalOccupationalCredential",
    "@id": `${url}#credential`,
    name: c.title,
    description: c.description,
    credentialCategory: { "@type": "DefinedTerm", name: c.kind, termCode: "certificate" },
    dateCreated: c.date,
    identifier: c.credentialId,
    url,
    ...(c.verifyUrl ? { sameAs: c.verifyUrl } : {}),
    image: `${config.site}${c.image}`,
    inLanguage: locale,
    keywords: c.skills.join(", "),
    competencyRequired: c.skills,
    recognizedBy: { "@type": "Organization", name: c.issuer.name, url: c.issuer.url },
  };
};

/**
 * O'quvchi natijasi: o'quvchi — Person, natija turiga qarab
 * olimpiada -> award, sertifikat -> hasCredential, ish -> worksFor/jobTitle, loyiha -> CreativeWork.
 */
export const studentResultJsonLd = (
  r: {
    slug: string;
    kind: "certificate" | "olympiad" | "job" | "project";
    student: { name: string; alternateNames?: string[]; github?: string; website?: string; telegram?: string };
    title: string;
    description: string;
    date: string;
    organization?: { name: string; url?: string };
    place?: number;
    position?: string;
    url?: string;
    repoUrl?: string;
    sourceUrl?: string;
    location?: string;
    partners?: { name: string; url?: string }[];
    image?: string;
    photo?: string;
    skills: string[];
  },
  locale: string,
  /** "1-o'rin" kabi tayyor matn (olimpiada uchun) */
  placeLabel?: string
) => {
  const pageUrl = absoluteUrl(locale, `/students/${r.slug}`);
  const org = r.organization
    ? { "@type": "Organization", name: r.organization.name, ...(r.organization.url ? { url: r.organization.url } : {}) }
    : undefined;
  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${pageUrl}#student`,
    name: r.student.name,
    ...(r.student.alternateNames?.length ? { alternateName: r.student.alternateNames } : {}),
    ...(r.photo ? { image: `${config.site}${r.photo}` } : {}),
    // GitHub va shaxsiy sayt — Google o'quvchi profillarini bir shaxsga bog'laydi
    ...(r.student.github || r.student.website || r.student.telegram
      ? { sameAs: [r.student.github, r.student.website, r.student.telegram].filter(Boolean) }
      : {}),
    knowsAbout: r.skills,
  };

  if (r.kind === "olympiad") {
    person.award = [r.title, placeLabel, r.organization?.name, r.date.slice(0, 4)].filter(Boolean).join(" — ");
    // Tadbir: nomi, sanasi, joyi
    person.performerIn = {
      "@type": "Event",
      name: r.title,
      startDate: r.date,
      eventStatus: "https://schema.org/EventScheduled",
      ...(r.location ? { location: { "@type": "Place", name: r.location, address: r.location } } : {}),
      ...(r.sourceUrl ? { url: r.sourceUrl } : {}),
    };
  } else if (r.kind === "certificate") {
    // Beruvchi + sertifikatdagi hamkorlar (bir xil nom takrorlanmaydi)
    const recognizedBy = Array.from(
      new Map(
        [
          ...(org ? [org] : []),
          ...(r.partners ?? []).map((pt) => ({ "@type": "Organization", name: pt.name, ...(pt.url ? { url: pt.url } : {}) })),
        ].map((o) => [o.name, o])
      ).values()
    );
    person.hasCredential = {
      "@type": "EducationalOccupationalCredential",
      name: r.title,
      credentialCategory: "certificate",
      dateCreated: r.date,
      ...(recognizedBy.length ? { recognizedBy: recognizedBy.length === 1 ? recognizedBy[0] : recognizedBy } : {}),
      ...(r.url ? { url: r.url } : {}),
    };
  } else if (r.kind === "job") {
    if (r.position) person.jobTitle = r.position;
    if (org) person.worksFor = org;
  }

  const main =
    r.kind === "project"
      ? {
          "@type": "CreativeWork",
          name: r.title,
          description: r.description,
          dateCreated: r.date,
          author: person,
          ...(r.url ? { url: r.url } : {}),
          ...(r.repoUrl ? { sameAs: r.repoUrl } : {}),
          ...(r.image ? { image: `${config.site}${r.image}` } : {}),
          keywords: r.skills.join(", "),
        }
      : person;

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${r.student.name} — ${r.title}`,
    description: r.description,
    url: pageUrl,
    inLanguage: locale,
    datePublished: r.date,
    ...(r.image ? { primaryImageOfPage: { "@type": "ImageObject", url: `${config.site}${r.image}` } } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: main,
    // Natijani tasdiqlovchi manba (rasmiy yangilik)
    ...(r.sourceUrl ? { citation: r.sourceUrl } : {}),
    // Ustoz — sayt egasi
    mentions: { "@id": PERSON_ID },
  };
};

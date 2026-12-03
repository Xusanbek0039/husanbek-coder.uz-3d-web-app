import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RESULT_KINDS, getStudentResults, hasStudentResults } from "@/data/student-results";
import StudentResultsGallery, {
  type StudentGalleryLabels,
} from "@/components/students/student-results-gallery";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/seo/json-ld";
import Partners from "@/components/students/partners";
import { PERSON_ID, absoluteUrl, pageJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!hasStudentResults) return {};
  const t = await getTranslations({ locale, namespace: "students" });
  const meta = pageMetadata(locale, "/students", t("metaTitle"), t("metaDescription"));
  const results = getStudentResults(locale);
  const cover = results.find((r) => r.image);
  return {
    ...meta,
    keywords: results.map((r) => `${r.student.name} — ${r.title}`),
    ...(cover?.image
      ? {
          openGraph: {
            ...meta.openGraph,
            images: [{ url: cover.image, width: cover.width, height: cover.height, alt: cover.title }],
          },
        }
      : {}),
  };
}

async function Page({ params: { locale } }: Props) {
  // Natija yo'q — sahifa ham yo'q (bo'sh sahifa indekslanmasin)
  if (!hasStudentResults) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("students");
  const tn = await getTranslations("nav");
  const results = getStudentResults(locale);

  const count = (k: string) => results.filter((r) => r.kind === k).length;
  const stats = [
    { value: results.length, label: t("statTotal") },
    { value: count("olympiad"), label: t("statOlympiad") },
    { value: count("job"), label: t("statJob") },
    { value: count("project"), label: t("statProject") },
  ].filter((s, i) => i === 0 || s.value > 0);

  // Barcha sertifikatlardagi hamkorlar (takrorlanmasdan)
  const partners = Array.from(
    new Map(results.flatMap((r) => r.partners).map((pt) => [pt.name, pt])).values()
  );

  const placeLabel = (p?: number) => (p ? t("placeValue", { place: p }) : undefined);

  const labels: StudentGalleryLabels = {
    all: t("all"),
    kinds: Object.fromEntries(RESULT_KINDS.map((k) => [k, t(`kinds.${k}`)])) as StudentGalleryLabels["kinds"],
    student: t("student"),
    date: t("date"),
    organization: t("organization"),
    place: t("place"),
    position: t("position"),
    course: t("course"),
    skills: t("skills"),
    view: t("view"),
    details: t("details"),
    open: t("open"),
    verify: t("verify"),
    downloadPdf: t("downloadPdf"),
    prev: t("prev"),
    next: t("next"),
    close: t("close"),
    empty: t("empty"),
    alts: Object.fromEntries(
      results.map((r) => [r.slug, t("imageAlt", { name: r.student.name, title: r.title, date: r.dateLabel })])
    ),
    graduates: Object.fromEntries(
      Array.from(new Set(results.flatMap((r) => (r.group ? [r.group.id] : [])))).map((id) => [
        id,
        t("graduates", { count: results.filter((r) => r.group?.id === id).length }),
      ])
    ),
    viewCertificates: t("viewCertificates"),
    pinned: t("pinned"),
    places: Object.fromEntries(
      results.filter((r) => r.place).map((r) => [r.slug, placeLabel(r.place)!])
    ),
  };

  const jsonLd = pageJsonLd({
    type: "CollectionPage",
    locale,
    path: "/students",
    name: t("metaTitle"),
    description: t("metaDescription"),
    crumbs: [
      { name: tn("home"), path: "/" },
      { name: tn("students"), path: "/students" },
    ],
    extra: {
      about: { "@id": PERSON_ID },
      ...(partners.length
        ? {
            mentions: partners.map((pt) => ({
              "@type": "Organization",
              name: pt.name,
              ...(pt.url ? { url: pt.url } : {}),
            })),
          }
        : {}),
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: results.length,
        itemListElement: results.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: absoluteUrl(locale, `/students/${r.slug}`),
          name: `${r.student.name} — ${r.title}`,
        })),
      },
    },
  });

  return (
    <div className="container mx-auto px-4 md:px-[50px] xl:px-[150px] text-zinc-300 pt-[100px] pb-20">
      <JsonLd data={jsonLd} />
      <nav aria-label={t("breadcrumb")} className="mb-6 text-sm text-zinc-400">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-zinc-100 underline-offset-4 hover:underline">
              {tn("home")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-zinc-200">
            {tn("students")}
          </li>
        </ol>
      </nav>

      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl">{t("title")}</h1>
          <p className="mt-4 text-zinc-400 leading-relaxed">{t("intro")}</p>
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse rounded-md border-[.5px] border-zinc-700 bg-zinc-800/50 px-2 sm:px-4 py-3 text-center"
            >
              <dt className="mt-1 text-xs text-zinc-400">{s.label}</dt>
              <dd className="text-2xl md:text-3xl text-zinc-100 font-mono">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-10">
        <StudentResultsGallery results={results} kinds={RESULT_KINDS} labels={labels} />
      </div>

      <Partners partners={partners} title={t("partners")} intro={t("partnersIntro")} />
    </div>
  );
}

export default Page;

import type React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight, Download, ExternalLink, FolderGit2, Globe, Newspaper } from "lucide-react";
import { FaGithub, FaTelegram } from "react-icons/fa6";
import { getStudentResult, getStudentResults, studentResultSlugs } from "@/data/student-results";
import { KindBadge, MEDAL, StudentAvatar } from "@/components/students/student-bits";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/json-ld";
import Partners from "@/components/students/partners";
import { breadcrumbJsonLd, clampText, pageMetadata, studentResultJsonLd } from "@/lib/seo";

type Props = { params: { locale: string; slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  // Natija bo'lmasa ham build yiqilmasligi uchun bitta "bo'sh" yo'l (notFound qaytaradi)
  const slugs = studentResultSlugs();
  return routing.locales.flatMap((locale) =>
    (slugs.length ? slugs : ["_"]).map((slug) => ({ locale, slug }))
  );
}


export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const r = getStudentResult(slug, locale);
  if (!r) return {};
  const t = await getTranslations({ locale, namespace: "students" });
  // "Doniyorbek Normurodov — 1-o'rin: “Ideaton” startaplar tanlovi (Zomin tumani) (30-aprel, 2026)"
  const placed = r.place ? `${t("placeValue", { place: r.place })}: ${r.title}` : r.title;
  const title = t("detailTitle", { name: r.student.name, title: placed, date: r.dateLabel });
  const description = clampText(
    t("detailDescription", {
      name: r.student.name,
      title: [r.title, r.place ? t("placeValue", { place: r.place }) : r.position, r.organization?.name]
        .filter(Boolean)
        .join(", "),
      date: r.dateLabel,
      description: r.description,
    }),
    160
  );
  const meta = pageMetadata(locale, `/students/${r.slug}`, title, description);
  const ogImage = r.image ?? r.photo;
  return {
    ...meta,
    keywords: [
      r.student.name,
      ...(r.student.alternateNames ?? []),
      `${r.student.name} ${r.title}`,
      r.title,
      ...(r.place ? [`${r.title} ${t("placeValue", { place: r.place })}`] : []),
      ...(r.organization ? [r.organization.name] : []),
      ...(r.location ? [r.location] : []),
      ...r.skills,
    ],
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: r.date,
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                ...(r.image ? { width: r.width, height: r.height } : {}),
                alt: t("imageAlt", { name: r.student.name, title: r.title, date: r.dateLabel }),
              },
            ],
          }
        : {}),
    },
    ...(ogImage ? { twitter: { ...meta.twitter, images: [ogImage] } } : {}),
  };
}

async function Page({ params: { locale, slug } }: Props) {
  setRequestLocale(locale);
  const r = getStudentResult(slug, locale);
  if (!r) notFound();
  const t = await getTranslations("students");
  const tn = await getTranslations("nav");
  const placeLabel = r.place ? t("placeValue", { place: r.place }) : undefined;
  const score = (x: { student: { name: string }; kind: string; group?: { id: string } }) =>
    Number(x.student.name === r.student.name) * 4 +
    Number(!!r.group && x.group?.id === r.group.id) * 2 +
    Number(x.kind === r.kind);
  const others = getStudentResults(locale)
    .filter((x) => x.slug !== r.slug)
    // Avval shu o'quvchining boshqa natijalari, keyin kursdoshlari, keyin shu turdagilar
    .sort((a, b) => score(b) - score(a))
    .slice(0, r.group ? 6 : 3);
  const path = `/students/${r.slug}`;

  const jsonLd = [
    studentResultJsonLd(r, locale, placeLabel),
    breadcrumbJsonLd(locale, [
      { name: tn("home"), path: "/" },
      { name: tn("students"), path: "/students" },
      { name: `${r.student.name} — ${r.title}`, path },
    ]),
  ];

  const facts = [
    { label: t("student"), value: r.student.name },
    { label: t("date"), value: <time dateTime={r.date}>{r.dateLabel}</time> },
    ...(placeLabel ? [{ label: t("place"), value: <span className="text-amber-300">{MEDAL[r.place!]} {placeLabel}</span> }] : []),
    ...(r.position ? [{ label: t("position"), value: r.position }] : []),
    ...(r.organization
      ? [
          {
            label: t("organization"),
            value: r.organization.url ? (
              <a href={r.organization.url} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
                {r.organization.name}
              </a>
            ) : (
              r.organization.name
            ),
          },
        ]
      : []),
    ...(r.location ? [{ label: t("location"), value: r.location }] : []),
    ...(r.course ? [{ label: t("course"), value: r.course }] : []),
  ];

  // Qo'shimcha havolalar: rasmiy manba, kod, o'quvchi profillari, bog'liq loyiha
  const links = [
    r.sourceUrl && { href: r.sourceUrl, label: t("source"), icon: <Newspaper className="w-4 h-4" aria-hidden="true" /> },
    r.repoUrl && { href: r.repoUrl, label: t("repo"), icon: <FolderGit2 className="w-4 h-4" aria-hidden="true" /> },
    r.student.github && { href: r.student.github, label: t("studentGithub"), icon: <FaGithub className="w-4 h-4" aria-hidden="true" /> },
    r.student.website && { href: r.student.website, label: t("studentWebsite"), icon: <Globe className="w-4 h-4" aria-hidden="true" /> },
    r.student.telegram && { href: r.student.telegram, label: t("studentTelegram"), icon: <FaTelegram className="w-4 h-4" aria-hidden="true" /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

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
          <li>
            <Link href="/students" className="hover:text-zinc-100 underline-offset-4 hover:underline">
              {tn("students")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-zinc-200 line-clamp-1">
            {r.student.name}
          </li>
        </ol>
      </nav>

      <article className={r.image ? "grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8" : "max-w-2xl"}>
        {r.image && (
          <figure className="self-start rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/60 p-3 md:p-5">
            <a href={r.image} target="_blank" rel="noopener" className="block cursor-zoom-in">
              <Image
                src={r.image}
                alt={t("imageAlt", { name: r.student.name, title: r.title, date: r.dateLabel })}
                width={r.width}
                height={r.height}
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="w-full h-auto rounded-md"
                priority
              />
            </a>
          </figure>
        )}

        <div className="flex flex-col gap-6">
          <header>
            <div className="flex items-center gap-4">
              <StudentAvatar r={r} size={64} />
              <div className="min-w-0">
                <p className="text-xl text-zinc-100">{r.student.name}</p>
                <KindBadge kind={r.kind} label={t(`kinds.${r.kind}`)} className="mt-1" />
              </div>
            </div>
            <h1 className="mt-5 text-3xl md:text-4xl leading-tight text-zinc-100">
              {r.place && MEDAL[r.place] ? `${MEDAL[r.place]} ` : ""}
              {r.title}
            </h1>
            <p className="mt-4 text-zinc-400 leading-relaxed">{r.description}</p>
          </header>

          <dl className="flex flex-col divide-y divide-zinc-800 rounded-lg border-[.5px] border-zinc-700 bg-zinc-900/40">
            {facts.map((f) => (
              <div key={f.label} className="flex items-start gap-3 px-4 py-3">
                <dt className="w-28 shrink-0 text-sm text-zinc-500">{f.label}</dt>
                <dd className="text-sm text-zinc-200 min-w-0">{f.value}</dd>
              </div>
            ))}
          </dl>

          {r.skills.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm text-zinc-400">{t("skills")}</h2>
              <ul className="flex flex-wrap gap-1.5">
                {r.skills.map((s) => (
                  <li key={s} className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {r.url && (
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 rounded-md bg-zinc-200 text-black text-sm hover:bg-white transition-colors"
              >
                {r.kind === "certificate" ? t("verify") : r.kind === "project" || r.kind === "job" ? t("openSite") : t("open")}{" "}
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {r.projectId && (
              <Link
                href={`/projects/${r.projectId}`}
                className="inline-flex items-center justify-center gap-2 h-11 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" /> {t("projectPage")}
              </Link>
            )}
            {links.length > 0 && (
              <ul aria-label={t("links")} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 h-11 px-3 rounded-md border-[.5px] border-zinc-700 bg-zinc-900/40 text-sm text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 transition-colors"
                    >
                      {l.icon}
                      <span className="truncate">{l.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {r.pdfUrl && (
              <a
                href={r.pdfUrl}
                download
                className="inline-flex items-center justify-center gap-2 h-11 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" /> {t("downloadPdf")}
              </a>
            )}
            <Link
              href="/students"
              className="inline-flex items-center justify-center gap-2 h-11 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {t("allLink")}
            </Link>
          </div>
        </div>
      </article>

      {r.gallery.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl mb-6">{t("gallery")}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {r.gallery.map((g, i) => (
              <li key={g.src}>
                <a
                  href={g.src}
                  target="_blank"
                  rel="noopener"
                  className="group block overflow-hidden rounded-lg border-[.5px] border-zinc-700 bg-zinc-800 cursor-zoom-in"
                >
                  <Image
                    src={g.thumb}
                    alt={`${r.title} — ${t("gallery").toLowerCase()} ${i + 1}`}
                    width={g.width}
                    height={g.height}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Partners partners={r.partners} title={t("partners")} id="result-partners" />

      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl mb-6">{r.group ? t("classmates") : t("others")}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/students/${o.slug}`}
                  className="flex h-full items-center gap-4 rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/40 p-4 hover:border-zinc-500 transition-colors"
                >
                  <StudentAvatar r={o} size={48} />
                  <div className="min-w-0">
                    <p className="text-zinc-100 truncate">{o.student.name}</p>
                    <p className="text-sm text-zinc-300 line-clamp-2">{o.title}</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {t(`kinds.${o.kind}`)} · <time dateTime={o.date}>{o.dateLabel}</time>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default Page;

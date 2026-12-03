import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Award, CalendarDays, Download, Hash, ShieldCheck } from "lucide-react";
import { certificateSlugs, getCertificate, getCertificates } from "@/data/certificates";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/json-ld";
import {
  PERSON_ID,
  absoluteUrl,
  breadcrumbJsonLd,
  certificateJsonLd,
  clampText,
  pageMetadata,
} from "@/lib/seo";
import { cn } from "@/lib/utils";
import { config } from "@/data/config";

type Props = { params: { locale: string; slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => certificateSlugs().map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const c = getCertificate(slug, locale);
  if (!c) return {};
  const t = await getTranslations({ locale, namespace: "certificates" });
  const title = t("detailTitle", { title: c.title, date: c.dateLabel });
  const description = clampText(
    t("detailDescription", {
      title: c.title,
      issuer: c.issuer.name,
      date: c.dateLabel,
      description: c.description,
    }),
    160
  );
  const meta = pageMetadata(locale, `/certificates/${c.slug}`, title, description);
  const imageAlt = t("imageAlt", { title: c.title, issuer: c.issuer.name, date: c.dateLabel });
  return {
    ...meta,
    keywords: [c.title, c.issuer.name, ...c.skills, "Husan Suyunov", String(c.year)],
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: c.date,
      images: [{ url: c.image, width: c.width, height: c.height, alt: imageAlt }],
    },
    twitter: { ...meta.twitter, images: [c.image] },
  };
}

async function Page({ params: { locale, slug } }: Props) {
  setRequestLocale(locale);
  const c = getCertificate(slug, locale);
  if (!c) notFound();
  const t = await getTranslations("certificates");
  const tn = await getTranslations("nav");
  const others = getCertificates(locale)
    .filter((x) => x.slug !== c.slug)
    .sort((a, b) => Number(b.category === c.category) - Number(a.category === c.category))
    .slice(0, 3);
  const imageAlt = t("imageAlt", { title: c.title, issuer: c.issuer.name, date: c.dateLabel });
  const path = `/certificates/${c.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: t("detailTitle", { title: c.title, date: c.dateLabel }),
      url: absoluteUrl(locale, path),
      inLanguage: locale,
      datePublished: c.date,
      primaryImageOfPage: { "@type": "ImageObject", url: `${config.site}${c.image}` },
      about: { "@id": PERSON_ID },
      mainEntity: certificateJsonLd(c, locale),
    },
    breadcrumbJsonLd(locale, [
      { name: tn("home"), path: "/" },
      { name: tn("certificates"), path: "/certificates" },
      { name: c.title, path },
    ]),
  ];

  const facts = [
    { label: t("issued"), value: <time dateTime={c.date}>{c.dateLabel}</time>, icon: CalendarDays },
    {
      label: t("issuer"),
      value: (
        <a href={c.issuer.url} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
          {c.issuer.name}
        </a>
      ),
      icon: Award,
    },
    { label: t("kind"), value: c.kind, icon: Award },
    ...(c.score !== undefined
      ? [{ label: t("score"), value: <span className="text-emerald-400">{c.score}/100</span>, icon: Award }]
      : []),
    { label: t("credentialId"), value: <span className="font-mono text-sm break-all">{c.credentialId}</span>, icon: Hash },
  ];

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
            <Link href="/certificates" className="hover:text-zinc-100 underline-offset-4 hover:underline">
              {tn("certificates")}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-zinc-200 line-clamp-1">
            {c.title}
          </li>
        </ol>
      </nav>

      <article className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        <figure className="self-start rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/60 p-3 md:p-5">
          <a href={c.image} target="_blank" rel="noopener" className="block cursor-zoom-in">
            <Image
              src={c.image}
              alt={imageAlt}
              width={c.width}
              height={c.height}
              sizes="(min-width: 1024px) 65vw, 100vw"
              className="w-full h-auto rounded-md"
              priority
            />
          </a>
          <figcaption className="sr-only">{imageAlt}</figcaption>
        </figure>

        <div className="flex flex-col gap-6">
          <header>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs ring-1 ring-inset",
                c.issuer.accent
              )}
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" /> {c.issuer.name.split(" · ")[0]}
            </span>
            <h1 className="mt-4 text-3xl md:text-4xl leading-tight text-zinc-100">{c.title}</h1>
            <p className="mt-4 text-zinc-400 leading-relaxed">{c.description}</p>
          </header>

          <dl className="flex flex-col divide-y divide-zinc-800 rounded-lg border-[.5px] border-zinc-700 bg-zinc-900/40">
            {facts.map((f) => (
              <div key={f.label} className="flex items-start gap-3 px-4 py-3">
                <f.icon className="w-4 h-4 mt-0.5 shrink-0 text-zinc-500" aria-hidden="true" />
                <dt className="w-28 shrink-0 text-sm text-zinc-500">{f.label}</dt>
                <dd className="text-sm text-zinc-200 min-w-0">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <h2 className="mb-3 text-sm text-zinc-400">{t("skills")}</h2>
            <ul className="flex flex-wrap gap-1.5">
              {c.skills.map((s) => (
                <li key={s} className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            {c.verifyUrl && (
              <a
                href={c.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-11 rounded-md bg-zinc-200 text-black text-sm hover:bg-white transition-colors"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" /> {t("verify")}
              </a>
            )}
            <a
              href={c.pdf}
              download
              className="inline-flex items-center justify-center gap-2 h-11 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" /> {t("downloadPdf")}
            </a>
            <Link
              href="/certificates"
              className="inline-flex items-center justify-center gap-2 h-11 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {t("allLink")}
            </Link>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl mb-6">{t("others")}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/certificates/${o.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/40 hover:border-zinc-500 transition-colors"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-zinc-800">
                    <Image
                      src={o.thumb}
                      alt={t("imageAlt", { title: o.title, issuer: o.issuer.name, date: o.dateLabel })}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-zinc-100 leading-snug">{o.title}</p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {o.issuer.name.split(" · ")[0]} · <time dateTime={o.date}>{o.dateLabel}</time>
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

import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CERTIFICATE_CATEGORIES, getCertificates } from "@/data/certificates";
import CertificateGallery, { type GalleryLabels } from "@/components/certificates/certificate-gallery";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/seo/json-ld";
import { absoluteUrl, certificateJsonLd, pageJsonLd, pageMetadata, PERSON_ID } from "@/lib/seo";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "certificates" });
  const meta = pageMetadata(locale, "/certificates", t("metaTitle"), t("metaDescription"));
  const latest = getCertificates(locale)[0];
  // Ulashilganda eng so'nggi sertifikat rasmi chiqadi
  return {
    ...meta,
    keywords: [
      "Husan Suyunov sertifikatlari",
      ...getCertificates(locale).map((c) => `${c.title} — ${c.issuer.name.split(" · ")[0]}`),
    ],
    openGraph: {
      ...meta.openGraph,
      images: [{ url: latest.image, width: latest.width, height: latest.height, alt: latest.title }],
    },
  };
}

async function Page({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations("certificates");
  const tn = await getTranslations("nav");
  const certificates = getCertificates(locale);

  const issuers = new Set(certificates.map((c) => c.issuer.name.split(" · ")[0]));
  const years = certificates.map((c) => c.year);
  const stats = [
    { value: String(certificates.length), label: t("statTotal") },
    { value: String(issuers.size), label: t("statIssuers") },
    { value: `${Math.min(...years)}–${Math.max(...years)}`, label: t("statYears") },
  ];

  const alt = (c: (typeof certificates)[number]) =>
    t("imageAlt", { title: c.title, issuer: c.issuer.name, date: c.dateLabel });

  const labels: GalleryLabels = {
    all: t("all"),
    categories: Object.fromEntries(
      CERTIFICATE_CATEGORIES.map((k) => [k, t(`categories.${k}`)])
    ) as GalleryLabels["categories"],
    issued: t("issued"),
    issuer: t("issuer"),
    kind: t("kind"),
    credentialId: t("credentialId"),
    score: t("score"),
    skills: t("skills"),
    view: t("view"),
    details: t("details"),
    downloadPdf: t("downloadPdf"),
    verify: t("verify"),
    prev: t("prev"),
    next: t("next"),
    close: t("close"),
    empty: t("empty"),
    alts: Object.fromEntries(certificates.map((c) => [c.slug, alt(c)])),
  };

  const jsonLd = [
    ...pageJsonLd({
      type: "CollectionPage",
      locale,
      path: "/certificates",
      name: t("metaTitle"),
      description: t("metaDescription"),
      crumbs: [
        { name: tn("home"), path: "/" },
        { name: tn("certificates"), path: "/certificates" },
      ],
      extra: {
        about: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: certificates.length,
          itemListElement: certificates.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(locale, `/certificates/${c.slug}`),
            item: certificateJsonLd(c, locale),
          })),
        },
      },
    }),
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
          <li aria-current="page" className="text-zinc-200">
            {tn("certificates")}
          </li>
        </ol>
      </nav>

      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl">{t("title")}</h1>
          <p className="mt-4 text-zinc-400 leading-relaxed">{t("intro")}</p>
        </div>
        <dl className="grid grid-cols-3 gap-3 shrink-0">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse rounded-md border-[.5px] border-zinc-700 bg-zinc-800/50 px-2 sm:px-4 py-3 text-center"
            >
              <dt className="mt-1 text-xs text-zinc-400">{s.label}</dt>
              <dd className="text-xl sm:text-2xl md:text-3xl text-zinc-100 font-mono whitespace-nowrap">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-10">
        <CertificateGallery
          certificates={certificates}
          categories={CERTIFICATE_CATEGORIES}
          labels={labels}
        />
      </div>
    </div>
  );
}

export default Page;

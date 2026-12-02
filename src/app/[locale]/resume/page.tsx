import React from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FileDown } from "lucide-react";
import JsonLd from "@/components/seo/json-ld";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { displayHost } from "@/components/profile/project-links";
import PrintButton from "./print-button";
import { CV_PDF_FILENAME, cvPdfPath } from "@/data/profile";
import { getResumeData } from "@/lib/resume-data";

export const revalidate = 3600;

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "resume" });
  return pageMetadata(locale, "/resume", t("metaTitle"), t("metaDescription"));
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-7 break-inside-avoid-page">
    <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-800 border-b border-zinc-200 pb-1 mb-3">
      {title}
    </h2>
    {children}
  </section>
);

async function Page({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations("resume");
  // Sahifa va PDF bitta manbadan: src/lib/resume-data.ts
  const cv = await getResumeData(locale);
  const { labels } = cv;

  const tn = await getTranslations("nav");
  return (
    <div className="container mx-auto px-4 md:px-[50px] xl:px-[200px] pt-24 pb-20">
      <JsonLd
        data={pageJsonLd({
          type: "ProfilePage",
          locale,
          path: "/resume",
          name: t("metaTitle"),
          description: t("metaDescription"),
          crumbs: [
            { name: tn("home"), path: "/" },
            { name: tn("resume"), path: "/resume" },
          ],
        })}
      />
      <div className="no-print mb-5 flex flex-wrap items-center justify-end gap-3">
        <PrintButton label={t("print")} />
        <a
          href={cvPdfPath(locale)}
          download={CV_PDF_FILENAME}
          type="application/pdf"
          className="flex items-center gap-2 h-10 px-4 rounded-md border-[.5px] border-zinc-500 text-zinc-200 text-sm hover:border-zinc-300 transition-colors"
        >
          <FileDown className="w-4 h-4" aria-hidden="true" />
          {t("download")}
        </a>
      </div>

      <article
        id="resume"
        className="mx-auto max-w-4xl rounded-lg bg-white text-zinc-800 shadow-2xl p-8 md:p-14 font-sans print:shadow-none print:p-0"
      >
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b-2 border-zinc-900 pb-5">
          <div>
            <h1 className="text-4xl font-bold text-zinc-900">{cv.name}</h1>
            <p className="mt-1 text-xl text-emerald-800 font-semibold">{cv.title}</p>
            <ul className="mt-2 space-y-0.5 text-sm text-zinc-700">
              {cv.currentRoles.map((r) => (
                <li key={r.id}>
                  <span className="font-semibold">{r.role}</span> — {r.organization}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-sm text-zinc-600">{cv.location}</p>
          </div>
          <ul className="text-sm text-zinc-600 md:text-right">
            {cv.contacts.map((c) => (
              <li key={c.href}>
                <a href={c.href} className="inline-block py-1 hover:text-emerald-800">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </header>

        <dl className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
          {cv.facts.map((f) => (
            <div key={f.label} className="rounded-md bg-zinc-100 p-3 text-center">
              <dt className="sr-only">{f.label}</dt>
              <dd className="text-2xl font-bold text-zinc-900">{f.value}</dd>
              <dd aria-hidden="true" className="text-xs text-zinc-600">{f.label}</dd>
            </div>
          ))}
        </dl>

        <Section title={labels.summary}>
          <p className="text-sm leading-relaxed">{cv.summary}</p>
        </Section>

        <Section title={labels.competencies}>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            {cv.competencies.map((c) => (
              <li key={c.id} className="rounded-md border border-zinc-200 p-3 break-inside-avoid">
                <h3 className="font-semibold text-zinc-900">{c.title}</h3>
                <p className="mt-1 text-zinc-600">{c.description}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={labels.experience}>
          <ol className="relative border-l-2 border-zinc-200 ml-1 space-y-5">
            {cv.experience.map((e) => (
              <li key={e.period + e.title} className="ml-5 break-inside-avoid">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full ${
                    e.current ? "bg-emerald-600" : "bg-zinc-300"
                  }`}
                />
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="text-base font-semibold text-zinc-900">{e.title}</h3>
                  <span className="flex items-center gap-2 text-xs font-mono text-zinc-600">
                    {e.current && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-sans text-emerald-800">
                        {labels.current}
                      </span>
                    )}
                    {e.period}
                  </span>
                </div>
                <p className="text-sm text-zinc-700">{e.place}</p>
                {e.tags && e.tags.length > 0 && (
                  <p className="mt-1 text-xs text-zinc-600">{e.tags.join(" · ")}</p>
                )}
                {e.items && e.items.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 text-sm text-zinc-700">
                    {e.items.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section title={labels.projects}>
          <ul className="space-y-4">
            {cv.projects.map((p) => (
              <li key={p.id} className="text-sm break-inside-avoid">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className="font-semibold text-zinc-900">{p.title}</h3>
                  {p.inProgress && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                      {labels.inProgress}
                    </span>
                  )}
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="text-emerald-800 underline">
                      {displayHost(p.live)}
                    </a>
                  )}
                  {p.github && (
                    <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-zinc-600 underline">
                      GitHub
                    </a>
                  )}
                </div>
                <p className="text-xs text-zinc-600">
                  {p.category}
                  {p.role && (
                    <>
                      {" · "}
                      <span className="text-zinc-700">
                        {labels.role}: {p.role}
                      </span>
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-zinc-600">{p.description}</p>
                {p.outcome && <p className="mt-0.5 font-medium text-emerald-800">{p.outcome}</p>}
                {p.contributions.length > 0 && (
                  <div className="mt-1.5">
                    <h4 className="text-xs font-semibold text-zinc-900">{labels.contribution}</h4>
                    <ul className="list-disc pl-4 text-zinc-700">
                      {p.contributions.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.capabilities.length > 0 && (
                  <div className="mt-1.5">
                    <h4 className="text-xs font-semibold text-zinc-900">{labels.capabilities}</h4>
                    <ul className="list-disc pl-4 text-zinc-600">
                      {p.capabilities.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={labels.skills}>
          <dl className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-x-4 gap-y-1.5 text-sm">
            {cv.skills.map(({ level, label, items }) => (
              <React.Fragment key={level}>
                <dt className="font-semibold text-zinc-900">{label}</dt>
                <dd className={level === "familiar" ? "text-zinc-600" : ""}>{items.join(" · ")}</dd>
              </React.Fragment>
            ))}
          </dl>
        </Section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
          <Section title={labels.education}>
            <ul className="space-y-3 text-sm">
              {cv.education.map((e) => (
                <li key={e.period + e.title}>
                  <h3 className="font-semibold text-zinc-900">{e.place}</h3>
                  <p className="text-zinc-600">{e.title}</p>
                  <p className="text-xs font-mono text-zinc-600">{e.period}</p>
                </li>
              ))}
            </ul>
          </Section>
          <div>
            <Section title={labels.languages}>
              <ul className="text-sm space-y-1">
                {cv.languages.map((l) => (
                  <li key={l.id} className="flex justify-between gap-4">
                    <span>{l.name}</span>
                    {" "}
                    <span className="text-zinc-600">{l.level}</span>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title={labels.achievements}>
              <ul className="text-sm space-y-1.5 list-disc pl-4">
                {cv.achievements.map((a) => (
                  <li key={a.text}>
                    {a.href ? (
                      <a href={a.href} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-800">
                        {a.text}
                      </a>
                    ) : (
                      a.text
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>
      </article>
    </div>
  );
}

export default Page;

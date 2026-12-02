"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  Hash,
  ShieldCheck,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Certificate, CertificateCategory } from "@/data/certificates";
import { cn } from "@/lib/utils";

export type GalleryLabels = {
  all: string;
  categories: Record<CertificateCategory, string>;
  issued: string;
  issuer: string;
  kind: string;
  credentialId: string;
  score: string;
  skills: string;
  view: string;
  details: string;
  downloadPdf: string;
  verify: string;
  prev: string;
  next: string;
  close: string;
  empty: string;
  /** Har bir sertifikat uchun tayyor alt matn (slug -> alt) */
  alts: Record<string, string>;
};

type Props = {
  certificates: Certificate[];
  categories: CertificateCategory[];
  labels: GalleryLabels;
};

const IssuerBadge = ({ c, className }: { c: Certificate; className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] ring-1 ring-inset",
      c.issuer.accent,
      className
    )}
  >
    <Award className="w-3 h-3" aria-hidden="true" />
    {c.issuer.name.split(" · ")[0]}
  </span>
);

const CertificateGallery = ({ certificates, categories, labels }: Props) => {
  const [filter, setFilter] = useState<CertificateCategory | "all">("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? certificates : certificates.filter((c) => c.category === filter)),
    [certificates, filter]
  );

  // Yillar bo'yicha guruhlash (ro'yxat allaqachon yangi -> eski tartibda)
  const byYear = useMemo(() => {
    const groups: { year: number; items: { c: Certificate; index: number }[] }[] = [];
    visible.forEach((c, index) => {
      const last = groups[groups.length - 1];
      if (last && last.year === c.year) last.items.push({ c, index });
      else groups.push({ year: c.year, items: [{ c, index }] });
    });
    return groups;
  }, [visible]);

  const counts = useMemo(() => {
    const m: Partial<Record<CertificateCategory, number>> = {};
    certificates.forEach((c) => (m[c.category] = (m[c.category] ?? 0) + 1));
    return m;
  }, [certificates]);

  const go = useCallback(
    (step: number) =>
      setOpenIndex((i) => (i === null ? i : (i + step + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, go]);

  const active = openIndex === null ? null : visible[openIndex];

  return (
    <>
      <div role="tablist" aria-label={labels.all} className="flex flex-wrap gap-2">
        {(["all", ...categories] as const)
          .filter((cat) => cat === "all" || counts[cat])
          .map((cat) => {
            const selected = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(cat)}
                className={cn(
                  "inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm border-[.5px] transition-colors",
                  selected
                    ? "bg-zinc-100 text-black border-zinc-100"
                    : "border-zinc-600 text-zinc-300 hover:border-zinc-400 hover:text-zinc-100"
                )}
              >
                {cat === "all" ? labels.all : labels.categories[cat]}
                <span
                  className={cn(
                    "font-mono text-[11px] rounded-full px-1.5",
                    selected ? "bg-black/10" : "bg-zinc-800 text-zinc-400"
                  )}
                >
                  {cat === "all" ? certificates.length : counts[cat]}
                </span>
              </button>
            );
          })}
      </div>

      {visible.length === 0 && <p className="mt-10 text-zinc-400">{labels.empty}</p>}

      <div className="mt-10 flex flex-col gap-12">
        {byYear.map((group) => (
          <section key={group.year} aria-labelledby={`year-${group.year}`}>
            <div className="mb-5 flex items-center gap-4">
              <h2 id={`year-${group.year}`} className="font-mono text-2xl text-zinc-100">
                {group.year}
              </h2>
              <span className="h-px flex-1 bg-gradient-to-r from-zinc-600 to-transparent" aria-hidden="true" />
              <span className="font-mono text-xs text-zinc-500">{group.items.length}</span>
            </div>

            <motion.ul layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {group.items.map(({ c, index }) => (
                  <motion.li
                    key={c.slug}
                    id={c.slug}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="scroll-mt-24"
                  >
                    <article
                      className="group relative h-full flex flex-col overflow-hidden rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/40 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-500 hover:shadow-[0_10px_40px_-10px_rgba(255,255,255,0.12)]"
                      style={{ backdropFilter: "blur(2px)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(index)}
                        className="relative block overflow-hidden bg-zinc-800 aspect-[16/11] cursor-zoom-in"
                        aria-label={`${labels.view}: ${c.title}`}
                      >
                        <Image
                          src={c.thumb}
                          alt={labels.alts[c.slug] ?? c.title}
                          fill
                          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                          <Expand className="w-3.5 h-3.5" aria-hidden="true" /> {labels.view}
                        </span>
                        {c.score !== undefined && (
                          <span className="absolute top-3 right-3 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-xs font-mono text-black">
                            {c.score}/100
                          </span>
                        )}
                      </button>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <IssuerBadge c={c} />
                          <span className="text-[11px] text-zinc-500">{c.kind}</span>
                        </div>
                        <h3 className="mt-3 text-lg leading-snug text-zinc-100">
                          <Link
                            href={`/certificates/${c.slug}`}
                            className="hover:underline underline-offset-4"
                          >
                            {c.title}
                          </Link>
                        </h3>
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-400">
                          <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="sr-only">{labels.issued}: </span>
                          <time dateTime={c.date}>{c.dateLabel}</time>
                        </p>
                        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={labels.skills}>
                          {c.skills.slice(0, 4).map((s) => (
                            <li key={s} className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                              {s}
                            </li>
                          ))}
                          {c.skills.length > 4 && (
                            <li className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-500">
                              +{c.skills.length - 4}
                            </li>
                          )}
                        </ul>
                        <div className="mt-auto pt-5 flex items-center justify-between gap-3 text-sm">
                          <Link
                            href={`/certificates/${c.slug}`}
                            className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
                          >
                            {labels.details} <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                          {c.verifyUrl && (
                            <a
                              href={c.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                              {labels.verify}
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </section>
        ))}
      </div>

      <DialogPrimitive.Root open={active !== null} onOpenChange={(o) => !o && setOpenIndex(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-[61] flex items-center justify-center p-3 md:p-8 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            onClick={(e) => e.target === e.currentTarget && setOpenIndex(null)}
          >
            {active && (
              <div className="relative grid w-full max-w-6xl max-h-full overflow-y-auto grid-cols-1 lg:grid-cols-[1fr_320px] rounded-xl border-[.5px] border-zinc-700 bg-zinc-950 text-zinc-300 shadow-2xl">
                <div className="relative bg-zinc-900 flex items-center justify-center p-3 md:p-6">
                  <Image
                    key={active.slug}
                    src={active.image}
                    alt={labels.alts[active.slug] ?? active.title}
                    width={active.width}
                    height={active.height}
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    className="w-full h-auto max-h-[75vh] object-contain rounded-md"
                    priority
                  />
                  {visible.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        aria-label={labels.prev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        aria-label={labels.next}
                        className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-col gap-4 p-5 md:p-6">
                  <div className="pr-8">
                    <IssuerBadge c={active} />
                    <DialogPrimitive.Title className="mt-3 text-xl leading-snug text-zinc-100">
                      {active.title}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-2 text-sm text-zinc-400 leading-relaxed">
                      {active.description}
                    </DialogPrimitive.Description>
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
                    <dt className="text-zinc-500">{labels.issued}</dt>
                    <dd><time dateTime={active.date}>{active.dateLabel}</time></dd>
                    <dt className="text-zinc-500">{labels.issuer}</dt>
                    <dd>{active.issuer.name}</dd>
                    <dt className="text-zinc-500">{labels.kind}</dt>
                    <dd>{active.kind}</dd>
                    {active.score !== undefined && (
                      <>
                        <dt className="text-zinc-500">{labels.score}</dt>
                        <dd className="text-emerald-400">{active.score}/100</dd>
                      </>
                    )}
                    <dt className="text-zinc-500">{labels.credentialId}</dt>
                    <dd className="font-mono text-xs flex items-center gap-1 break-all">
                      <Hash className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {active.credentialId}
                    </dd>
                  </dl>
                  <ul className="flex flex-wrap gap-1.5" aria-label={labels.skills}>
                    {active.skills.map((s) => (
                      <li key={s} className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    {active.verifyUrl && (
                      <a
                        href={active.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-10 rounded-md bg-zinc-100 text-black text-sm hover:bg-white transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" /> {labels.verify}
                      </a>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={active.pdf}
                        download
                        className="inline-flex items-center justify-center gap-2 h-10 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" /> PDF
                      </a>
                      <Link
                        href={`/certificates/${active.slug}`}
                        className="inline-flex items-center justify-center gap-2 h-10 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
                      >
                        {labels.details} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                    {visible.length > 1 && openIndex !== null && (
                      <p className="text-center font-mono text-xs text-zinc-500">
                        {openIndex + 1} / {visible.length}
                      </p>
                    )}
                  </div>
                </div>

                <DialogPrimitive.Close
                  aria-label={labels.close}
                  className="absolute right-3 top-3 grid place-items-center w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </DialogPrimitive.Close>
              </div>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
};

export default CertificateGallery;

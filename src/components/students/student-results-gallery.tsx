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
  Pin,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ResultKind, StudentResult } from "@/data/student-results";
import { KIND_STYLE, KindBadge, MEDAL, StudentAvatar } from "@/components/students/student-bits";
import { cn } from "@/lib/utils";

export type StudentGalleryLabels = {
  all: string;
  kinds: Record<ResultKind, string>;
  student: string;
  date: string;
  organization: string;
  place: string;
  position: string;
  course: string;
  skills: string;
  view: string;
  details: string;
  open: string;
  verify: string;
  downloadPdf: string;
  prev: string;
  next: string;
  close: string;
  empty: string;
  /** slug -> tayyor alt matn */
  alts: Record<string, string>;
  /** slug -> "1-o'rin" (faqat olimpiada) */
  places: Record<string, string>;
  /** guruh id -> "12 ta bitiruvchi" */
  graduates: Record<string, string>;
  viewCertificates: string;
  pinned: string;
};

type GroupEntry = { type: "group"; id: string; title: string; items: StudentResult[] };
type Entry = { type: "single"; r: StudentResult } | GroupEntry;

const StudentResultsGallery = ({
  results,
  kinds,
  labels,
}: {
  results: StudentResult[];
  kinds: ResultKind[];
  labels: StudentGalleryLabels;
}) => {
  const [filter, setFilter] = useState<ResultKind | "all">("all");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  /** Lightbox ketma-ketligi: guruh kartasidan ochilsa — faqat shu guruh sertifikatlari */
  const [sequence, setSequence] = useState<string[] | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? results : results.filter((r) => r.kind === filter)),
    [results, filter]
  );
  // Lightbox faqat rasmi bor natijalar orasida aylanadi
  const withImage = useMemo(() => {
    const list = visible.filter((r) => r.image);
    return sequence ? list.filter((r) => sequence.includes(r.slug)) : list;
  }, [visible, sequence]);
  const open = (slug: string, seq: string[] | null = null) => {
    setSequence(seq);
    setOpenSlug(slug);
  };
  const openIndex = openSlug ? withImage.findIndex((r) => r.slug === openSlug) : -1;
  const active = openIndex >= 0 ? withImage[openIndex] : null;

  // Yillar bo'yicha; bir guruhdagi natijalar (masalan, bitta kurs bitiruvchilari) bitta kartaga
  const byYear = useMemo(() => {
    const years: { year: number; count: number; entries: Entry[] }[] = [];
    const seen = new Map<string, { entry: GroupEntry; year: (typeof years)[number] }>();
    const topYear = Math.max(...visible.map((r) => r.year));
    visible.forEach((r) => {
      const yearKey = r.pinned ? topYear : r.year;
      const known = r.group ? seen.get(r.group.id) : undefined;
      if (known) {
        known.entry.items.push(r);
        known.year.count++;
        return;
      }
      let y = years[years.length - 1];
      if (!y || y.year !== yearKey) years.push((y = { year: yearKey, count: 0, entries: [] }));
      y.count++;
      if (r.group) {
        const entry: GroupEntry = { type: "group", id: r.group.id, title: r.group.title, items: [r] };
        seen.set(r.group.id, { entry, year: y });
        y.entries.push(entry);
      } else y.entries.push({ type: "single", r });
    });
    // Guruh ichida — alifbo tartibida
    seen.forEach(({ entry }) => entry.items.sort((a, b) => a.student.name.localeCompare(b.student.name)));
    return years;
  }, [visible]);

  const counts = useMemo(() => {
    const m: Partial<Record<ResultKind, number>> = {};
    results.forEach((r) => (m[r.kind] = (m[r.kind] ?? 0) + 1));
    return m;
  }, [results]);

  const go = useCallback(
    (step: number) => {
      if (openIndex < 0 || withImage.length === 0) return;
      setOpenSlug(withImage[(openIndex + step + withImage.length) % withImage.length].slug);
    },
    [openIndex, withImage]
  );

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go]);

  const subtitle = (r: StudentResult) =>
    [r.kind === "olympiad" ? labels.places[r.slug] : r.position, r.organization?.name].filter(Boolean).join(" · ");

  return (
    <>
      <div role="tablist" aria-label={labels.all} className="flex flex-wrap gap-2">
        {(["all", ...kinds] as const)
          .filter((k) => k === "all" || counts[k])
          .map((k) => {
            const selected = filter === k;
            return (
              <button
                key={k}
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(k)}
                className={cn(
                  "inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm border-[.5px] transition-colors",
                  selected
                    ? "bg-zinc-100 text-black border-zinc-100"
                    : "border-zinc-600 text-zinc-300 hover:border-zinc-400 hover:text-zinc-100"
                )}
              >
                {k === "all" ? labels.all : labels.kinds[k]}
                <span
                  className={cn(
                    "font-mono text-[11px] rounded-full px-1.5",
                    selected ? "bg-black/10" : "bg-zinc-800 text-zinc-400"
                  )}
                >
                  {k === "all" ? results.length : counts[k]}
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
              <span className="font-mono text-xs text-zinc-500">{group.count}</span>
            </div>

            <motion.ul layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {group.entries.map((entry) => {
                  if (entry.type === "group") {
                    const first = entry.items[0];
                    const slugs = entry.items.map((x) => x.slug);
                    const dates = Array.from(new Set(entry.items.map((x) => x.dateLabel)));
                    return (
                      <motion.li
                        key={entry.id}
                        id={entry.id}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="scroll-mt-24 md:col-span-2 xl:col-span-3"
                      >
                        <article
                          className="group grid h-full grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] overflow-hidden rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/40 transition-colors hover:border-zinc-500"
                          style={{ backdropFilter: "blur(2px)" }}
                        >
                          {first.thumb && (
                            <button
                              type="button"
                              onClick={() => open(first.slug, slugs)}
                              className="relative block overflow-hidden bg-zinc-800 aspect-[16/11] cursor-zoom-in"
                              aria-label={`${labels.viewCertificates}: ${entry.title}`}
                            >
                              {/* Ustma-ust turgan sertifikatlar effekti */}
                              <span className="absolute inset-6 translate-x-3 -translate-y-2 rotate-3 rounded-md bg-white/60 shadow" aria-hidden="true" />
                              <span className="absolute inset-6 translate-x-1.5 -translate-y-1 rotate-[1.5deg] rounded-md bg-white/80 shadow" aria-hidden="true" />
                              <span className="absolute inset-6">
                                <Image
                                  src={first.thumb}
                                  alt={labels.alts[first.slug] ?? first.title}
                                  fill
                                  sizes="(min-width: 1024px) 40vw, 100vw"
                                  className="object-contain rounded-md shadow-lg transition-transform duration-500 group-hover:scale-[1.02]"
                                />
                              </span>
                              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-xs text-white">
                                <Expand className="w-3.5 h-3.5" aria-hidden="true" /> {entry.items.length}
                              </span>
                            </button>
                          )}
                          <div className="flex flex-col p-5 md:p-6">
                            <div className="flex flex-wrap items-center gap-2">
                              <KindBadge kind={first.kind} label={labels.kinds[first.kind]} />
                              <span className="text-xs text-zinc-400">{labels.graduates[entry.id]}</span>
                            </div>
                            <h3 className="mt-3 text-xl leading-snug text-zinc-100">{entry.title}</h3>
                            {first.organization && (
                              <p className="mt-2 text-sm text-zinc-300">{first.organization.name}</p>
                            )}
                            <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-400">
                              <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                              {dates.join(" · ")}
                            </p>
                            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={labels.student}>
                              {entry.items.map((x) => (
                                <li key={x.slug}>
                                  <Link
                                    href={`/students/${x.slug}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border-[.5px] border-zinc-700 bg-zinc-800/60 py-0.5 pl-0.5 pr-2.5 text-xs text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 transition-colors"
                                  >
                                    <StudentAvatar r={x} size={22} />
                                    {x.student.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                            {first.partners.length > 0 && (
                              <ul className="mt-5 flex flex-wrap items-center gap-2" aria-label="Partners">
                                {first.partners.map((pt) =>
                                  pt.logo ? (
                                    <li key={pt.name} className="rounded-md bg-white px-2 py-1">
                                      <Image src={pt.logo} alt={pt.name} title={pt.name} width={120} height={36} className="h-7 w-auto object-contain" />
                                    </li>
                                  ) : null
                                )}
                              </ul>
                            )}
                            <div className="mt-auto pt-5">
                              <button
                                type="button"
                                onClick={() => open(first.slug, slugs)}
                                className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-zinc-100 text-black text-sm hover:bg-white transition-colors"
                              >
                                <Expand className="w-4 h-4" aria-hidden="true" /> {labels.viewCertificates}
                              </button>
                            </div>
                          </div>
                        </article>
                      </motion.li>
                    );
                  }
                  const r = entry.r;
                  const { icon: KindIcon, glow } = KIND_STYLE[r.kind];
                  return (
                    <motion.li
                      key={r.slug}
                      id={r.slug}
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
                        {r.thumb ? (
                          <button
                            type="button"
                            onClick={() => open(r.slug)}
                            className="relative block overflow-hidden bg-zinc-800 aspect-[16/11] cursor-zoom-in"
                            aria-label={`${labels.view}: ${r.student.name} — ${r.title}`}
                          >
                            <Image
                              src={r.thumb}
                              alt={labels.alts[r.slug] ?? r.title}
                              fill
                              sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                              <Expand className="w-3.5 h-3.5" aria-hidden="true" /> {labels.view}
                            </span>
                          </button>
                        ) : (
                          // Rasmsiz natija: rangli fon + katta avatar
                          <div
                            className={cn(
                              "relative aspect-[16/11] grid place-items-center bg-gradient-to-br to-zinc-900",
                              glow
                            )}
                          >
                            <KindIcon className="absolute right-4 top-4 w-16 h-16 text-white/5" aria-hidden="true" />
                            <StudentAvatar r={r} size={96} />
                          </div>
                        )}
                        {r.pinned && (
                          <span
                            title={labels.pinned}
                            className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-medium text-black shadow"
                          >
                            <Pin className="w-3 h-3" aria-hidden="true" /> {labels.pinned}
                          </span>
                        )}
                        {r.place && MEDAL[r.place] && (
                          <span className="absolute top-3 left-3 text-3xl drop-shadow" aria-hidden="true">
                            {MEDAL[r.place]}
                          </span>
                        )}

                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-center gap-3">
                            {r.thumb && <StudentAvatar r={r} size={36} />}
                            <div className="min-w-0">
                              <p className="text-zinc-100 truncate">{r.student.name}</p>
                              <KindBadge kind={r.kind} label={labels.kinds[r.kind]} className="mt-1" />
                            </div>
                          </div>
                          <h3 className="mt-4 text-lg leading-snug text-zinc-100">
                            <Link href={`/students/${r.slug}`} className="hover:underline underline-offset-4">
                              {r.title}
                            </Link>
                          </h3>
                          {subtitle(r) && <p className="mt-1 text-sm text-zinc-300">{subtitle(r)}</p>}
                          <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-400">
                            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span className="sr-only">{labels.date}: </span>
                            <time dateTime={r.date}>{r.dateLabel}</time>
                          </p>
                          {r.course && (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                              <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {labels.course}: {r.course}
                            </p>
                          )}
                          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={labels.skills}>
                            {r.skills.slice(0, 4).map((s) => (
                              <li key={s} className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                                {s}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-auto pt-5 flex items-center justify-between gap-3 text-sm">
                            <Link
                              href={`/students/${r.slug}`}
                              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
                            >
                              {labels.details} <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </Link>
                            {r.url && (
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                              >
                                {r.kind === "certificate" ? labels.verify : labels.open} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          </section>
        ))}
      </div>

      <DialogPrimitive.Root open={active !== null} onOpenChange={(o) => !o && setOpenSlug(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-[61] flex items-center justify-center p-3 md:p-8 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            onClick={(e) => e.target === e.currentTarget && setOpenSlug(null)}
          >
            {active && active.image && (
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
                  {withImage.length > 1 && (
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
                    <div className="flex items-center gap-3">
                      <StudentAvatar r={active} size={44} />
                      <div className="min-w-0">
                        <p className="text-zinc-100">{active.student.name}</p>
                        <KindBadge kind={active.kind} label={labels.kinds[active.kind]} className="mt-1" />
                      </div>
                    </div>
                    <DialogPrimitive.Title className="mt-4 text-xl leading-snug text-zinc-100">
                      {active.title}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-2 text-sm text-zinc-400 leading-relaxed">
                      {active.description}
                    </DialogPrimitive.Description>
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
                    <dt className="text-zinc-500">{labels.date}</dt>
                    <dd><time dateTime={active.date}>{active.dateLabel}</time></dd>
                    {active.place && (
                      <>
                        <dt className="text-zinc-500">{labels.place}</dt>
                        <dd className="text-amber-300">{MEDAL[active.place]} {labels.places[active.slug]}</dd>
                      </>
                    )}
                    {active.position && (
                      <>
                        <dt className="text-zinc-500">{labels.position}</dt>
                        <dd>{active.position}</dd>
                      </>
                    )}
                    {active.organization && (
                      <>
                        <dt className="text-zinc-500">{labels.organization}</dt>
                        <dd>{active.organization.name}</dd>
                      </>
                    )}
                    {active.course && (
                      <>
                        <dt className="text-zinc-500">{labels.course}</dt>
                        <dd>{active.course}</dd>
                      </>
                    )}
                  </dl>
                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    {active.url && (
                      <a
                        href={active.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-10 rounded-md bg-zinc-100 text-black text-sm hover:bg-white transition-colors"
                      >
                        {active.kind === "certificate" ? labels.verify : labels.open} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                    <div className={cn("grid gap-2", active.pdfUrl ? "grid-cols-2" : "grid-cols-1")}>
                      {active.pdfUrl && (
                        <a
                          href={active.pdfUrl}
                          download
                          className="inline-flex items-center justify-center gap-2 h-10 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" /> PDF
                        </a>
                      )}
                      <Link
                        href={`/students/${active.slug}`}
                        className="inline-flex items-center justify-center gap-2 h-10 rounded-md border-[.5px] border-zinc-600 text-sm hover:border-zinc-400 transition-colors"
                      >
                        {labels.details} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                    {withImage.length > 1 && (
                      <p className="text-center font-mono text-xs text-zinc-500">
                        {openIndex + 1} / {withImage.length}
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

export default StudentResultsGallery;

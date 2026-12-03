import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { LocalizedPartner } from "@/data/student-results";

/** Sertifikatlarda ko'rsatilgan hamkor tashkilotlar: logotip + nom (+ sayt) */
const Partners = ({
  partners,
  title,
  intro,
  id = "partners",
}: {
  partners: LocalizedPartner[];
  title: string;
  intro?: string;
  id?: string;
}) =>
  partners.length === 0 ? null : (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      {intro && <p className="mt-2 text-sm text-zinc-400">{intro}</p>}
      <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((p) => {
          const body = (
            <>
              <span className="flex h-20 items-center justify-center rounded-md bg-white px-4">
                {p.logo ? (
                  <Image src={p.logo} alt={p.name} width={240} height={72} className="max-h-14 w-auto object-contain" />
                ) : (
                  <span className="text-center text-sm text-zinc-800">{p.name}</span>
                )}
              </span>
              <span className="mt-3 flex items-start justify-between gap-2 text-sm text-zinc-300">
                {p.name}
                {p.url && <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />}
              </span>
            </>
          );
          const cls =
            "flex h-full flex-col rounded-xl border-[.5px] border-zinc-700 bg-zinc-900/40 p-4 transition-colors";
          return (
            <li key={p.name}>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:border-zinc-500`}>
                  {body}
                </a>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );

export default Partners;

import Image from "next/image";
import { Briefcase, GraduationCap, Rocket, Trophy, type LucideIcon } from "lucide-react";
import { initials, type ResultKind, type StudentResult } from "@/data/student-results";
import { cn } from "@/lib/utils";

/** Server va client komponentlarda umumiy: tur belgisi va o'quvchi avatari */

export const KIND_STYLE: Record<ResultKind, { icon: LucideIcon; badge: string; glow: string }> = {
  olympiad: {
    icon: Trophy,
    badge: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
    glow: "from-amber-500/25",
  },
  certificate: {
    icon: GraduationCap,
    badge: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
    glow: "from-sky-500/25",
  },
  job: {
    icon: Briefcase,
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    glow: "from-emerald-500/25",
  },
  project: {
    icon: Rocket,
    badge: "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-500/30",
    glow: "from-fuchsia-500/25",
  },
};

export const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export const KindBadge = ({ kind, label, className }: { kind: ResultKind; label: string; className?: string }) => {
  const { icon: Icon, badge } = KIND_STYLE[kind];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] ring-1 ring-inset", badge, className)}>
      <Icon className="w-3 h-3" aria-hidden="true" />
      {label}
    </span>
  );
};

export const StudentAvatar = ({ r, size = 40 }: { r: StudentResult; size?: number }) =>
  r.photo ? (
    <Image
      src={r.photo}
      alt={r.student.name}
      width={size}
      height={size}
      className="rounded-full object-cover ring-2 ring-zinc-900 shrink-0"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid place-items-center rounded-full bg-zinc-700 text-zinc-100 font-mono ring-2 ring-zinc-900 shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(r.student.name)}
    </span>
  );

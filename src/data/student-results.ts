import { pick, type Localized } from "@/data/types";
import { formatCertDate } from "@/data/certificates";

/**
 * O'quvchilarim natijalari: sertifikat/diplom, olimpiada/tanlov, ishga joylashish, loyiha.
 *
 * Yangi natija qo'shish (batafsil: docs/students.md):
 *   1. Rasm/PDF:  python scripts/add-student-media.py <fayl> <slug>
 *      (o'quvchi surati uchun: python scripts/add-student-media.py <rasm> <slug> --photo)
 *   2. Quyidagi STUDENT_RESULTS_DEF ro'yxatiga yozuv qo'shing (namuna — fayl oxirida).
 *   3. npm run build -> commit -> push.
 *
 * Ro'yxat bo'sh bo'lsa /students sahifasi, menyu havolasi va "Men haqimda" bloki ko'rinmaydi.
 * O'quvchi ismi va surati faqat uning (voyaga yetmagan bo'lsa — ota-onasining) roziligi bilan.
 */

export type ResultKind = "certificate" | "olympiad" | "job" | "project";

export const RESULT_KINDS: ResultKind[] = ["olympiad", "certificate", "job", "project"];

type StudentResultDef = {
  /** URL qismi: /students/<slug>. Fayllar ham shu nom bilan: public/students/<slug>.webp */
  slug: string;
  student: {
    name: string;
    /** Boshqa yozilishlari (SEO): "Doniyor Normurodov" */
    alternateNames?: string[];
    /**
     * Surat: true — public/students/<slug>-photo.webp; matn — public/students/<matn>-photo.webp
     * (bir o'quvchining bir nechta natijasi bitta suratdan foydalanadi)
     */
    photo?: boolean | string;
    github?: string;
    website?: string;
  };
  kind: ResultKind;
  /** Natija nomi: "Viloyat informatika olimpiadasi", "Junior Python dasturchi" ... */
  title: Localized;
  description: Localized;
  /** ISO sana; faqat oy ma'lum bo'lsa "YYYY-MM" */
  date: string;
  /** Tanlov tashkilotchisi / ish joyi (kompaniya) / sertifikat beruvchi */
  organization?: { name: string; url?: string };
  /** Olimpiada/tanlovdagi o'rin */
  place?: number;
  /** Ishga joylashish: lavozim */
  position?: Localized;
  /** Qaysi kursimda o'qigan: "Python Backend", "Frontend" ... */
  course?: string;
  /** Loyiha sayti / sertifikatni tekshirish / LinkedIn */
  url?: string;
  /** Natijani tasdiqlovchi rasmiy manba (yangilik, e'lon) */
  sourceUrl?: string;
  /** Tadbir o'tgan joy: "Zomin tumani, Jizzax viloyati" */
  location?: string;
  /** Bog'liq loyiha sahifasi: src/data/projects.tsx dagi id */
  projectId?: string;
  /** Rasm o'lchami (add-student-media.py chiqarib beradi). Yo'q bo'lsa — rasmsiz karta */
  image?: { width: number; height: number };
  /** Rasm fayli nomi, agar slug'dan farq qilsa (bir tadbir rasmi bir nechta natijada) */
  media?: string;
  /** Qo'shimcha suratlar: public/students/<nom>.webp (o'lcham bilan) */
  gallery?: { name: string; width: number; height: number }[];
  /** true — public/students/<slug>.pdf mavjud */
  pdf?: boolean;
  skills: string[];
};

const STUDENT_RESULTS_DEF: StudentResultDef[] = [
  // Yangi natijalarni shu yerga qo'shing (namuna — fayl oxirida)
];

export type StudentResult = Omit<StudentResultDef, "title" | "description" | "position" | "image" | "gallery"> & {
  title: string;
  description: string;
  position?: string;
  dateLabel: string;
  year: number;
  image?: string;
  thumb?: string;
  width?: number;
  height?: number;
  photo?: string;
  pdfUrl?: string;
  gallery: { src: string; thumb: string; width: number; height: number }[];
};

const localize = (r: StudentResultDef, locale: string): StudentResult => {
  const media = r.media ?? r.slug;
  const photo = r.student.photo === true ? r.slug : r.student.photo || undefined;
  return {
  ...r,
  title: pick(r.title, locale),
  description: pick(r.description, locale),
  position: r.position ? pick(r.position, locale) : undefined,
  dateLabel: formatCertDate(r.date, locale),
  year: Number(r.date.slice(0, 4)),
  image: r.image ? `/students/${media}.webp` : undefined,
  thumb: r.image ? `/students/${media}-thumb.webp` : undefined,
  width: r.image?.width,
  height: r.image?.height,
  photo: photo ? `/students/${photo}-photo.webp` : undefined,
  pdfUrl: r.pdf ? `/students/${r.slug}.pdf` : undefined,
  gallery: (r.gallery ?? []).map((g) => ({
    src: `/students/${g.name}.webp`,
    thumb: `/students/${g.name}-thumb.webp`,
    width: g.width,
    height: g.height,
  })),
  };
};

/** Eng yangisi birinchi */
export const getStudentResults = (locale: string): StudentResult[] =>
  [...STUDENT_RESULTS_DEF].sort((a, b) => b.date.localeCompare(a.date)).map((r) => localize(r, locale));

export const getStudentResult = (slug: string, locale: string): StudentResult | undefined => {
  const r = STUDENT_RESULTS_DEF.find((x) => x.slug === slug);
  return r ? localize(r, locale) : undefined;
};

export const studentResultSlugs = () => STUDENT_RESULTS_DEF.map((r) => r.slug);

export const hasStudentResults = STUDENT_RESULTS_DEF.length > 0;

/** "Aziz Karimov" -> "AK" (surat bo'lmaganda avatar uchun) */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/*
──────────────── NAMUNALAR (nusxa olib, ro'yxatga qo'ying) ────────────────

  // Olimpiada / tanlov
  {
    slug: "aziz-karimov-informatika-olimpiadasi-2026",
    student: { name: "Aziz Karimov", photo: true },
    kind: "olympiad",
    title: {
      uz: "Jizzax viloyati informatika olimpiadasi",
      ru: "Олимпиада по информатике Джизакской области",
      en: "Jizzakh Region Informatics Olympiad",
    },
    description: {
      uz: "Python bo'yicha algoritmik masalalarda 1-o'rinni egalladi.",
      ru: "Занял 1-е место в решении алгоритмических задач на Python.",
      en: "Took 1st place solving algorithmic problems in Python.",
    },
    date: "2026-05-14",
    organization: { name: "Jizzax viloyati XTB" },
    place: 1,
    course: "Python dasturlash",
    image: { width: 1600, height: 1131 },
    skills: ["Python", "Algoritmlar"],
  },

  // Ishga joylashish
  {
    slug: "dilnoza-rahimova-junior-python",
    student: { name: "Dilnoza Rahimova" },
    kind: "job",
    title: { uz: "Ishga joylashdi", ru: "Устроилась на работу", en: "Got a job" },
    position: { uz: "Junior Python dasturchi", ru: "Junior Python-разработчик", en: "Junior Python Developer" },
    description: { uz: "...", ru: "...", en: "..." },
    date: "2026-09",
    organization: { name: "Kompaniya nomi", url: "https://kompaniya.uz" },
    course: "Python Backend",
    url: "https://www.linkedin.com/in/...",
    skills: ["Python", "Django", "PostgreSQL"],
  },

  // Sertifikat / diplom
  {
    slug: "...",
    student: { name: "..." },
    kind: "certificate",
    title: { uz: "IELTS 7.0", ru: "IELTS 7.0", en: "IELTS 7.0" },
    description: { uz: "...", ru: "...", en: "..." },
    date: "2026-06-01",
    organization: { name: "British Council" },
    image: { width: 1600, height: 1131 },
    pdf: true,
    skills: ["English"],
  },

  // Loyiha
  {
    slug: "...",
    student: { name: "..." },
    kind: "project",
    title: { uz: "Maktab uchun Telegram bot", ru: "Telegram-бот для школы", en: "Telegram bot for a school" },
    description: { uz: "...", ru: "...", en: "..." },
    date: "2026-03",
    course: "Telegram botlar",
    url: "https://t.me/...",
    image: { width: 1600, height: 900 },
    skills: ["Python", "aiogram"],
  },
*/

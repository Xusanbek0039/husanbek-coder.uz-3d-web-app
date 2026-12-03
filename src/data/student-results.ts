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
  /** ISO sana; faqat oy ma'lum bo'lsa "YYYY-MM", faqat yil — "YYYY" */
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
  /** Loyiha kodi (GitHub) */
  repoUrl?: string;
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

// ── Bir nechta natijada takrorlanadigan matnlar ──

const IDEATON_TITLE: Localized = {
  uz: "“Ideaton” startaplar tanlovi (Zomin tumani)",
  ru: "Конкурс стартапов «Ideaton» (Зааминский район)",
  en: "“Ideaton” Startup Competition (Zaamin District)",
};
const IDEATON_INTRO: Localized = {
  uz: "Zomin tumanida “Payshanba — Yoshlar kuni” doirasida o'tkazilgan “Ideaton” startaplar tanlovida",
  ru: "На конкурсе стартапов «Ideaton», проведённом в Зааминском районе в рамках акции «Четверг — день молодёжи»,",
  en: "At the “Ideaton” startup competition held in Zaamin District as part of the “Thursday — Youth Day” initiative,",
};
const IDEATON_TAIL: Localized = {
  uz: "Loyihalar dolzarbligi, amaliy ahamiyati, innovatsion yondashuvi va iqtisodiy samaradorligi bo'yicha baholandi; g'oliblarga tuman hokimi tomonidan diplom va esdalik sovg'alari topshirildi.",
  ru: "Проекты оценивались по актуальности, практической значимости, инновационному подходу и экономической эффективности; победителям хоким района вручил дипломы и памятные подарки.",
  en: "Projects were judged on relevance, practical value, innovation and economic efficiency; the district governor (hokim) presented the winners with diplomas and gifts.",
};
const IDEATON_GALLERY = [
  { name: "ideaton-zomin-2026-2", width: 1280, height: 853 },
  { name: "ideaton-zomin-2026-1", width: 1280, height: 853 },
  { name: "ideaton-zomin-2026-3", width: 1280, height: 853 },
];

const AI_TALENTS_TITLE: Localized = {
  uz: "AI Talents Jizzax 2026 hakatoni (MarosimGo jamoasi)",
  ru: "Хакатон AI Talents Jizzax 2026 (команда MarosimGo)",
  en: "AI Talents Jizzax 2026 Hackathon (MarosimGo team)",
};
const AI_TALENTS_DESCRIPTION: Localized = {
  uz: "AI Talents Jizzax 2026 hakatonida MarosimGo loyihasi bilan jamoa tarkibida 2-o'rinni egalladi. MarosimGo — oila, video studiya va to'yxonani bitta platformada bog'laydigan tizim (Django DRF + Next.js), sun'iy intellekt asosidagi tadbir rejalashtiruvchi va virtual kiyim sinab ko'rish modullari bilan. Jamoa: Husan Suyunov (sardor), Mirsaid Ibrohimov, Burxon Meliyev, Doniyor Normurodov, Asadbek Maqsudov.",
  ru: "Занял 2-е место в составе команды на хакатоне AI Talents Jizzax 2026 с проектом MarosimGo — платформой, объединяющей семьи, видеостудии и банкетные залы (Django DRF + Next.js), с ИИ-планировщиком мероприятий и виртуальной примеркой. Команда: Хусан Суюнов (капитан), Мирсаид Иброхимов, Бурхон Мелиев, Дониёр Нормуродов, Асадбек Максудов.",
  en: "Took 2nd place as part of a team at the AI Talents Jizzax 2026 hackathon with MarosimGo — a platform connecting families, video studios and wedding venues (Django DRF + Next.js), with an AI event planner and virtual try-on. Team: Husan Suyunov (captain), Mirsaid Ibrohimov, Burxon Meliyev, Doniyor Normurodov, Asadbek Maqsudov.",
};

const STUDENT_RESULTS_DEF: StudentResultDef[] = [
  // Yangi natijalarni shu yerga qo'shing (namuna — fayl oxirida)

  // ── AI Talents Jizzax 2026 — MarosimGo jamoasi, 2-o'rin ──
  // Manba: https://itc-academy.uz/blog/EgTJgmi8AGib/ (jamoa tarkibi)
  {
    slug: "burxon-meliyev-ai-talents-jizzax-2026",
    student: {
      name: "Burxon Meliyev",
      alternateNames: ["Бурхон Мелиев"],
      photo: "burxon-meliyev",
      github: "https://github.com/burxonmeliyev",
      website: "https://burxon-coder.uz",
    },
    kind: "olympiad",
    title: AI_TALENTS_TITLE,
    description: AI_TALENTS_DESCRIPTION,
    date: "2026-11",
    place: 2,
    location: "Jizzax",
    url: "https://marosimgo.uz/",
    sourceUrl: "https://itc-academy.uz/blog/EgTJgmi8AGib/",
    projectId: "marosimgo",
    image: { width: 1440, height: 900 },
    media: "marosimgo-ai-talents-2026",
    skills: ["MarosimGo", "Django", "Next.js", "AI", "Hackathon"],
  },
  {
    slug: "mirsaid-ibrohimov-ai-talents-jizzax-2026",
    student: {
      name: "Mirsaid Ibrohimov",
      photo: "mirsaid-ibrohimov",
      github: "https://github.com/MirsaidIbrohimov",
    },
    kind: "olympiad",
    title: AI_TALENTS_TITLE,
    description: AI_TALENTS_DESCRIPTION,
    date: "2026-11",
    place: 2,
    location: "Jizzax",
    url: "https://marosimgo.uz/",
    sourceUrl: "https://itc-academy.uz/blog/EgTJgmi8AGib/",
    projectId: "marosimgo",
    image: { width: 1440, height: 900 },
    media: "marosimgo-ai-talents-2026",
    skills: ["MarosimGo", "Django", "Next.js", "AI", "Hackathon"],
  },

  // ── Mirkomil Noraliyev: ITC Host serveri administratori va Milano Kafe sayti ──
  {
    slug: "mirkomil-noraliyev-itc-host-administrator",
    student: { name: "Mirkomil Noraliyev", photo: "mirkomil-noraliyev", github: "https://github.com/mirkomilcoder" },
    kind: "job",
    title: {
      uz: "IT Creative Academy hosting serverining administratori",
      ru: "Администратор хостинг-сервера IT Creative Academy",
      en: "Hosting Server Administrator at IT Creative Academy",
    },
    position: { uz: "Server administratori", ru: "Администратор сервера", en: "Server Administrator" },
    description: {
      uz: "IT Creative Academy saytlari ishlaydigan hosting kompyuterini boshqaradi. ITC Host loyihasini yaratmoqda: oddiy kompyuterni bitta buyruq bilan xavfsiz uy serveriga aylantiradigan tizim — Cockpit boshqaruv paneli, Guardian monitoring va avtomatik tuzatish, GitHub'dan ilovalarni deploy qilish, PostgreSQL/Redis, Cloudflare Tunnel va Tailscale.",
      ru: "Администрирует хостинг-компьютер, на котором работают сайты IT Creative Academy. Разрабатывает ITC Host — систему, превращающую обычный компьютер в защищённый домашний сервер одной командой: панель Cockpit, мониторинг Guardian с автоисправлением, деплой приложений из GitHub, PostgreSQL/Redis, Cloudflare Tunnel и Tailscale.",
      en: "Administers the hosting computer that runs IT Creative Academy's websites. Builds ITC Host — a one-command system that turns an ordinary computer into a secure home server: Cockpit control panel, Guardian monitoring with auto-repair, app deploys from GitHub, PostgreSQL/Redis, Cloudflare Tunnel and Tailscale.",
    },
    date: "2026-11",
    organization: { name: "IT Creative Academy", url: "https://itc-academy.uz/" },
    url: "https://itc-host.uz/",
    repoUrl: "https://github.com/mirkomilcoder/itc-host",
    projectId: "itc-host",
    image: { width: 1200, height: 800 },
    media: "mirkomil-noraliyev-itc-host",
    skills: ["Ubuntu Server", "Docker", "Cockpit", "Cloudflare Tunnel", "Tailscale", "DevOps"],
  },
  {
    slug: "mirkomil-noraliyev-milano-kafe",
    student: { name: "Mirkomil Noraliyev", photo: "mirkomil-noraliyev", github: "https://github.com/mirkomilcoder" },
    kind: "project",
    title: {
      uz: "Milano Kafe — restoran uchun veb-sayt",
      ru: "Milano Kafe — сайт для ресторана",
      en: "Milano Kafe — restaurant website",
    },
    description: {
      uz: "Zomin tumanidagi Milano oilaviy restorani (trattoria) uchun sayt: onlayn menyu va qidiruv, savat va buyurtmalar, stol band qilish, \"Milano Hamyon & Keshbek\" shaxsiy kabineti, o'zbek/rus/ingliz tillari va tungi rejim.",
      ru: "Сайт семейного ресторана Milano (траттория) в Зааминском районе: онлайн-меню и поиск, корзина и заказы, бронирование столов, личный кабинет «Milano Hamyon & Keshbek», узбекский/русский/английский языки и тёмная тема.",
      en: "Website for Milano, a family restaurant (trattoria) in Zaamin District: online menu and search, cart and orders, table booking, a \"Milano Hamyon & Cashback\" account, Uzbek/Russian/English and dark mode.",
    },
    date: "2026-02",
    organization: { name: "Milano Kafe (Zomin)", url: "https://www.milano-kafe.uz/" },
    url: "https://www.milano-kafe.uz/",
    repoUrl: "https://github.com/mirkomilcoder/Milano-Cafe",
    image: { width: 1440, height: 900 },
    media: "mirkomil-noraliyev-milano-kafe",
    skills: ["TypeScript", "PostgreSQL", "Responsive", "i18n"],
  },

  // ── "Ideaton" startaplar tanlovi, Zomin tumani, 30.04.2026 ──
  // Manba: https://gov.uz/oz/zomin/news/view/160109
  // (yakka tartibda: 1-o'rin Doniyorbek Normurodov, 2-o'rin Komiljonov Ozodbek, 3-o'rin Mirkomil Noraliyev)
  {
    slug: "doniyorbek-normurodov-ideaton-zomin-2026",
    student: {
      name: "Doniyorbek Normurodov",
      alternateNames: ["Doniyor Normurodov", "Doniyorbek Coder"],
      photo: "doniyorbek-normurodov",
      github: "https://github.com/Coder-Doniyorbek",
      website: "https://www.doniyorbek-coder.uz/",
    },
    kind: "olympiad",
    title: IDEATON_TITLE,
    description: {
      uz: `${IDEATON_INTRO.uz} yakka tartibda 1-o'rinni egalladi. ${IDEATON_TAIL.uz}`,
      ru: `${IDEATON_INTRO.ru} занял 1-е место в индивидуальном зачёте. ${IDEATON_TAIL.ru}`,
      en: `${IDEATON_INTRO.en} took 1st place in the individual category. ${IDEATON_TAIL.en}`,
    },
    date: "2026-04-30",
    organization: { name: "Zomin tumani hokimligi", url: "https://gov.uz/oz/zomin" },
    place: 1,
    location: "Zomin tumani, Jizzax viloyati",
    sourceUrl: "https://gov.uz/oz/zomin/news/view/160109",
    image: { width: 1280, height: 853 },
    media: "ideaton-zomin-2026",
    gallery: IDEATON_GALLERY,
    skills: ["Startup", "Python", "JavaScript", "Pitching"],
  },
  {
    slug: "mirkomil-noraliyev-ideaton-zomin-2026",
    student: {
      name: "Mirkomil Noraliyev",
      photo: "mirkomil-noraliyev",
      github: "https://github.com/mirkomilcoder",
    },
    kind: "olympiad",
    title: IDEATON_TITLE,
    description: {
      uz: `${IDEATON_INTRO.uz} yakka tartibda 3-o'rinni egalladi. ${IDEATON_TAIL.uz}`,
      ru: `${IDEATON_INTRO.ru} занял 3-е место в индивидуальном зачёте. ${IDEATON_TAIL.ru}`,
      en: `${IDEATON_INTRO.en} took 3rd place in the individual category. ${IDEATON_TAIL.en}`,
    },
    date: "2026-04-30",
    organization: { name: "Zomin tumani hokimligi", url: "https://gov.uz/oz/zomin" },
    place: 3,
    location: "Zomin tumani, Jizzax viloyati",
    sourceUrl: "https://gov.uz/oz/zomin/news/view/160109",
    image: { width: 1280, height: 853 },
    media: "ideaton-zomin-2026",
    gallery: IDEATON_GALLERY,
    skills: ["Startup", "Python", "Django", "Pitching"],
  },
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

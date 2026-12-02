import { pick, type Localized } from "@/data/types";

/**
 * Sertifikatlar. Fayllar: public/certificates/<slug>.webp, <slug>-thumb.webp va <slug>.pdf
 * (asl PDF'lar — /sertificates papkasida). Yangi sertifikat qo'shish: rasm/PDF'ni shu nomlar bilan
 * public/certificates ga qo'ying va quyidagi ro'yxatga yozuv qo'shing — sahifa, sitemap va
 * JSON-LD avtomatik yangilanadi.
 */

export type CertificateCategory = "web" | "ai" | "security" | "mobile" | "design";

export type Issuer = {
  name: string;
  url: string;
  /** Kartadagi rangli belgi uchun (tailwind sinflari) */
  accent: string;
};

const ISSUERS = {
  mohirdev: { name: "Mohirdev", url: "https://mohirdev.uz", accent: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  google: {
    name: "Google Cloud · Coursera",
    url: "https://www.coursera.org",
    accent: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  },
  itstudy: {
    name: "IT Study · Raqamli ta'limni rivojlantirish markazi",
    url: "https://itstudy.uz",
    accent: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  },
  udacity: {
    name: "Udacity · One Million Uzbek Coders",
    url: "https://www.udacity.com",
    accent: "bg-cyan-500/15 text-cyan-300 ring-cyan-500/30",
  },
} satisfies Record<string, Issuer>;

type CertificateDef = {
  slug: string;
  title: Localized;
  /** Kurs turi: kurs, praktikum, mutaxassislik... */
  kind: Localized;
  description: Localized;
  issuer: Issuer;
  /** ISO sana. Faqat oy ma'lum bo'lsa — "YYYY-MM" */
  date: string;
  credentialId: string;
  verifyUrl?: string;
  category: CertificateCategory;
  skills: string[];
  /** Ball (100 dan) */
  score?: number;
  /** Rasm o'lchami (public/certificates/<slug>.webp) */
  width: number;
  height: number;
};

const COURSE: Localized = { uz: "Kurs", ru: "Курс", en: "Course" };
const PRACTICUM: Localized = { uz: "Praktikum", ru: "Практикум", en: "Practicum" };

const CERTIFICATES_DEF: CertificateDef[] = [
  {
    slug: "mohirdev-django-3",
    title: {
      uz: "Django 3 — Python'da Full Stack veb dasturlash",
      ru: "Django 3 — Full Stack веб-разработка на Python",
      en: "Django 3 — Full Stack Web Development in Python",
    },
    kind: COURSE,
    description: {
      uz: "Mohirdev platformasidagi Django 3 kursi: modellar, ORM, shablonlar, autentifikatsiya, formalar va to'liq veb ilovani deploy qilish.",
      ru: "Курс Django 3 на платформе Mohirdev: модели, ORM, шаблоны, аутентификация, формы и деплой полноценного веб-приложения.",
      en: "Django 3 course on Mohirdev: models, ORM, templates, authentication, forms and deploying a complete web application.",
    },
    issuer: ISSUERS.mohirdev,
    date: "2026-10-29",
    credentialId: "prac-6811a8f6",
    verifyUrl: "https://mohirdev.uz/certificate/verify?id=prac-6811a8f6",
    category: "web",
    skills: ["Python", "Django", "Full Stack"],
    width: 1600,
    height: 1131,
  },
  {
    slug: "mohirdev-kali-linux",
    title: { uz: "Kali Linux asoslari", ru: "Основы Kali Linux", en: "Kali Linux Fundamentals" },
    kind: COURSE,
    description: {
      uz: "Kali Linux asoslari: Linux buyruqlar qatori, tarmoq va kiberxavfsizlik vositalari bilan ishlash, axloqiy hakerlik asoslari.",
      ru: "Основы Kali Linux: командная строка Linux, работа с сетевыми инструментами и средствами кибербезопасности, основы этичного хакинга.",
      en: "Kali Linux fundamentals: the Linux command line, network and cybersecurity tools, and the basics of ethical hacking.",
    },
    issuer: ISSUERS.mohirdev,
    date: "2026-10-29",
    credentialId: "prac-4c9bf4c9",
    verifyUrl: "https://mohirdev.uz/certificate/verify?id=prac-4c9bf4c9",
    category: "security",
    skills: ["Kali Linux", "Linux", "Cybersecurity", "Networking"],
    width: 1600,
    height: 1131,
  },
  {
    slug: "itstudy-applied-ai",
    title: { uz: "Amaliy sun'iy intellekt", ru: "Прикладной искусственный интеллект", en: "Applied Artificial Intelligence" },
    kind: COURSE,
    description: {
      uz: "IT Study onlayn platformasida (Raqamli ta'limni rivojlantirish markazi) \"Amaliy sun'iy intellekt\" kursi 95 ball bilan tamomlangan.",
      ru: "Курс «Прикладной искусственный интеллект» на онлайн-платформе IT Study (Центр развития цифрового образования) окончен с результатом 95 баллов.",
      en: "\"Applied Artificial Intelligence\" course on the IT Study online platform (Digital Education Development Center), completed with a score of 95.",
    },
    issuer: ISSUERS.itstudy,
    date: "2026-04-20",
    credentialId: "OT 2622932100",
    verifyUrl: "https://itstudy.uz/certificate?id=12c32bc8-5f33-41f6-d417-08de9e7ab826",
    category: "ai",
    skills: ["Artificial Intelligence", "AI Tools"],
    score: 95,
    width: 1600,
    height: 1131,
  },
  {
    slug: "itstudy-graphic-design",
    title: { uz: "Grafik dizayn", ru: "Графический дизайн", en: "Graphic Design" },
    kind: COURSE,
    description: {
      uz: "IT Study onlayn platformasida (Raqamli ta'limni rivojlantirish markazi) \"Grafik dizayn\" kursi 90 ball bilan tamomlangan.",
      ru: "Курс «Графический дизайн» на онлайн-платформе IT Study (Центр развития цифрового образования) окончен с результатом 90 баллов.",
      en: "\"Graphic Design\" course on the IT Study online platform (Digital Education Development Center), completed with a score of 90.",
    },
    issuer: ISSUERS.itstudy,
    date: "2026-04-20",
    credentialId: "OT 262285693",
    verifyUrl: "https://itstudy.uz/certificate?id=6c3962b1-185e-4528-d3f0-08de9e7ab826",
    category: "design",
    skills: ["Graphic Design"],
    score: 90,
    width: 1600,
    height: 1131,
  },
  {
    slug: "google-generative-ai-learning-path",
    title: {
      uz: "Introduction to Generative AI Learning Path",
      ru: "Introduction to Generative AI Learning Path",
      en: "Introduction to Generative AI Learning Path",
    },
    kind: { uz: "Mutaxassislik (4 kurs)", ru: "Специализация (4 курса)", en: "Specialization (4 courses)" },
    description: {
      uz: "Google Cloud'ning Coursera'dagi mutaxassisligi: generativ AI, katta til modellari (LLM), mas'uliyatli AI va Google Cloud'da AI tamoyillarini qo'llash.",
      ru: "Специализация Google Cloud на Coursera: генеративный ИИ, большие языковые модели (LLM), ответственный ИИ и применение принципов ИИ в Google Cloud.",
      en: "Google Cloud specialization on Coursera: generative AI, large language models (LLMs), responsible AI and applying AI principles with Google Cloud.",
    },
    issuer: ISSUERS.google,
    date: "2026-03-28",
    credentialId: "4AFKZ1BDP88M",
    verifyUrl: "https://coursera.org/verify/specialization/4AFKZ1BDP88M",
    category: "ai",
    skills: ["Generative AI", "LLM", "Responsible AI", "Google Cloud"],
    width: 1600,
    height: 1236,
  },
  {
    slug: "mohirdev-full-stack-python",
    title: { uz: "Full Stack Python", ru: "Full Stack Python", en: "Full Stack Python" },
    kind: PRACTICUM,
    description: {
      uz: "Mohirdev'ning Full Stack Python praktikumi: Django va Django REST framework'da backend, PostgreSQL, RabbitMQ, frontend va DigitalOcean/Heroku'ga deploy.",
      ru: "Практикум Full Stack Python от Mohirdev: бэкенд на Django и Django REST framework, PostgreSQL, RabbitMQ, фронтенд и деплой на DigitalOcean/Heroku.",
      en: "Mohirdev's Full Stack Python practicum: Django and Django REST framework backend, PostgreSQL, RabbitMQ, frontend and deployment to DigitalOcean/Heroku.",
    },
    issuer: ISSUERS.mohirdev,
    date: "2025-03-24",
    credentialId: "prac-d2819f59",
    verifyUrl: "https://mohirdev.uz/certificate/verify?id=prac-d2819f59",
    category: "web",
    skills: [
      "Python",
      "Django",
      "Django REST framework",
      "PostgreSQL",
      "JavaScript",
      "HTML/CSS",
      "Bootstrap",
      "RabbitMQ",
      "DigitalOcean",
      "Heroku",
    ],
    width: 1600,
    height: 1069,
  },
  {
    slug: "mohirdev-ai-nlp",
    title: {
      uz: "Sun'iy intellekt — NLP (nutq bilan ishlash)",
      ru: "Искусственный интеллект — NLP (обработка речи)",
      en: "Artificial Intelligence — NLP (Natural Language Processing)",
    },
    kind: PRACTICUM,
    description: {
      uz: "Mohirdev'ning NLP praktikumi: matn va nutqqa ishlov berish, chatbotlar va ovozli yordamchilar yaratish, PyTorch va TensorFlow'da modellar.",
      ru: "Практикум NLP от Mohirdev: обработка текста и речи, создание чат-ботов и голосовых ассистентов, модели на PyTorch и TensorFlow.",
      en: "Mohirdev's NLP practicum: text and speech processing, building chatbots and voice assistants, models in PyTorch and TensorFlow.",
    },
    issuer: ISSUERS.mohirdev,
    date: "2025-03-24",
    credentialId: "prac-8b2c49ac",
    verifyUrl: "https://mohirdev.uz/certificate/verify?id=prac-8b2c49ac",
    category: "ai",
    skills: ["NLP", "PyTorch", "TensorFlow", "Pandas", "NumPy", "Google Colab"],
    width: 1600,
    height: 1069,
  },
  {
    slug: "udacity-android-development-completion",
    title: {
      uz: "Android Development Track — tugatganlik sertifikati",
      ru: "Android Development Track — сертификат об окончании",
      en: "Android Development Track — Certificate of Completion",
    },
    kind: { uz: "Yo'nalish (track)", ru: "Трек", en: "Track" },
    description: {
      uz: "\"Bir million o'zbek dasturchisi\" (One Million Uzbek Coders) loyihasi doirasida Udacity'ning Android Development yo'nalishi muvaffaqiyatli tugatilgan.",
      ru: "Успешно пройден трек Android Development от Udacity в рамках проекта «Один миллион узбекских программистов» (One Million Uzbek Coders).",
      en: "Successfully completed Udacity's Android Development Track as part of the One Million Uzbek Coders initiative.",
    },
    issuer: ISSUERS.udacity,
    date: "2023-02",
    credentialId: "9DNP3GE4",
    verifyUrl: "https://confirm.udacity.com/9DNP3GE4",
    category: "mobile",
    skills: ["Android", "Mobile Development"],
    width: 1600,
    height: 1108,
  },
  {
    slug: "udacity-android-development-participation",
    title: {
      uz: "Android Development Track — ishtirok sertifikati",
      ru: "Android Development Track — сертификат участника",
      en: "Android Development Track — Certificate of Participation",
    },
    kind: { uz: "Yo'nalish (track)", ru: "Трек", en: "Track" },
    description: {
      uz: "\"Bir million o'zbek dasturchisi\" (One Million Uzbek Coders) loyihasida Udacity'ning Android Development yo'nalishida ishtirok etganlik sertifikati.",
      ru: "Сертификат участника трека Android Development от Udacity в рамках проекта «Один миллион узбекских программистов».",
      en: "Certificate of participation in Udacity's Android Development Track, part of the One Million Uzbek Coders initiative.",
    },
    issuer: ISSUERS.udacity,
    date: "2023-02",
    credentialId: "KGQGFQWL",
    verifyUrl: "https://confirm.udacity.com/KGQGFQWL",
    category: "mobile",
    skills: ["Android", "Mobile Development"],
    width: 1600,
    height: 1108,
  },
];

export type Certificate = Omit<CertificateDef, "title" | "kind" | "description"> & {
  title: string;
  kind: string;
  description: string;
  /** "24-mart, 2025" — tanlangan tilda */
  dateLabel: string;
  year: number;
  image: string;
  thumb: string;
  pdf: string;
};

const DATE_LOCALES: Record<string, string> = { uz: "uz-Latn-UZ", ru: "ru-RU", en: "en-US" };

/** "2025-03-24" -> "24-mart, 2025"; "2023-02" -> "fevral, 2023" */
export const formatCertDate = (date: string, locale: string) => {
  const monthOnly = /^\d{4}-\d{2}$/.test(date);
  const d = new Date(monthOnly ? `${date}-01T00:00:00Z` : `${date}T00:00:00Z`);
  return new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? "uz-Latn-UZ", {
    ...(monthOnly ? {} : { day: "numeric" }),
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
};

const localize = (c: CertificateDef, locale: string): Certificate => ({
  ...c,
  title: pick(c.title, locale),
  kind: pick(c.kind, locale),
  description: pick(c.description, locale),
  dateLabel: formatCertDate(c.date, locale),
  year: Number(c.date.slice(0, 4)),
  image: `/certificates/${c.slug}.webp`,
  thumb: `/certificates/${c.slug}-thumb.webp`,
  pdf: `/certificates/${c.slug}.pdf`,
});

/** Eng yangisi birinchi */
export const getCertificates = (locale: string): Certificate[] =>
  [...CERTIFICATES_DEF].sort((a, b) => b.date.localeCompare(a.date)).map((c) => localize(c, locale));

export const getCertificate = (slug: string, locale: string): Certificate | undefined => {
  const c = CERTIFICATES_DEF.find((x) => x.slug === slug);
  return c ? localize(c, locale) : undefined;
};

export const certificateSlugs = () => CERTIFICATES_DEF.map((c) => c.slug);

export const CERTIFICATE_CATEGORIES: CertificateCategory[] = ["web", "ai", "security", "mobile", "design"];

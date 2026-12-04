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

export type Partner = {
  name: Localized;
  /** public/students/partners/<logo>.webp */
  logo?: string;
  url?: string;
};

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
    /** Telegram profili: https://t.me/... */
    telegram?: string;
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
  /** true — ro'yxatda (va "Men haqimda"da) sanasidan qat'i nazar birinchi turadi */
  pinned?: boolean;
  /** Sertifikatda ko'rsatilgan hamkor tashkilotlar */
  partners?: Partner[];
  /**
   * Bir kursni birga tugatganlar: ro'yxatda bitta guruh kartasiga birlashadi
   * (har biri baribir o'z sahifasiga ega)
   */
  group?: { id: string; title: Localized };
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

const DONIYORBEK: StudentResultDef["student"] = {
  name: "Doniyorbek Normurodov",
  alternateNames: ["Doniyor Normurodov", "Doniyorbek Coder"],
  photo: "doniyorbek-normurodov",
  github: "https://github.com/Coder-Doniyorbek",
  website: "https://www.doniyorbek-coder.uz/",
};

// ── "Kompyuter savodxonligi" kursi bitiruvchilari ──

const DIGITAL_PARTNERS: Partner[] = [
  {
    name: {
      uz: "O'zbekiston Respublikasi Raqamli texnologiyalar vazirligi",
      ru: "Министерство цифровых технологий Республики Узбекистан",
      en: "Ministry of Digital Technologies of the Republic of Uzbekistan",
    },
    logo: "raqamli-texnologiyalar-vazirligi",
    url: "https://digital.uz",
  },
  {
    name: {
      uz: "Raqamli ta'limni rivojlantirish markazi",
      ru: "Центр развития цифрового образования",
      en: "Digital Education Development Center",
    },
    logo: "raqamli-talimni-rivojlantirish-markazi",
  },
  {
    name: {
      uz: "«IT Shaharcha» Yoshlar axborot texnologiyalari markazi",
      ru: "Молодёжный центр информационных технологий «IT Shaharcha»",
      en: "“IT Shaharcha” Youth Information Technology Center",
    },
    logo: "it-shaharcha",
  },
];

const KS_GROUP = {
  id: "kompyuter-savodxonligi-mustaqillik-2026",
  title: {
    uz: "“Kompyuter savodxonligi” kursi — Zomin tumani “Mustaqillik” MFY",
    ru: "Курс «Компьютерная грамотность» — махалля «Мустакиллик», Зааминский район",
    en: "“Computer Literacy” course — Mustaqillik neighbourhood, Zaamin District",
  },
};

/** "Kompyuter savodxonligi" sertifikati — har bir bitiruvchi uchun bir xil tuzilma */
const ks = (slug: string, name: string, date: string): StudentResultDef => ({
  slug,
  student: { name },
  kind: "certificate",
  title: {
    uz: "“Kompyuter savodxonligi” kursi sertifikati",
    ru: "Сертификат курса «Компьютерная грамотность»",
    en: "“Computer Literacy” course certificate",
  },
  description: {
    uz: `${name} Zomin tumani “Mustaqillik” mahallasida o'tkazilgan “Kompyuter savodxonligi” kursini muvaffaqiyatli tamomlab, Raqamli ta'limni rivojlantirish markazi sertifikati bilan taqdirlandi. Sertifikat O'zbekiston Respublikasi Raqamli texnologiyalar vazirligi va «IT Shaharcha» Yoshlar axborot texnologiyalari markazi hamkorligida berilgan.`,
    ru: `${name} успешно окончил(а) курс «Компьютерная грамотность» в махалле «Мустакиллик» Зааминского района и получил(а) сертификат Центра развития цифрового образования. Сертификат выдан в партнёрстве с Министерством цифровых технологий Республики Узбекистан и молодёжным центром ИТ «IT Shaharcha».`,
    en: `${name} successfully completed the “Computer Literacy” course in the Mustaqillik neighbourhood of Zaamin District and received a certificate from the Digital Education Development Center, issued in partnership with the Ministry of Digital Technologies of Uzbekistan and the “IT Shaharcha” Youth IT Center.`,
  },
  date,
  organization: { name: "Raqamli ta'limni rivojlantirish markazi" },
  location: "Zomin tumani, “Mustaqillik” MFY",
  course: "Kompyuter savodxonligi",
  image: { width: 1600, height: 1131 },
  partners: DIGITAL_PARTNERS,
  group: KS_GROUP,
  skills: ["Kompyuter savodxonligi"],
});

// ── IT Center Zomin tuman filiali: maktab o'quvchilariga kompyuter savodxonligi ──

const itCenterJob = (slug: string, student: StudentResultDef["student"]): StudentResultDef => ({
  slug,
  student,
  kind: "job",
  title: {
    uz: "IT Center Zomin tuman filialida o'qituvchi",
    ru: "Преподаватель в филиале IT Center (Зааминский район)",
    en: "Instructor at IT Center, Zaamin District branch",
  },
  position: {
    uz: "Kompyuter savodxonligi o'qituvchisi",
    ru: "Преподаватель компьютерной грамотности",
    en: "Computer Literacy Instructor",
  },
  description: {
    uz: `${student.name} IT Center Zomin tuman filialiga ishga joylashdi: maktab o'quvchilariga kompyuter savodxonligi bo'yicha qo'shimcha darslar o'tadi.`,
    ru: `${student.name} устроился в филиал IT Center в Зааминском районе: проводит для школьников дополнительные занятия по компьютерной грамотности.`,
    en: `${student.name} joined the IT Center branch in Zaamin District, teaching additional computer literacy classes to school students.`,
  },
  date: "2026",
  organization: { name: "IT Center Zomin tuman filiali" },
  location: "Zomin tumani, Jizzax viloyati",
  skills: ["Kompyuter savodxonligi", "O'qitish"],
});

const STUDENT_RESULTS_DEF: StudentResultDef[] = [
  // Yangi natijalarni shu yerga qo'shing (namuna — fayl oxirida)

  // ── "Kompyuter savodxonligi" kursi, Zomin tumani "Mustaqillik" MFY, sentabr 2026 ──
  // Sertifikatlar: sertificates/student_sertificates. Rasmlarda pastki QR kod yopilgan —
  // u o'quvchining JSHSHIR raqami bor havolaga olib boradi (PDF ham shu sababli joylanmagan).
  ks("gulhayo-akbaraliyeva-kompyuter-savodxonligi-2026", "Gulhayo Akbaraliyeva", "2026-09-17"),
  ks("behroz-xolbayev-kompyuter-savodxonligi-2026", "Behro'z Xolbayev", "2026-09-17"),
  ks("kumushbibi-shavkatova-kompyuter-savodxonligi-2026", "Kumushbibi Shavkatova", "2026-09-17"),
  ks("lochinbek-abdunosirov-kompyuter-savodxonligi-2026", "Lochinbek Abdunosirov", "2026-09-17"),
  ks("javohir-danaboyev-kompyuter-savodxonligi-2026", "Javohir Danaboyev", "2026-09-17"),
  ks("dilnoza-eshmurzayeva-kompyuter-savodxonligi-2026", "Dilnoza Eshmurzayeva", "2026-09-21"),
  ks("jamshid-norqulov-kompyuter-savodxonligi-2026", "Jamshid Norqulov", "2026-09-21"),
  ks("muxiddin-abduraimov-kompyuter-savodxonligi-2026", "Muxiddin Abduraimov", "2026-09-21"),
  ks("fotima-kochiyeva-kompyuter-savodxonligi-2026", "Fotima Ko'chiyeva", "2026-09-21"),
  ks("ruxshona-eshqulova-kompyuter-savodxonligi-2026", "Ruxshona Eshqulova", "2026-09-21"),
  ks("xosila-turdimurodova-kompyuter-savodxonligi-2026", "Xosila Turdimurodova", "2026-09-21"),
  ks("ibrohim-abduvaliyev-kompyuter-savodxonligi-2026", "Ibrohim Abduvaliyev", "2026-09-21"),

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
  {
    slug: "mirkomil-noraliyev-movzen-bot",
    student: { name: "Mirkomil Noraliyev", photo: "mirkomil-noraliyev", github: "https://github.com/mirkomilcoder" },
    kind: "project",
    title: {
      uz: "MOVZEN BOT — Reels va TikTok'dagi kinoni topadigan Telegram bot",
      ru: "MOVZEN BOT — Telegram-бот, находящий фильм из Reels и TikTok",
      en: "MOVZEN BOT — Telegram bot that finds movies from Reels and TikTok",
    },
    description: {
      uz: "MOVZEN BOT Instagram Reels yoki TikTok'dagi parchadan kinoning nomini topib beradi: foydalanuvchi video, havola, kino nomi yoki kodini yuboradi — sun'iy intellekt qolganini qiladi.",
      ru: "MOVZEN BOT находит фильм по фрагменту из Instagram Reels или TikTok: пользователь отправляет видео, ссылку, название или код фильма — остальное делает искусственный интеллект.",
      en: "MOVZEN BOT identifies the movie behind an Instagram Reels or TikTok clip: the user sends a video, link, title or movie code and AI does the rest.",
    },
    date: "2026-12",
    url: "https://t.me/movzenbot",
    skills: ["Telegram Bot", "AI", "Python"],
  },

  // ── Ishga joylashganlar: IT Center Zomin tuman filiali ──
  itCenterJob("doniyorbek-normurodov-it-center-zomin", DONIYORBEK),
  itCenterJob("behnur-orishev-it-center-zomin", {
    name: "Behnur Orishev",
    photo: "behnur-orishev",
    telegram: "https://t.me/behnurdev",
  }),

  // ── Doniyorbek Normurodov: National AI Hackathon va loyihalari ──
  // Manba: https://www.doniyorbek-coder.uz/ (sertifikat PDF, loyihalar bo'limi)
  {
    slug: "doniyorbek-normurodov-national-ai-hackathon-jizzakh-2026",
    pinned: true,
    student: DONIYORBEK,
    kind: "certificate",
    title: {
      uz: "National AI Hackathon: Jizzakh — ishtirok sertifikati",
      ru: "National AI Hackathon: Jizzakh — сертификат участника",
      en: "National AI Hackathon: Jizzakh — Certificate of Appreciation",
    },
    description: {
      uz: "29-iyun – 2-iyul 2026 kunlari Jizzaxda o'tkazilgan National AI Hackathon (milliy sun'iy intellekt hakatoni)da jamoa bilan ishtirok etib, “Certificate of Appreciation” sertifikati bilan taqdirlandi. Jamoa sun'iy intellekt va zamonaviy texnologiyalar asosida innovatsion yechim ustida ishladi. Sertifikat haqiqiyligini eventflow.uz orqali tekshirish mumkin.",
      ru: "Участвовал в составе команды в National AI Hackathon (национальном хакатоне по искусственному интеллекту), прошедшем 29 июня – 2 июля 2026 года в Джизаке, и получил сертификат “Certificate of Appreciation”. Команда работала над инновационным решением на основе ИИ и современных технологий. Подлинность сертификата можно проверить на eventflow.uz.",
      en: "Took part with his team in the National AI Hackathon held in Jizzakh on June 29 – July 2, 2026, and received a Certificate of Appreciation. The team built an innovative solution using artificial intelligence and modern technologies. The certificate can be verified on eventflow.uz.",
    },
    date: "2026-06-29",
    location: "Jizzax",
    url: "https://eventflow.uz/certificates/verify?code=28af4043-fd13-4402-81d4-99d1259b5b8b",
    image: { width: 1131, height: 1600 },
    pdf: true,
    skills: ["AI", "Hackathon", "Teamwork"],
  },
  {
    slug: "doniyorbek-normurodov-astra-x",
    student: DONIYORBEK,
    kind: "project",
    title: {
      uz: "ASTRA X — ovozli AI yordamchi",
      ru: "ASTRA X — голосовой ИИ-ассистент",
      en: "ASTRA X — AI voice assistant",
    },
    description: {
      uz: "ASTRA X — kundalik vazifalarda yordam beradigan ovozli yordamchi dastur: ovozli buyruqlarni tushunadi va ovoz bilan javob beradi (TTS). Panelida tarjimon, valyuta kurslari, ob-havo, video qidirish, vazifalar, xotira va Study/Work/Gaming/Sleep rejimlari bor; o'zbek tilida ishlaydi.",
      ru: "ASTRA X — голосовой ассистент для повседневных задач: понимает голосовые команды и отвечает голосом (TTS). В панели — переводчик, курсы валют, погода, поиск видео, задачи, память и режимы Study/Work/Gaming/Sleep; работает на узбекском языке.",
      en: "ASTRA X is a voice assistant for everyday tasks: it understands voice commands and answers by voice (TTS). Its dashboard includes a translator, exchange rates, weather, video search, tasks, memory and Study/Work/Gaming/Sleep modes; it works in Uzbek.",
    },
    date: "2026-09",
    image: { width: 1363, height: 762 },
    skills: ["Python", "pyttsx3", "Text-to-Speech", "AI"],
  },
  {
    slug: "doniyorbek-normurodov-rassom-ai-bot",
    student: DONIYORBEK,
    kind: "project",
    title: {
      uz: "Rassom AI — matndan rasm chizadigan Telegram bot",
      ru: "Rassom AI — Telegram-бот, рисующий картинки по тексту",
      en: "Rassom AI — text-to-image Telegram bot",
    },
    description: {
      uz: "Rassom AI — foydalanuvchi yozgan matnli tavsif asosida rasm yaratadigan Telegram bot. Sun'iy intellekt modellari yordamida ijodiy g'oyalarni tasvirga aylantiradi.",
      ru: "Rassom AI — Telegram-бот, который создаёт изображения по текстовому описанию пользователя, превращая творческие идеи в картинки с помощью моделей ИИ.",
      en: "Rassom AI is a Telegram bot that generates images from a user's text description, turning creative ideas into pictures with AI models.",
    },
    date: "2026",
    url: "https://t.me/Rassom_Chizadigan_AI_bot",
    image: { width: 1600, height: 1000 },
    skills: ["Python", "aiogram", "pyTelegramBotAPI", "AI image generation"],
  },
  {
    slug: "doniyorbek-normurodov-chatgpt-telegram-bot",
    student: DONIYORBEK,
    kind: "project",
    title: {
      uz: "ChatGPT 5_bot — Telegram'dagi AI yordamchi",
      ru: "ChatGPT 5_bot — ИИ-ассистент в Telegram",
      en: "ChatGPT 5_bot — AI assistant on Telegram",
    },
    description: {
      uz: "ChatGPT modeliga asoslangan Telegram bot: tabiiy tildagi savollarni tushunadi va javob beradi — kontent yaratish, mijozlarga xizmat ko'rsatish va shaxsiy yordamchi sifatida foydalanish mumkin.",
      ru: "Telegram-бот на основе модели ChatGPT: понимает вопросы на естественном языке и отвечает на них — подходит для создания контента, поддержки клиентов и как личный ассистент.",
      en: "A Telegram bot built on the ChatGPT model: it understands natural-language questions and answers them — useful for content creation, customer support and as a personal assistant.",
    },
    date: "2026",
    url: "https://t.me/Uz_ChatGPT_AI_bot",
    skills: ["Python", "aiogram", "OpenAI API"],
  },

  // ── "Ideaton" startaplar tanlovi, Zomin tumani, 30.04.2026 ──
  // Manba: https://gov.uz/oz/zomin/news/view/160109
  // (yakka tartibda: 1-o'rin Doniyorbek Normurodov, 2-o'rin Komiljonov Ozodbek, 3-o'rin Mirkomil Noraliyev)
  {
    slug: "doniyorbek-normurodov-ideaton-zomin-2026",
    student: DONIYORBEK,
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

export type LocalizedPartner = { name: string; logo?: string; url?: string };

export type StudentResult = Omit<
  StudentResultDef,
  "title" | "description" | "position" | "image" | "gallery" | "partners" | "group"
> & {
  partners: LocalizedPartner[];
  group?: { id: string; title: string };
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
  partners: (r.partners ?? []).map((pt) => ({
    name: pick(pt.name, locale),
    logo: pt.logo ? `/students/partners/${pt.logo}.webp` : undefined,
    url: pt.url,
  })),
  group: r.group ? { id: r.group.id, title: pick(r.group.title, locale) } : undefined,
  gallery: (r.gallery ?? []).map((g) => ({
    src: `/students/${g.name}.webp`,
    thumb: `/students/${g.name}-thumb.webp`,
    width: g.width,
    height: g.height,
  })),
  };
};

/** Qadalganlar birinchi, keyin eng yangisi */
export const getStudentResults = (locale: string): StudentResult[] =>
  [...STUDENT_RESULTS_DEF]
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date))
    .map((r) => localize(r, locale));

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

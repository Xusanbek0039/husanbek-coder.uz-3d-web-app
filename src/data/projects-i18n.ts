import type { Project } from "./projects";

type Meta = { title: string; category: string; description: string };

/**
 * Loyihalarning ru/en sarlavha, kategoriya va qisqa tavsiflari.
 * O'zbekcha matnlar src/data/projects.tsx da. Batafsil `content` hozircha faqat o'zbekcha.
 */
const PROJECT_I18N: Record<string, { ru: Meta; en: Meta }> = {
  "itc-host": {
    ru: {
      title: "ITC Host — платформа управления сервером и деплоя",
      category: "Управление сервером и деплой",
      description:
        "Инфраструктурный проект, созданный вместе со студентами нашего учебного центра. Позволяет деплоить и управлять Telegram-ботами, сайтами и бэкенд-приложениями на собственном сервере центра.",
    },
    en: {
      title: "ITC Host — Server Management & Deployment Platform",
      category: "Server management & deployment",
      description:
        "A collaborative server infrastructure project developed with students at our educational center. It enables deployment and management of Telegram bots, websites, and backend applications on the center's own server.",
    },
  },
  "uz-sentiment": {
    ru: {
      title: "Uz-Sentiment — анализ узбекских отзывов",
      category: "NLP, анализ тональности",
      description:
        "NLP-проект, классифицирующий узбекские отзывы о товарах с Uzum Market на negative, neutral и positive. Датасет из ~352 тыс. отзывов, baseline на TF-IDF и дообученная XLM-RoBERTa, демо на FastAPI + React.",
    },
    en: {
      title: "Uz-Sentiment — Uzbek review analysis",
      category: "NLP, sentiment analysis",
      description:
        "NLP project classifying Uzbek product reviews from Uzum Market as negative, neutral or positive. ~352K-review dataset, TF-IDF baseline and fine-tuned XLM-RoBERTa, FastAPI + React demo.",
    },
  },
  marosimgo: {
    ru: {
      title: "MarosimGo — цифровая платформа для торжеств",
      category: "Django DRF + Next.js, 5 панелей",
      description:
        "Система, объединяющая семьи, видеостудии и банкетные залы на одной платформе: Django DRF API + 5 панелей на Next.js.",
    },
    en: {
      title: "MarosimGo — a digital platform for celebrations",
      category: "Django DRF + Next.js, 5 panels",
      description:
        "A system connecting families, video studios and wedding venues on one platform: Django DRF API + 5 Next.js panels.",
    },
  },
  "itc-academy": {
    ru: {
      title: "ITC Academy — онлайн-платформа IT-образования",
      category: "Django LMS, PWA, платежи",
      description:
        "Платформа IT-обучения с видеоуроками, тестами, AI-помощником, системой монет и онлайн-оплатой (Django, PWA).",
    },
    en: {
      title: "ITC Academy — an online IT education platform",
      category: "Django LMS, PWA, payments",
      description:
        "An IT learning platform with video lessons, tests, an AI assistant, a coin system and online payments (Django, PWA).",
    },
  },
  "itc-lms": {
    ru: {
      title: "LMS филиала IT Park в Зааминском районе",
      category: "React + Vite, Django DRF API",
      description:
        "Сайт и система управления обучением для филиала IT Park в Заамине: фронтенд на React + Vite, Django REST API.",
    },
    en: {
      title: "IT Park Zaamin branch LMS",
      category: "React + Vite, Django DRF API",
      description:
        "Website and learning management system for the IT Park Zaamin branch: React + Vite frontend, Django REST API.",
    },
  },
  "itc-academy-bot": {
    ru: {
      title: "Telegram-бот ITC Academy",
      category: "Telegram-бот, AI-помощник",
      description: "AI-помощник платформы ITC Academy в Telegram — курсы и новости в одном месте.",
    },
    en: {
      title: "ITC Academy Telegram bot",
      category: "Telegram bot, AI assistant",
      description: "The ITC Academy platform's AI assistant in Telegram — courses and news in one place.",
    },
  },
  goodever: {
    ru: {
      title: "Goodever.uz — интернет-магазин и CRM",
      category: "Интернет-магазин, CRM",
      description:
        "Интернет-магазин товаров для HoReCa, строительства и офиса: каталог, корзина, заказы и админ-панель.",
    },
    en: {
      title: "Goodever.uz — online store and CRM",
      category: "Online store, CRM",
      description:
        "An online store for HoReCa, construction and office supplies: catalog, cart, orders and an admin panel.",
    },
  },
  portfolio: {
    ru: {
      title: "Мой сайт-портфолио",
      category: "Портфолио",
      description:
        "Личный сайт-портфолио с 3D-интерфейсом на Three.js/Spline и богатыми анимациями (Next.js, TypeScript).",
    },
    en: {
      title: "My portfolio website",
      category: "Portfolio",
      description:
        "A personal portfolio with a Three.js/Spline 3D interface and rich animations (Next.js, TypeScript).",
    },
  },
  "shoira-blog": {
    ru: {
      title: "Сайт-портфолио Shoira",
      category: "Портфолио",
      description:
        "Современная трёхъязычная блог-платформа с тёмной и светлой темой — писать и делиться статьями.",
    },
    en: {
      title: "Shoira portfolio website",
      category: "Portfolio",
      description:
        "A modern trilingual blog platform with dark/light modes — for writing and sharing articles.",
    },
  },
  "chatgpt-telegram-bot": {
    ru: {
      title: "ChatGPT Telegram-бот",
      category: "OpenAI API",
      description: "Telegram-бот ChatGPT с открытым исходным кодом на базе OpenAI API.",
    },
    en: {
      title: "ChatGPT Telegram bot",
      category: "OpenAI API",
      description: "An open-source ChatGPT Telegram bot built on the OpenAI API.",
    },
  },
  "instagram-video-bot": {
    ru: {
      title: "Загрузка видео из Instagram",
      category: "Instagram API",
      description: "Бот с открытым кодом, который скачивает видео из Instagram через Telegram.",
    },
    en: {
      title: "Instagram video downloader",
      category: "Instagram API",
      description: "An open-source bot that downloads Instagram videos via Telegram.",
    },
  },
};

/** Loyihaning sarlavha/kategoriya/tavsifini tanlangan tilga moslaydi */
export function localizeProject<T extends Project>(project: T, locale: string): T {
  if (locale !== "ru" && locale !== "en") return project;
  const meta = PROJECT_I18N[project.id]?.[locale];
  return meta ? { ...project, ...meta } : project;
}

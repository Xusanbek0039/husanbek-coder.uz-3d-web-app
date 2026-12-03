import { experience } from "./experience";

/** Sayt egasining asosiy ko'rsatkichlari — barchasi data fayllardan hisoblanadi */

/** Ish tajribasi yillari: eng birinchi ish joyidan hozirgacha (src/data/experience.ts) */
export const experienceYears = (now = new Date()): number => {
  const first = Math.min(...experience.map((e) => e.start));
  return now.getFullYear() - first;
};

/**
 * O'qitilgan o'quvchilar yoki mijozlar soni.
 * null — ma'lumot hali berilmagan, ko'rsatkich saytda chiqmaydi.
 */
export const studentsCount: number | null = null;

/** Yuklab olinadigan CV fayl nomi */
export const CV_PDF_FILENAME = "Husanbek_Suyunov_CV.pdf";

/**
 * CV PDF manzili — statik fayl (public/files/cv/<til>/). Fayl build paytida sayt ma'lumotlaridan
 * yaratiladi (src/app/cv/[locale]/Husanbek_Suyunov_CV.pdf/route.ts) va scripts/copy-cv.mjs
 * uni public ga ko'chiradi. Serverless funksiyaga bog'liq emas.
 */
export const cvPdfPath = (locale: string) => `/files/cv/${locale}/${CV_PDF_FILENAME}`;

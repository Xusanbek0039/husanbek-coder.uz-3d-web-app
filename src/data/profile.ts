import { experience } from "./experience";

/** Sayt egasining asosiy ko'rsatkichlari — barchasi data fayllardan hisoblanadi */

/**
 * Dasturlash tajribasi yillari: dasturlash yoki o'qituvchilik bilan bog'liq birinchi lavozimdan
 * hozirgacha (src/data/experience.ts). Boshqa sohadagi ishlar (kind: [] — masalan, 2021-yilgi
 * buxgalter yordamchisi) va o'qish yillari hisobga olinmaydi — aks holda tajriba oshib ketadi.
 */
export const experienceYears = (now = new Date()): number => {
  const first = Math.min(
    ...experience
      .filter((e) => e.kind.includes("development") || e.kind.includes("teaching"))
      .map((e) => e.start)
  );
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

/**
 * itc-academy.uz media fayllari `Cross-Origin-Resource-Policy: same-origin` bilan
 * beriladi — brauzer ularni boshqa saytda (<video>, <img>, poster) ko'rsatmaydi.
 * Shuning uchun ular shu sayt orqali uzatiladi: /api/itc-media?path=/media/...
 * (next/image orqali chiqadigan rasmlarga kerak emas — ular serverda yuklanadi).
 */
export const ITC_MEDIA_ORIGIN = "https://itc-academy.uz";
export const ITC_MEDIA_ROUTE = "/api/itc-media";

export const ITC_MEDIA_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

/** Ruxsat etilgan yo'l: /media/... , ".." siz, ma'lum kengaytma bilan */
export const isItcMediaPath = (path: string) =>
  path.startsWith("/media/") &&
  !path.includes("..") &&
  !path.includes("//") &&
  (path.split(".").pop()?.toLowerCase() ?? "") in ITC_MEDIA_TYPES;

/** itc-academy.uz/media/... -> /api/itc-media?path=/media/... ; boshqa manzillar o'zgarmaydi */
export function itcMediaProxy(url: string): string;
export function itcMediaProxy(url: string | null | undefined): string | undefined;
export function itcMediaProxy(url: string | null | undefined) {
  if (!url) return undefined;
  try {
    const u = new URL(url, ITC_MEDIA_ORIGIN);
    const path = decodeURIComponent(u.pathname);
    if (u.origin !== ITC_MEDIA_ORIGIN || !isItcMediaPath(path)) return url;
    return `${ITC_MEDIA_ROUTE}?path=${encodeURIComponent(path)}${u.hash}`;
  } catch {
    return url;
  }
}

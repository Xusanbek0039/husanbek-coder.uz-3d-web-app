import { routing } from "@/i18n/routing";
import { getResumeData } from "@/lib/resume-data";
import { renderCvPdf } from "@/lib/cv-pdf";
import { CV_PDF_FILENAME } from "@/data/profile";

/**
 * /cv/{uz|ru|en}/Husanbek_Suyunov_CV.pdf — rezyume PDF'i.
 * Build paytida /resume sahifasi bilan bir xil ma'lumotdan (src/lib/resume-data.ts) yaratiladi
 * va har soatda yangilanadi (GitHub reytingi uchun).
 */
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params: { locale } }: { params: { locale: string } }) {
  const data = await getResumeData(locale);
  const pdf = await renderCvPdf(data, locale);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${CV_PDF_FILENAME}"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

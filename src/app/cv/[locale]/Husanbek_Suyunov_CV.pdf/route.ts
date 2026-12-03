import { routing } from "@/i18n/routing";
import { getResumeData } from "@/lib/resume-data";
import { renderCvPdf } from "@/lib/cv-pdf";
import { CV_PDF_FILENAME } from "@/data/profile";

/**
 * /cv/{uz|ru|en}/Husanbek_Suyunov_CV.pdf — rezyume PDF'i.
 * Faqat build paytida /resume sahifasi bilan bir xil ma'lumotdan (src/lib/resume-data.ts) yaratiladi,
 * so'ng scripts/copy-cv.mjs uni public/files/cv/ ga ko'chiradi. Netlify'da serverless funksiyada
 * qayta yaratish (ISR) 502 xato berardi — shuning uchun statik, eski URL esa redirect qilinadi.
 */
export const dynamic = "force-static";
export const revalidate = false;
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
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}

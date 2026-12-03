// next build'dan keyin: build paytida yaratilgan CV PDF'larini public/files/cv/ ga ko'chiradi.
// Sayt CV'ni statik fayl sifatida beradi — Netlify'da serverless funksiya ishlamaydi va yiqilmaydi.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const NAME = "Husanbek_Suyunov_CV.pdf";
for (const locale of ["uz", "ru", "en"]) {
  const src = join(".next", "server", "app", "cv", locale, `${NAME}.body`);
  if (!existsSync(src)) {
    console.warn(`[copy-cv] topilmadi: ${src} — public/files/cv dagi eski nusxa qoladi`);
    continue;
  }
  const dir = join("public", "files", "cv", locale);
  mkdirSync(dir, { recursive: true });
  copyFileSync(src, join(dir, NAME));
  console.log(`[copy-cv] ${join(dir, NAME)}`);
}

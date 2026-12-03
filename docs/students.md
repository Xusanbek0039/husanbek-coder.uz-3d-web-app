# O'quvchilar natijalarini qo'shish

Sahifa: `/students` (ru: `/ru/students`, en: `/en/students`), har bir natija — `/students/<slug>`.
Ro'yxat bo'sh bo'lsa sahifa, menyudagi "O'quvchilarim" havolasi va "Men haqimda"dagi blok ko'rinmaydi.

Natija turlari (`kind`):

| kind | Nima | Qo'shimcha maydonlar |
|---|---|---|
| `olympiad` | Olimpiada / tanlov | `place: 1` (🥇🥈🥉 belgisi), `organization` — tashkilotchi |
| `certificate` | Sertifikat / diplom | `organization` — beruvchi, `url` — tekshirish havolasi, `pdf: true` |
| `job` | Ishga joylashish | `position` — lavozim, `organization` — kompaniya, `url` — LinkedIn |
| `project` | O'quvchi loyihasi | `url` — sayt / bot havolasi |

## 1. Rasm va PDF

Loyiha ildizidan (Pillow va PyMuPDF kerak: `pip install pillow pymupdf`):

```bash
# Diplom, sertifikat yoki loyiha skrinshoti (PDF, JPG, PNG)
python scripts/add-student-media.py ~/Downloads/diplom.pdf aziz-karimov-olimpiada-2026

# O'quvchi surati (ixtiyoriy) — kvadrat avatar
python scripts/add-student-media.py ~/Downloads/aziz.jpg aziz-karimov-olimpiada-2026 --photo
```

Fayllar `public/students/` ga tushadi. Skript oxirida data faylga yoziladigan qatorlarni
(`image: { width, height }`, `pdf: true`) chiqarib beradi.

Slug — faqat lotin kichik harf, raqam va `-`: `ism-familiya-natija-yil`.
Rasm ixtiyoriy: rasmsiz natija kartada o'quvchi avatari (surat yoki bosh harflar) bilan chiqadi.

## 2. Ma'lumot

`src/data/student-results.ts` dagi `STUDENT_RESULTS_DEF` ro'yxatiga yozuv qo'shing. Fayl oxirida
har bir tur uchun tayyor namuna bor — nusxa olib to'ldiring. Matnlar 3 tilda (`uz`, `ru`, `en`).

## 3. Tekshirish va joylash

```bash
npm run build      # xato bo'lmasligi kerak
git add public/students src/data/student-results.ts
git commit -m "O'quvchi natijasi: Aziz Karimov"
git push           # Netlify o'zi deploy qiladi
```

## SEO

Har bir natija sahifasining sarlavhasi: **"{ism} — {natija} ({sana})"**. Google uchun
tuzilgan ma'lumot (JSON-LD): o'quvchi — `Person`, olimpiada — `award`, sertifikat —
`hasCredential`, ish — `worksFor` + `jobTitle`, loyiha — `CreativeWork`; ustoz sifatida
sayt egasi (`mentions`). Sahifalar `sitemap.xml` ga avtomatik qo'shiladi.

## Rozilik

O'quvchining ismi, surati va hujjati faqat uning roziligi bilan joylanadi;
18 yoshga to'lmaganlar uchun — ota-onasining roziligi bilan. Hujjatlardagi shaxsiy
ma'lumotlarni (pasport raqami, telefon, manzil) joylashdan oldin yopib qo'ying.

## Qo'shimcha maydonlar

| Maydon | Nima qiladi |
|---|---|
| `pinned: true` | Natija ro'yxatda va "Men haqimda"da sanasidan qat'i nazar birinchi turadi ("Qadalgan" belgisi bilan) |
| `group: { id, title }` | Bitta kursni birga tugatganlar ro'yxatda **bitta guruh kartasiga** birlashadi (har biri baribir o'z sahifasiga ega) |
| `partners: [...]` | Sertifikatda ko'rsatilgan hamkorlar: logotip (`public/students/partners/<nom>.webp`), nom, sayt. Sahifalarda "Hamkorlar" bloki va JSON-LD (`recognizedBy`) ga qo'shiladi |
| `media`, `gallery` | Bir nechta natija bitta rasmdan foydalansa / tadbirdan qo'shimcha suratlar |
| `sourceUrl`, `repoUrl`, `projectId` | Rasmiy manba, loyiha kodi, saytdagi loyiha sahifasi |

Ko'p bitiruvchili kurs uchun namuna — `ks()` yordamchisi (`src/data/student-results.ts`).

## QR kodlar va shaxsiy ma'lumot

Ba'zi sertifikatlardagi QR kod o'quvchining **JSHSHIR** raqami bor havolaga olib boradi
(masalan, Raqamli ta'limni rivojlantirish markazining "Kompyuter savodxonligi" sertifikatlari:
`api.crm.digital.uz/.../certificates/<JSHSHIR>/...pdf`). Bunday sertifikatlarda:

- rasmda QR kodni yoping (oq to'rtburchak bilan), PDF'ni joylamang;
- tekshirish havolasini (`url`) qo'ymang.

QR kodni tekshirish: `python -c "import cv2; print(cv2.QRCodeDetector().detectAndDecode(cv2.imread('rasm.png'))[0])"`.

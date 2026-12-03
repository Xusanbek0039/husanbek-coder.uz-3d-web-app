"""
O'quvchi natijasi uchun rasm/PDF'ni saytga tayyorlaydi (public/students/).

Ishlatish (loyiha ildizidan):
    python scripts/add-student-media.py diplom.pdf aziz-karimov-olimpiada-2026
    python scripts/add-student-media.py sertifikat.jpg aziz-karimov-olimpiada-2026
    python scripts/add-student-media.py aziz.jpg aziz-karimov-olimpiada-2026 --photo

Natija:
    <slug>.webp (1600px) + <slug>-thumb.webp (720px); PDF bo'lsa <slug>.pdf nusxasi
    --photo bilan: <slug>-photo.webp (400x400, markazdan kvadrat kesilgan)
Oxirida src/data/student-results.ts ga yoziladigan qatorlarni chiqaradi.

Talab: pip install pillow pymupdf   (pymupdf faqat PDF uchun)
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "students"
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def load(path: Path) -> Image.Image:
    if path.suffix.lower() == ".pdf":
        import pymupdf  # noqa: PLC0415

        page = pymupdf.open(path)[0]
        zoom = 1800 / page.rect.width
        pm = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        return Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    with Image.open(path) as im:
        return ImageOps.exif_transpose(im).convert("RGB")


def trim_bottom(img: Image.Image) -> Image.Image:
    """Pastdagi katta bo'sh oq joyni kesadi (ba'zi PDF sahifalar kontentdan baland)."""
    bg = Image.new("RGB", img.size, (255, 255, 255))
    bbox = ImageChops.difference(img, bg).point(lambda v: 255 if v > 12 else 0).getbbox()
    if bbox and img.height - bbox[3] > img.height * 0.08:
        return img.crop((0, 0, img.width, min(img.height, bbox[3] + int(img.height * 0.04))))
    return img


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", type=Path, help="PDF, JPG, PNG yoki WEBP fayl")
    ap.add_argument("slug", help="lotin kichik harf va chiziqcha: aziz-karimov-olimpiada-2026")
    ap.add_argument("--photo", action="store_true", help="o'quvchi surati (kvadrat avatar)")
    args = ap.parse_args()

    if not args.file.is_file():
        print(f"Fayl topilmadi: {args.file}", file=sys.stderr)
        return 1
    if not SLUG.match(args.slug):
        print("slug faqat a-z, 0-9 va '-' dan iborat bo'lsin (masalan: aziz-karimov-2026)", file=sys.stderr)
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    img = load(args.file)

    if args.photo:
        avatar = ImageOps.fit(img, (400, 400), Image.LANCZOS, centering=(0.5, 0.35))
        dest = OUT / f"{args.slug}-photo.webp"
        avatar.save(dest, "WEBP", quality=82, method=6)
        print(f"OK {dest.relative_to(ROOT)}")
        print('\nstudent-results.ts:  student: { name: "...", photo: true },')
        return 0

    img = trim_bottom(img)
    img.thumbnail((1600, 1600))
    img.save(OUT / f"{args.slug}.webp", "WEBP", quality=82, method=6)
    thumb = img.copy()
    thumb.thumbnail((720, 720))
    thumb.save(OUT / f"{args.slug}-thumb.webp", "WEBP", quality=78, method=6)
    print(f"OK public/students/{args.slug}.webp  ({img.width}x{img.height})")
    print(f"OK public/students/{args.slug}-thumb.webp")

    lines = [f"image: {{ width: {img.width}, height: {img.height} }},"]
    if args.file.suffix.lower() == ".pdf":
        shutil.copyfile(args.file, OUT / f"{args.slug}.pdf")
        print(f"OK public/students/{args.slug}.pdf")
        lines.append("pdf: true,")

    print("\nstudent-results.ts ga qo'shing:")
    print(f'  slug: "{args.slug}",')
    for line in lines:
        print(f"  {line}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

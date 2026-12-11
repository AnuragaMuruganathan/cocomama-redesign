"""Resize and compress the original Cocomama assets into public/img as WebP.

Originals live in assets-original/ (kept out of git). Each image gets a
small (sm) and a large (lg) variant so the site can serve srcset widths
without the Vercel image-optimisation service.
"""
import json
import os
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets-original")
OUT = os.path.join(ROOT, "public", "img")

# name: (source file, small width, large width, quality)
IMAGES = {
    "hero-banner": ("d629f21b-724f-463b-a21c-e69d07d4a9eb-1-NAHOwI4VjPUzpK05.png", 1000, 1983, 80),
    "paper": ("chatgpt-image-jun-18-2026-12_40_15-pm-lwQ7x1o26LASi3iz.png", 768, 1536, 70),
    "map": ("photo-2026-09-23-07-28-53-ZmFNRa076ABgbSNE.jpg", 800, 1530, 82),
    "transfer": ("generated-fPEKwjOJ0iZCXzzY.png", 640, 1024, 78),
    "pink-beach": ("pink-beach.jpg", 960, 1920, 76),
    "team-palms": ("73a9b301-a709-42b9-8564-48df8820e8e9-ommtWKgkj66OTMkk.JPG", 640, 1080, 80),
    "team-office": ("photo-2026-06-25-08-19-31-EylEs8z3TRFOvQiR.jpg", 640, 960, 80),
    "therapist": ("whatsapp-image-2025-02-15-at-13.35.11-AMqlonnKgNfqZzw6.jpeg", 640, 960, 80),
    "menu-en": ("menu-UiqG0LmhD8JA6nF8.jpg", 640, 1054, 82),
    "menu-cn": ("3b74461a-c67f-4312-a5fc-ef8b83cf7a3d-1-SdfIpJVb7bU2dXQR.PNG", 640, 1024, 82),
    "spa-team": ("whatsapp-image-2025-07-27-at-17.30.56-A85V8Kq1QXc31NKd.jpeg", 960, 1800, 78),
    "massage-legs": ("4-AzGNB5EG44C735ov.png", 500, 500, 82),
    "massage-feet": ("5-YrDJ8e9zk0ibZL2v.png", 500, 500, 82),
    "lip-balm": ("057a8357-1-AgEkmFOdkA5QS7vj.jpg", 600, 1100, 80),
    "sunscreen-face": ("img_20211223_132705_260-d95DejqOVLIqMkGd.jpg", 640, 1067, 80),
    "sunscreen-smile": ("img_20220114_123150_713-A852aQa5LZuoGer2.jpg", 640, 864, 80),
    "parfum-balm": ("img_2163-f5udQs6elwENOjBd.jpeg", 600, 1100, 80),
    "sunscreen-hands": ("img_2945-Aq2elglMrZc145vK.jpg", 640, 1200, 80),
    "moisturizer": ("img_4035-cGWrQcOl4HO0y9R4.PNG", 800, 1600, 80),
    "yoga-beach": ("img_5831-1-Yg2qKrlXWbir1rN7.jpg", 640, 1200, 80),
    "coconut-oil": ("img_5864-m7V5X1p0qPFqkG9v.jpg", 640, 1200, 80),
    "sunscreen-beach": ("img_5903-YanqKkBv8Di4y2kw.jpg", 640, 1200, 80),
    "parfum": ("photo-2026-04-01-12-25-54-kk8fOVIBX9PXzd7p.jpg", 600, 1066, 80),
    "yoga-morning": ("photo-2026-07-21-10-07-47-0duoxjTk37IWQNZ3.jpg", 640, 1024, 82),
    "yin-yoga": ("yogaa-dMstSkSCaAq5PHaP.png", 640, 1024, 82),
    "diver": ("whatsapp-image-2023-08-06-at-10.41.23-mp83kLK06ZuJjMaE.jpeg", 640, 1066, 80),
}

XS = 480  # phone-width variant

PINK_BEACH_URL = "https://images.unsplash.com/photo-1567503670730-0abdbef32cdc?auto=format&fit=crop&w=1920&q=80"


def save(img, path, width, quality):
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(path, "WEBP", quality=quality, method=6)
    return img.size


def main():
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):  # rebuild from originals so no stale variants remain
        os.remove(os.path.join(OUT, old))
    pink = os.path.join(SRC, "pink-beach.jpg")
    if not os.path.exists(pink):
        urllib.request.urlretrieve(PINK_BEACH_URL, pink)

    manifest = {}
    for name, (src, sm, lg, q) in IMAGES.items():
        img = Image.open(os.path.join(SRC, src))
        img = img.convert("RGB")
        w, h = save(img, os.path.join(OUT, f"{name}-lg.webp"), lg, q)
        entry = {"w": w, "h": h, "lg": f"/img/{name}-lg.webp", "set": []}
        # Smaller widths for phones and half-width slots; skip any that are not clearly smaller.
        for tag, width in (("xs", XS), ("sm", sm)):
            if width < w * 0.85 and all(width > v[1] * 1.15 for v in entry["set"]):
                vw, _ = save(img, os.path.join(OUT, f"{name}-{tag}.webp"), width, q)
                entry["set"].append([f"/img/{name}-{tag}.webp", vw])
        entry["set"].append([entry["lg"], w])
        entry["set"].sort(key=lambda v: v[1])
        manifest[name] = entry

    # Logo: keep transparency, trimmed, 2x of its display size.
    logo = Image.open(os.path.join(SRC, "logo-1-mv0532LNZ6SEDe9e.png")).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    logo.save(os.path.join(OUT, "logo.webp"), "WEBP", quality=90, method=6)
    logo.save(os.path.join(OUT, "logo.png"), optimize=True)
    manifest["logo"] = {"w": logo.width, "h": logo.height, "lg": "/img/logo.webp", "set": [["/img/logo.webp", logo.width]]}

    # Still of the 3D coconut (rendered from components/coconut/scene.ts), shown until WebGL is ready.
    poster = Image.open(os.path.join(SRC, "coconut-poster.png")).convert("RGBA")
    poster = poster.resize((480, round(480 * poster.height / poster.width)), Image.LANCZOS)
    poster.save(os.path.join(OUT, "coconut-poster.webp"), "WEBP", quality=55, method=6, alpha_quality=60)

    with open(os.path.join(ROOT, "lib", "images.json"), "w") as f:
        json.dump(manifest, f, indent=1)
    total = sum(os.path.getsize(os.path.join(OUT, x)) for x in os.listdir(OUT))
    print(f"{len(os.listdir(OUT))} files, {total / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    main()

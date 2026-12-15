"""Dessine l'icône de l'appli et les images des notifications.

Usage : python3 outils/generer-images.py
Écrit dans calendrier-avent/img/.
"""
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "calendrier-avent", "img")
os.makedirs(SORTIE, exist_ok=True)

NUIT1, NUIT2 = (74, 34, 22), (28, 13, 9)
ROUGE, ROUGE_FONCE = (181, 69, 47), (140, 47, 37)
OR = (232, 184, 107)
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def degrade(w, h, a, b):
    img = Image.new("RGB", (w, h), a)
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(h - 1, 1)
        d.line([(0, y), (w, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    return img


def neige(img, n, rmax, graine):
    rnd = random.Random(graine)
    d = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    for _ in range(n):
        x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(1, rmax)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randint(90, 220)))


def cadeau(d, cx, cy, s, corps=ROUGE, ombre=ROUGE_FONCE, ruban=OR):
    """Paquet cadeau centré en (cx, cy), de largeur s."""
    w, h = s, s * 0.78
    x0, y0 = cx - w / 2, cy - h / 2 + s * 0.12
    couv = s * 0.2
    d.rounded_rectangle([x0, y0 + couv * 0.6, x0 + w, y0 + h], radius=s * 0.06, fill=ombre)
    d.rounded_rectangle([x0 - s * 0.05, y0, x0 + w + s * 0.05, y0 + couv], radius=s * 0.05, fill=corps)
    d.rectangle([cx - s * 0.08, y0, cx + s * 0.08, y0 + h], fill=ruban)
    # noeud
    for sens in (-1, 1):
        d.ellipse([cx + sens * s * 0.22 - s * 0.16, y0 - s * 0.24, cx + sens * s * 0.22 + s * 0.16, y0 + s * 0.02],
                  outline=ruban, width=max(2, int(s * 0.07)))
    d.ellipse([cx - s * 0.08, y0 - s * 0.1, cx + s * 0.08, y0 + s * 0.06], fill=ruban)


def icone(taille, marge=0.0):
    img = degrade(taille, taille, NUIT1, NUIT2)
    neige(img, int(taille / 6), taille / 90, 1)
    d = ImageDraw.Draw(img)
    cadeau(d, taille / 2, taille / 2 + taille * 0.03, taille * (0.52 - marge))
    return img


for t in (192, 512):
    icone(t).save(os.path.join(SORTIE, f"icone-{t}.png"))
# version « maskable » (Android découpe les bords en rond)
icone(512, marge=0.12).save(os.path.join(SORTIE, "icone-maskable-512.png"))
# apple-touch-icon
icone(180).save(os.path.join(SORTIE, "apple-touch-icon.png"))

# petite icône de la barre d'état Android : silhouette blanche sur fond transparent
b = Image.new("RGBA", (96, 96), (0, 0, 0, 0))
cadeau(ImageDraw.Draw(b), 48, 50, 60, corps="white", ombre="white", ruban="white")
b.save(os.path.join(SORTIE, "badge-96.png"))

# grandes images des notifications, une par jour
f_jour = ImageFont.truetype(SERIF, 150)
f_titre = ImageFont.truetype(SERIF, 34)
f_petit = ImageFont.truetype(SANS, 26)
for n in range(1, 32):
    W, H = 720, 360
    img = degrade(W, H, (107, 49, 33), NUIT2)
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse([W * 0.55, -60, W * 1.05, H * 0.9], fill=(232, 184, 107, 60))
    img.paste(halo.filter(ImageFilter.GaussianBlur(50)), (0, 0), halo.filter(ImageFilter.GaussianBlur(50)))
    neige(img, 140, 3.2, n)
    d = ImageDraw.Draw(img)
    cadeau(d, 590, 190, 170)
    d.text((60, 40), "JOUR", font=f_petit, fill=(243, 230, 211))
    d.text((52, 60), str(n), font=f_jour, fill=OR)
    d.text((60, 250), "Ton cadeau t'attend", font=f_titre, fill=(243, 230, 211))
    d.text((62, 305), "Viens découvrir ton cadeau", font=f_petit, fill=(243, 230, 211))
    img.save(os.path.join(SORTIE, f"jour-{n}.png"), optimize=True)

print("Images écrites dans", os.path.normpath(SORTIE))

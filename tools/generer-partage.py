#!/usr/bin/env python3
"""
Visuels d'aperçu de partage (og:image) : 1200 × 630, le format attendu par
WhatsApp, LinkedIn, Facebook et X. Les photos du site sont souvent en
portrait : partagées telles quelles, elles seraient rognées au hasard.

    python3 tools/generer-partage.py

Chaque visuel = une photo du site recadrée en paysage, un dégradé sombre en
bas et le logo Grey Concrete. Sortie : assets/images/partage/<nom>.jpg.
Pour en ajouter un : une ligne dans VISUELS (nom, photo source, point
d'intérêt vertical 0 = haut … 1 = bas, passage en noir et blanc), relancer le script, puis pointer
<meta property="og:image"> de la page vers le fichier produit.
Dépendance : Pillow.
"""

from pathlib import Path

from PIL import Image, ImageDraw

RACINE = Path(__file__).resolve().parent.parent
IMAGES = RACINE / 'assets' / 'images'
SORTIE = IMAGES / 'partage'
LOGO = IMAGES / 'identite' / 'logo-grey.png'

LARGEUR, HAUTEUR = 1200, 630
MARGE = 64
LOGO_LARGEUR = 380

VISUELS = [
    # nom,       photo source,                          point d'intérêt vertical, noir et blanc
    ('accueil',  'hero/hero-centre.jpg',                0.50, False),
    ('cabinet',  'projets/tour-corniche-2.jpg',         0.40, False),
    ('services', 'hero/hero-fond.jpg',                  0.55, False),
    ('projets',  'projets/residence-almadies-1.jpg',    0.45, False),
    ('contact',  'projets/residence-almadies-3.jpg',    0.40, True),   # comme l'ouverture de la page Contact
]


def recadrer(image, foyer):
    """Remplit 1200 × 630 (comme object-fit: cover), centré horizontalement,
    calé verticalement sur le point d'intérêt."""
    echelle = max(LARGEUR / image.width, HAUTEUR / image.height)
    l, h = round(image.width * echelle), round(image.height * echelle)
    image = image.resize((l, h), Image.LANCZOS)
    x = (l - LARGEUR) // 2
    y = min(max(round(h * foyer - HAUTEUR / 2), 0), h - HAUTEUR)
    return image.crop((x, y, x + LARGEUR, y + HAUTEUR))


def assombrir_bas(image):
    """Dégradé du transparent au noir profond sur la moitié basse :
    le logo reste lisible quelle que soit la photo."""
    voile = Image.new('L', (1, HAUTEUR))
    debut = HAUTEUR * 0.45
    for y in range(HAUTEUR):
        t = max(0.0, (y - debut) / (HAUTEUR - debut))
        voile.putpixel((0, y), round(215 * t ** 1.4))
    voile = voile.resize((LARGEUR, HAUTEUR))
    noir = Image.new('RGB', (LARGEUR, HAUTEUR), (13, 13, 13))
    return Image.composite(noir, image, voile)


def poser_logo(image):
    logo = Image.open(LOGO).convert('RGBA')
    # Le PNG a de larges marges transparentes : on les retire avant de mesurer
    logo = logo.crop(logo.getbbox())
    h = round(logo.height * LOGO_LARGEUR / logo.width)
    logo = logo.resize((LOGO_LARGEUR, h), Image.LANCZOS)
    y = HAUTEUR - MARGE - h
    image.paste(logo, (MARGE, y), logo)
    # Filet fin au-dessus du logo, rappel des filets du site
    trait = ImageDraw.Draw(image)
    trait.line((MARGE, y - 28, MARGE + 56, y - 28), fill=(200, 200, 200), width=2)
    return image


def main():
    SORTIE.mkdir(exist_ok=True)
    for nom, source, foyer, nb in VISUELS:
        photo = Image.open(IMAGES / source).convert('RGB')
        if nb:
            photo = photo.convert('L').convert('RGB')
        visuel = poser_logo(assombrir_bas(recadrer(photo, foyer)))
        cible = SORTIE / f'{nom}.jpg'
        visuel.save(cible, 'JPEG', quality=84, optimize=True, progressive=True)
        print(f'  ✓ {cible.relative_to(RACINE)} ({cible.stat().st_size // 1024} Ko)')


if __name__ == '__main__':
    main()

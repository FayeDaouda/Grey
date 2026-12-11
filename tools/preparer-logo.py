#!/usr/bin/env python3
"""
Prépare le logo officiel d'un partenaire pour le bandeau « Ils nous font
confiance » (page Le Cabinet).

    python3 tools/preparer-logo.py chemin/vers/logo.jpg sahel-ciments

Accepte PNG, JPG, WEBP (même un logo sur fond blanc reçu par WhatsApp) et SVG.
Pour une image :
  - le fond est détecté sur les bords et rendu transparent ;
  - le logo devient blanc uniforme (charte monochrome du site), contours
    adoucis conservés ;
  - les marges vides sont retirées, la hauteur ramenée à 160 px (net sur
    écran haute densité, affiché à ~36 px) ;
  - écrit assets/images/partenaires/<slug>.png.
Un SVG est copié tel quel (le CSS le passe en blanc) : vérifiez qu'il n'a pas
de rectangle de fond.

Le script affiche ensuite la ligne HTML à mettre dans pages/le-cabinet.html.

Dépendances : pip install pillow numpy
"""

import shutil
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DOSSIER = RACINE / 'assets' / 'images' / 'partenaires'
HAUTEUR = 160


def preparer_image(source, cible):
    import numpy as np
    from PIL import Image

    img = Image.open(source).convert('RGBA')
    px = np.asarray(img).astype(np.float32)
    rgb, alpha = px[..., :3], px[..., 3] / 255

    if alpha.min() > 0.98:
        # Pas de transparence : le fond est la couleur dominante des bords
        bords = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        fond = np.median(bords, axis=0)
        ecart = np.sqrt(((rgb - fond) ** 2).sum(axis=-1))
        alpha = np.clip((ecart - 18) / 70, 0, 1)  # anticrénelage conservé

    ys, xs = np.where(alpha > 0.05)
    if not len(ys):
        raise SystemExit('Logo introuvable dans l\'image (fond uniforme ?)')
    marge = 2
    y0, y1 = max(ys.min() - marge, 0), min(ys.max() + marge + 1, alpha.shape[0])
    x0, x1 = max(xs.min() - marge, 0), min(xs.max() + marge + 1, alpha.shape[1])
    alpha = alpha[y0:y1, x0:x1]

    blanc = np.full((*alpha.shape, 4), 255, np.uint8)
    blanc[..., 3] = (alpha * 255).round().astype(np.uint8)
    logo = Image.fromarray(blanc, 'RGBA')
    if logo.height > HAUTEUR:
        largeur = round(logo.width * HAUTEUR / logo.height)
        logo = logo.resize((largeur, HAUTEUR), Image.LANCZOS)
    logo.save(cible, optimize=True)
    return logo.size


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    source, slug = Path(sys.argv[1]), sys.argv[2]
    if not source.exists():
        raise SystemExit(f'Fichier introuvable : {source}')
    DOSSIER.mkdir(parents=True, exist_ok=True)

    if source.suffix.lower() == '.svg':
        cible = DOSSIER / f'{slug}.svg'
        shutil.copy2(source, cible)
        taille = 'vectoriel'
    else:
        cible = DOSSIER / f'{slug}.png'
        l, h = preparer_image(source, cible)
        taille = f'{l}×{h} px, {cible.stat().st_size / 1024:.0f} Ko'

    rel = cible.relative_to(RACINE)
    print(f'✓ {rel} ({taille})')
    print('\nDans pages/le-cabinet.html, remplacer le nom du partenaire, dans les deux jeux :')
    print(f'  <img class="partner__logo" src="../{rel.as_posix()}" alt="NOM DU PARTENAIRE">')
    print('  (second jeu, décoratif : alt="")')


if __name__ == '__main__':
    main()

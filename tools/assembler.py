#!/usr/bin/env python3
"""
Recopie les blocs communs (nav, footer, ressources du <head>) dans chaque page.

    python3 tools/assembler.py              # met les pages à jour
    python3 tools/assembler.py --verifier   # signale les pages en retard, sans rien écrire

Les modèles vivent dans partials/. Dans une page, un bloc partagé est encadré
par deux marqueurs, que l'assembleur réécrit à chaque passage :

    <!-- @inclure:footer compact -->
      … contenu généré, ne pas modifier ici …
    <!-- @/inclure -->

Le premier mot après « @inclure: » est le nom du modèle (partials/<nom>.html,
ou partials/en/<nom>.html pour une page anglaise), les suivants sont des
options ; « fr » ou « en » s'y ajoute d'office. Dans un modèle :

    {{R}}                     chemin vers la racine du site ('' ou '../') : assets/
    {{A}}                     chemin vers l'accueil de la langue de la page
    {{P}}                     chemin vers pages/ de la langue ('pages/' ou '')
    {{FR}} {{EN}}             la même page en français / en anglais
    {{si:option|texte}}       texte inséré si l'option est présente
    {{sauf:option|texte}}     texte inséré si l'option est absente
    <!-- @si:option --> … <!-- @/si -->       bloc sur plusieurs lignes
    <!-- @sauf:option --> … <!-- @/sauf -->

Le commentaire d'en-tête d'un modèle (documentation) n'est pas recopié.
Pour la nav, le lien de la rubrique courante reçoit is-active et
aria-current="page" (rubrique = <body data-nav-section="…">, sinon le nom du
fichier) : correct même sans JavaScript.

Projets : les pages pages/projets/<slug>.html et les cartes projet
(marqueurs <!-- @projets:… -->) sont générées depuis donnees/projets.json
(voir tools/projets.py) ; une page de projet retiré des données est supprimée.

Deux langues : le français à la racine (index.html, pages/), l'anglais sous
en/ (en/index.html, en/pages/), avec les mêmes noms de fichiers.

Nouvelle page : partir d'une page existante, garder ses marqueurs, puis
lancer l'assembleur. Les commentaires (marqueurs compris) sont retirés des
pages publiées par tools/construire.py, qui refuse de publier si une page
n'est pas à jour.
"""

import argparse
import difflib
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

import projets as gen_projets

RACINE = Path(__file__).resolve().parent.parent
PARTIELS = RACINE / 'partials'

BLOC = re.compile(
    r'(?P<indent>[ \t]*)<!-- @inclure:(?P<nom>[\w-]+)(?P<opts>(?: [\w-]+)*) -->\n'
    r'.*?'
    r'(?P=indent)<!-- @/inclure -->\n',
    re.S,
)


LANGUES = ('fr', 'en')   # fr à la racine, en sous en/


def langue(page):
    """'en' pour une page sous en/, sinon 'fr'."""
    return 'en' if page.relative_to(RACINE).parts[0] == 'en' else 'fr'


def racine_langue(page):
    return RACINE / 'en' if langue(page) == 'en' else RACINE


def equivalent(page, cible):
    """Chemin de la même page dans la langue cible (même nom de fichier)."""
    rel = page.relative_to(racine_langue(page))
    return (RACINE / 'en' / rel) if cible == 'en' else (RACINE / rel)


def pages_du_site():
    """Pages écrites à la main, dans les deux langues (les pages projet sont
    générées à part)."""
    pages = []
    for base in (RACINE, RACINE / 'en'):
        if (base / 'index.html').exists():
            pages.append(base / 'index.html')
        pages.extend(sorted((base / 'pages').glob('*.html')))
    return pages


def charger_modele(nom, lang='fr'):
    # Version anglaise d'un modèle : partials/en/<nom>.html ; à défaut (modèle
    # sans texte, comme tete), le modèle commun
    chemin = PARTIELS / 'en' / f'{nom}.html'
    if lang != 'en' or not chemin.exists():
        chemin = PARTIELS / f'{nom}.html'
    if not chemin.exists():
        raise SystemExit(f'Modèle introuvable : {chemin.relative_to(RACINE)}')
    texte = chemin.read_text(encoding='utf-8')
    # Commentaire d'en-tête = documentation du modèle, jamais recopié
    return re.sub(r'\A<!--.*?-->\n', '', texte, count=1, flags=re.S)


def rendre(nom, options, page, section):
    lang = langue(page)
    texte = charger_modele(nom, lang)
    options = set(options) | {lang}   # options automatiques : fr ou en

    def bloc(m):
        present = m.group(2) in options
        garder = present if m.group(1) == 'si' else not present
        return m.group(3) if garder else ''

    texte = re.sub(r'[ \t]*<!-- @(si|sauf):([\w-]+) -->\n(.*?)[ \t]*<!-- @/\1 -->\n', bloc, texte, flags=re.S)
    texte = re.sub(
        r'\{\{(si|sauf):([\w-]+)\|([^{}]*)\}\}',
        lambda m: m.group(3) if (m.group(2) in options) == (m.group(1) == 'si') else '',
        texte,
    )

    profondeur = len(page.relative_to(RACINE).parts) - 1   # 0 : racine, 1 : pages/, 2 : pages/projets/
    dans_langue = len(page.relative_to(racine_langue(page)).parts) - 1
    texte = texte.replace('{{R}}', '../' * profondeur)        # racine du site (assets/)
    texte = texte.replace('{{A}}', '../' * dans_langue)       # accueil de la langue
    texte = texte.replace('{{P}}', 'pages/' if dans_langue == 0 else '../' * (dans_langue - 1))
    for cible in LANGUES:                                     # la même page en fr / en
        chemin = os.path.relpath(equivalent(page, cible), page.parent)
        texte = texte.replace('{{' + cible.upper() + '}}', Path(chemin).as_posix())

    restants = re.findall(r'\{\{[^}]*\}\}', texte)
    if restants:
        raise SystemExit(f'partials/{nom}.html : jeton inconnu {restants[0]}')

    if nom == 'nav':
        def actif(m):
            if m.group(2).split('/')[-1] != section:
                return m.group(0)
            return f'<a href="{m.group(2)}" class="is-active" aria-current="page">'
        debut = texte.index('<div class="nav__links">')
        fin = texte.index('</div>', debut)
        liens = re.sub(r'(<a href="([^"]+)">)', actif, texte[debut:fin])
        texte = texte[:debut] + liens + texte[fin:]
    return texte


def assembler(page, source=None):
    if source is None:
        source = page.read_text(encoding='utf-8')
    corps = re.search(r'<body[^>]*>', source)
    rubrique = re.search(r'data-nav-section="([^"]+)"', corps.group(0)) if corps else None
    section = rubrique.group(1) if rubrique else page.name

    def remplacer(m):
        options = set(m.group('opts').split())
        contenu = rendre(m.group('nom'), options, page, section)
        indent = m.group('indent')
        return (f'{indent}<!-- @inclure:{m.group("nom")}{m.group("opts")} -->\n'
                f'{contenu}'
                f'{indent}<!-- @/inclure -->\n')

    return source, BLOC.sub(remplacer, source), len(BLOC.findall(source))


# --- Parité français / anglais -------------------------------------------------
# Les pages écrites à la main existent en deux exemplaires. Leur charpente doit
# rester la même : balises, classes, id, attributs data-* (noms seulement) et
# champs de formulaire. Les textes, alt, aria-label et chemins changent d'une
# langue à l'autre et ne sont pas comparés.

ATTRS_PARITE = ('id', 'class', 'name', 'type', 'for', 'role', 'property', 'rel', 'hreflang')


class _Charpente(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.elements = []   # (signature, ligne)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        sig = [tag]
        for nom in ATTRS_PARITE:
            if nom in a:
                valeur = ' '.join(sorted((a[nom] or '').split())) if nom == 'class' else a[nom]
                sig.append(f'{nom}="{valeur}"')
        donnees = sorted(n for n in a if n.startswith('data-'))
        if donnees:
            sig.append(' '.join(donnees))
        self.elements.append((' '.join(sig), self.getpos()[0]))

    handle_startendtag = handle_starttag


def charpente(texte):
    p = _Charpente()
    p.feed(texte)
    return p.elements


def ecarts_fr_en(contenus):
    """Compare chaque page française à son équivalent anglais.
    contenus : {page: texte}. Renvoie une liste de messages (vide si tout va bien)."""
    messages = []
    fr = [p for p in contenus if langue(p) == 'fr']
    en = {p for p in contenus if langue(p) == 'en'}
    if not en:
        return messages   # site encore monolingue
    for page in sorted(fr):
        jumelle = equivalent(page, 'en')
        rel_fr, rel_en = page.relative_to(RACINE), jumelle.relative_to(RACINE)
        if jumelle not in contenus:
            messages.append(f'{rel_fr} : pas de version anglaise ({rel_en})')
            continue
        en.discard(jumelle)
        a, b = charpente(contenus[page]), charpente(contenus[jumelle])
        sa, sb = [s for s, _ in a], [s for s, _ in b]
        if sa == sb:
            continue
        ops = [op for op in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_opcodes() if op[0] != 'equal']
        details = []
        for tag, i1, i2, j1, j2 in ops[:3]:
            lf = a[i1][1] if i1 < len(a) else a[-1][1]
            le = b[j1][1] if j1 < len(b) else b[-1][1]
            gauche = ' | '.join(sa[i1:i2][:2]) or '(rien)'
            droite = ' | '.join(sb[j1:j2][:2]) or '(rien)'
            details.append(f'      FR l.{lf} : <{gauche}>\n      EN l.{le} : <{droite}>')
        reste = f'\n      … et {len(ops) - 3} autre(s) écart(s)' if len(ops) > 3 else ''
        messages.append(f'{rel_fr} ≠ {rel_en} :\n' + '\n'.join(details) + reste)
    for jumelle in sorted(en):
        messages.append(f'{jumelle.relative_to(RACINE)} : pas de version française')
    return messages


def main():
    ap = argparse.ArgumentParser(description='Recopie nav, footer et <head> communs ; génère les pages et cartes projet.')
    ap.add_argument('--verifier', action='store_true', help='ne rien écrire, échouer si une page est en retard')
    args = ap.parse_args()

    projets = gen_projets.charger()

    # Contenu attendu de chaque page : cartes projet, puis blocs communs
    attendu = {}
    for page in pages_du_site():
        source = page.read_text(encoding='utf-8')
        avec_cartes = gen_projets.remplir_cartes(source, page, projets)
        _, final, nb = assembler(page, avec_cartes)
        if nb == 0:
            print(f'  ! {page.relative_to(RACINE)} : aucun marqueur @inclure')
        attendu[page] = final
    for page, brut in gen_projets.pages_projets(projets).items():
        attendu[page] = assembler(page, brut)[1]

    en_retard, obsoletes = [], []
    for page, texte in attendu.items():
        actuel = page.read_text(encoding='utf-8') if page.exists() else None
        if actuel == texte:
            continue
        rel = page.relative_to(RACINE)
        en_retard.append(rel)
        if not args.verifier:
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text(texte, encoding='utf-8')
            print(f'  ✓ {rel} {"mise à jour" if actuel is not None else "créée"}')
    for page in sorted(f for d in gen_projets.DOSSIERS.values() for f in d.glob('*.html')):
        if page not in attendu:
            rel = page.relative_to(RACINE)
            obsoletes.append(rel)
            if not args.verifier:
                page.unlink()
                print(f'  ✗ {rel} supprimée (projet retiré de donnees/projets.json)')

    # Parité FR / EN, sur le contenu attendu (avant ou après écriture, même résultat)
    ecarts = ecarts_fr_en(attendu)
    if ecarts:
        print('\nFrançais et anglais ne suivent plus la même structure :')
        for m in ecarts:
            print('  ! ' + m)
        print('Reportez la modification dans l\'autre langue (textes libres, mais mêmes balises, classes et data-*).')

    if args.verifier:
        if en_retard or obsoletes:
            if en_retard:
                print('Pages en retard sur partials/ ou donnees/projets.json : ' + ', '.join(map(str, en_retard)))
            if obsoletes:
                print('Pages de projets retirés : ' + ', '.join(map(str, obsoletes)))
            print('Lancez : python3 tools/assembler.py')
        if en_retard or obsoletes or ecarts:
            sys.exit(1)
        print('Toutes les pages sont à jour, en français et en anglais.')
    elif not (en_retard or obsoletes):
        print('Toutes les pages étaient déjà à jour.')


if __name__ == '__main__':
    main()

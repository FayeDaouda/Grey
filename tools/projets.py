"""
Projets : pages dédiées et cartes, générées depuis donnees/projets.json.
Appelé par tools/assembler.py (ne se lance pas seul).

  - une page par projet : pages/projets/<slug>.html (galerie, descriptif,
    commodités, projet suivant), et sa version anglaise en/pages/projets/<slug>.html
    (textes du champ « en » de chaque projet ; libellés fixes dans TEXTES) ;
  - les cartes projet, réécrites entre deux marqueurs dans les pages :

        <!-- @projets:grille -->                  page Projets (tous, avec filtre)
        <!-- @projets:departement conception -->  page d'un département
        <!-- @projets:accueil -->                 « Nos derniers projets »
        <!-- @projets:hero-index -->              ouverture de la page Projets :
        <!-- @projets:hero-defile -->             index des départements, défilement
        <!-- @projets:filtres -->                 barre de filtres (avec les nombres)
          … contenu généré, ne pas modifier ici …
        <!-- @/projets -->

Le statut (livré, en chantier…) est écrit en dur dans le HTML : étiquette sur
les cartes, ligne « lieu — année », faits de la page projet.
"""

import json
import re
from html import escape as _echapper


def escape(texte):
    """Échappe &, <, > et les guillemets doubles (attributs entre "…") ; les
    apostrophes restent lisibles."""
    return _echapper(texte, quote=False).replace('"', '&quot;')
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DONNEES = RACINE / 'donnees' / 'projets.json'
DOSSIER = RACINE / 'pages' / 'projets'
DOSSIER_EN = RACINE / 'en' / 'pages' / 'projets'
DOSSIERS = {'fr': DOSSIER, 'en': DOSSIER_EN}
IMAGES = RACINE / 'assets' / 'images'


def dimensions(chemin):
    """(largeur, hauteur) d'un JPEG, lues dans son en-tête (sans dépendance)."""
    with open(chemin, 'rb') as f:
        if f.read(2) != b'\xff\xd8':
            raise ValueError(f'{chemin} : pas un JPEG')
        while True:
            octet = f.read(1)
            while octet == b'\xff':
                octet = f.read(1)
            marque = octet[0]
            taille = int.from_bytes(f.read(2), 'big')
            if marque in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                f.read(1)
                h = int.from_bytes(f.read(2), 'big')
                w = int.from_bytes(f.read(2), 'big')
                return w, h
            f.seek(taille - 2, 1)
            f.read(1)  # 0xFF du marqueur suivant


def est_portrait(img):
    w, h = dimensions(IMAGES / img)
    return h > w * 1.05

DEPARTEMENTS = {
    # clé : (libellé complet, libellé court des cartes, numéro, page)
    'developpement': ('Développement immobilier', 'Développement immobilier', 'I', 'developpement.html'),
    'conception': ('Conception architecturale', 'Conception', 'II', 'conception.html'),
    'amenagements': ('Aménagements intérieurs', 'Aménagements', 'III', 'amenagements.html'),
}

DEPARTEMENTS_EN = {
    'developpement': ('Real estate development', 'Real estate development', 'I', 'developpement.html'),
    'conception': ('Architectural design', 'Architecture', 'II', 'conception.html'),
    'amenagements': ('Interior design', 'Interiors', 'III', 'amenagements.html'),
}

# Libellé court des boutons de filtre (page Projets)
FILTRES = {
    'fr': {'developpement': 'Développement', 'conception': 'Conception', 'amenagements': 'Aménagements'},
    'en': {'developpement': 'Development', 'conception': 'Architecture', 'amenagements': 'Interiors'},
}

# libellé de l'étiquette ; libellé de l'année ; suffixe de la ligne « lieu — … »
STATUTS = {
    'livre': ('Livré', 'Livraison', 'Livré en {}'),
    'chantier': ('En chantier', 'Livraison prévue', 'Livraison prévue {}'),
    'etude': ('En étude', 'Année', '{}'),
    'commercialisation': ('En commercialisation', 'Livraison prévue', 'Livraison prévue {}'),
}
STATUTS_EN = {
    'livre': ('Completed', 'Completion', 'Completed in {}'),
    'chantier': ('Under construction', 'Expected completion', 'Expected completion {}'),
    'etude': ('In design', 'Year', '{}'),
    'commercialisation': ('Now selling', 'Expected completion', 'Expected completion {}'),
}

# Textes fixes des cartes et des pages projet
TEXTES = {
    'fr': {
        'visuels': 'Visuels à venir',
        'ambiance': "{t} — image d'ambiance, visuels du projet à venir",
        'ambiance_n': "{t} — image d'ambiance {i} sur {n}",
        'vue_n': '{t} — vue {i} sur {n}',
        'vue': 'Vue {i} sur {n}',
        'voir': 'Voir le projet',
        'projets_sr': ' projets',
        'tous': 'Tous',
        'pause': 'Mettre le défilement en pause',
        'lieu': 'Lieu', 'annee': 'Année', 'departement': 'Département', 'statut': 'Statut',
        'precedente': 'Vue précédente', 'suivante': 'Vue suivante',
        'cta': 'Ce programme vous intéresse ?', 'cta_lien': 'Nous contacter',
        'commodites': 'Commodités', 'le_projet': 'Le projet',
        'skip': 'Aller au contenu', 'ariane': "Fil d'Ariane", 'nos_projets': 'Nos projets',
        'galerie': 'Galerie', 'autres': 'Autres projets', 'precedent': 'Projet précédent',
        'tous_projets': 'Tous les projets', 'suivant': 'Projet suivant',
        'locale': 'fr_FR', 'genere': 'Page générée par tools/assembler.py depuis donnees/projets.json',
    },
    'en': {
        'visuels': 'Visuals coming soon',
        'ambiance': '{t} — mood image, project visuals coming soon',
        'ambiance_n': '{t} — mood image {i} of {n}',
        'vue_n': '{t} — view {i} of {n}',
        'vue': 'View {i} of {n}',
        'voir': 'View project',
        'projets_sr': ' projects',
        'tous': 'All',
        'pause': 'Pause the slideshow',
        'lieu': 'Location', 'annee': 'Year', 'departement': 'Department', 'statut': 'Status',
        'precedente': 'Previous view', 'suivante': 'Next view',
        'cta': 'Interested in this development?', 'cta_lien': 'Contact us',
        'commodites': 'Amenities', 'le_projet': 'The project',
        'skip': 'Skip to content', 'ariane': 'Breadcrumb', 'nos_projets': 'Our projects',
        'galerie': 'Gallery', 'autres': 'Other projects', 'precedent': 'Previous project',
        'tous_projets': 'All projects', 'suivant': 'Next project',
        'locale': 'en_GB', 'genere': 'Page générée par tools/assembler.py depuis donnees/projets.json (champs « en »)',
    },
}


def depts(lang):
    return DEPARTEMENTS_EN if lang == 'en' else DEPARTEMENTS


def statuts(lang):
    return STATUTS_EN if lang == 'en' else STATUTS


def traduit(p, lang):
    """Le projet dans la langue voulue : les champs de p['en'] (titre, lieu,
    alt, description, commodites) remplacent les champs français."""
    if lang != 'en':
        return p
    en = p.get('en') or {}
    q = {**p, **{k: v for k, v in en.items() if k != 'commodites'}}
    if en.get('commodites'):
        q['commodites'] = [[ic, libelle] for (ic, _), libelle in zip(p.get('commodites', []), en['commodites'])]
    return q


def langue_de(page):
    """'en' pour une page sous en/, sinon 'fr'."""
    return 'en' if page.relative_to(RACINE).parts[0] == 'en' else 'fr'


def vers_racine(page):
    """Chemin relatif de la page vers la racine du site (assets/)."""
    return '../' * (len(page.relative_to(RACINE).parts) - 1)

# Pictos des commodités : trait fin 2.2, même vocabulaire que « Nos valeurs »
ICONES = {
    'parking': (
        '<rect x="8" y="8" width="32" height="32" rx="6"/><path d="M20 33V15h6.5a5.5 5.5 0 0 1 0 11H20"/>'
    ),
    'securite': (
        '<path d="M24 6l14 5v10c0 9-6 15.5-14 19.5C16 36.5 10 30 10 21V11z"/><path d="M17.5 24l5 5 8.5-10"/>'
    ),
    'ascenseur': (
        '<rect x="10" y="6" width="28" height="36" rx="3"/><path d="M24 6v36"/><path d="M17 27v-8m-3.5 3.5L17 19l3.5 3.5"/><path d="M31 21v8m-3.5-3.5L31 29l3.5-3.5"/>'
    ),
    'sport': (
        '<path d="M14 17v14"/><path d="M19 13v22"/><path d="M29 13v22"/><path d="M34 17v14"/><path d="M19 24h10"/><path d="M8 24h6"/><path d="M34 24h6"/>'
    ),
    'eau': (
        '<path d="M24 7c7.5 9.5 12 15.5 12 21.5a12 12 0 1 1-24 0C12 22.5 16.5 16.5 24 7z"/>'
    ),
    'energie': (
        '<path d="M26 6L14 27h8l-4 15 14-23h-8z"/>'
    ),
    'piscine': (
        '<path d="M8 20c3-3 5-3 8 0s5 3 8 0 5-3 8 0 5 3 8 0"/><path d="M8 30c3-3 5-3 8 0s5 3 8 0 5-3 8 0 5 3 8 0"/>'
    ),
    'jardin': (
        '<path d="M38 9C22 11 12 19 12 33c0 2.5.5 4 1.5 5C28 38 37 29 39 9z"/><path d="M13 38c6-10 12-16 20-22"/>'
    ),
    'clim': (
        '<path d="M24 8v32"/><path d="M8 24h32"/><path d="M13 13l22 22"/><path d="M35 13L13 35"/>'
    ),
    'connect': (
        '<path d="M10 20a20 20 0 0 1 28 0"/><path d="M15 26a13 13 0 0 1 18 0"/><path d="M20 32a7.5 7.5 0 0 1 8 0"/><circle cx="24" cy="38" r="1.5" fill="currentColor"/>'
    ),
    'accueil': (
        '<path d="M10 34h28"/><path d="M13 33a11 11 0 0 1 22 0"/><path d="M24 17.5V21"/><path d="M21 17.5h6"/>'
    ),
}

MARQUEUR = re.compile(
    r'(?P<indent>[ \t]*)<!-- @projets:(?P<vue>[\w-]+)(?P<opts>(?: [\w-]+)*) -->\n'
    r'.*?'
    r'(?P=indent)<!-- @/projets -->\n',
    re.S,
)


class ErreurDonnees(SystemExit):
    pass


# --- Données -------------------------------------------------------------------

def charger():
    try:
        doc = json.loads(DONNEES.read_text(encoding='utf-8'))
    except json.JSONDecodeError as e:
        raise ErreurDonnees(f'donnees/projets.json : JSON invalide, ligne {e.lineno} colonne {e.colno} — {e.msg}')
    projets = doc['projets']
    erreurs, vus = [], set()
    for p in projets:
        nom = p.get('slug', '?')
        for champ in ('slug', 'titre', 'departement', 'lieu', 'annee', 'alt', 'description', 'images'):
            if not p.get(champ):
                erreurs.append(f'{nom} : champ « {champ} » manquant')
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', nom):
            erreurs.append(f'{nom} : slug invalide (minuscules, chiffres et tirets)')
        if nom in vus:
            erreurs.append(f'{nom} : slug en double')
        vus.add(nom)
        if p.get('departement') not in DEPARTEMENTS:
            erreurs.append(f'{nom} : département « {p.get("departement")} » inconnu ({", ".join(DEPARTEMENTS)})')
        if not isinstance(p.get('visuels_a_venir', False), bool):
            erreurs.append(f'{nom} : « visuels_a_venir » attend true ou false')
        if p.get('statut') is not None and p['statut'] not in STATUTS:
            erreurs.append(f'{nom} : statut « {p["statut"]} » inconnu ({", ".join(STATUTS)} ou null)')
        chemins = [*p.get('images', []), p.get('filaire'), *(p.get('accueil') or {}).values()]
        for c in filter(None, chemins):
            if not (IMAGES / c).is_file():
                erreurs.append(f'{nom} : image introuvable assets/images/{c}')
        for icone, _ in p.get('commodites', []):
            if icone not in ICONES:
                erreurs.append(f'{nom} : icône « {icone} » inconnue ({", ".join(ICONES)})')
        en = p.get('en')
        if en is not None:
            for champ in ('lieu', 'alt', 'description'):
                if not en.get(champ):
                    erreurs.append(f'{nom} : champ « en.{champ} » manquant')
            if en.get('commodites') and len(en['commodites']) != len(p.get('commodites', [])):
                erreurs.append(f'{nom} : « en.commodites » doit avoir autant de libellés que « commodites »')
    if erreurs:
        raise ErreurDonnees('donnees/projets.json :\n  – ' + '\n  – '.join(erreurs))
    return projets


def statut_de(p, lang='fr'):
    return statuts(lang).get(p.get('statut'))


def ligne_lieu(p, lang='fr'):
    s = statut_de(p, lang)
    return f'{p["lieu"]} — {s[2].format(p["annee"]) if s else p["annee"]}'


def etiquette(p, indent, lang='fr'):
    s = statut_de(p, lang)
    if not s:
        return ''
    cle = p['statut']
    return (f'{indent}<span class="pstatut pstatut--{cle}"><span class="pstatut-dot pstatut-dot--{cle}" '
            f'aria-hidden="true"></span>{s[0]}</span>\n')


def visuels_a_venir(p, indent, lang='fr'):
    """Étiquette des projets dont les images ne sont que des visuels d'ambiance."""
    if not p.get('visuels_a_venir'):
        return ''
    return f'{indent}<span class="pvisuels">{TEXTES[lang]["visuels"]}</span>\n'


def alt_principal(p, lang='fr'):
    if p.get('visuels_a_venir'):
        return TEXTES[lang]['ambiance'].format(t=p['titre'])
    return p['alt']


def resume(p, limite=155):
    texte = p['description'][0]
    if len(texte) <= limite:
        return texte
    coupe = texte[:limite].rsplit(' ', 1)[0].rstrip(',;:')
    return coupe + '…'


def icone(nom):
    return (f'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONES[nom]}</svg>')


# --- Cartes --------------------------------------------------------------------

def larges(n):
    """Cartes pleine largeur d'une grille à 2 colonnes : la première, et la
    dernière si elle resterait seule sur sa ligne (jamais pour 1 ou 2 cartes)."""
    if n <= 2:
        return set()
    return {0, n - 1} if (n - 1) % 2 else {0}


def gabarits(n):
    """Gabarit de chaque carte de la grille éditoriale (12 colonnes) :
    'wide' pleine largeur, puis des paires qui alternent une carte ample
    (7 colonnes) et une étroite (5) : ample | étroite, étroite | ample…
    Même règle dans assets/js/filter.js (relayout) après un filtre."""
    if n == 1:
        return ['wide']
    pleines = larges(n)
    sortie, rang, paire = [], 0, 0
    for i in range(n):
        if i in pleines:
            sortie.append('wide')
            continue
        ample_d_abord = paire % 2 == 0
        sortie.append('ample' if (rang == 0) == ample_d_abord else '')
        rang += 1
        if rang == 2:
            rang, paire = 0, paire + 1
    return sortie


def carte_grille(p, i, gabarit, R, href, niveau, avec_categorie, lang='fr'):
    e = escape
    _, court, _, _ = depts(lang)[p['departement']]
    attrs = f' data-project="{p["slug"]}" data-category="{p["departement"]}"' if avec_categorie else ''
    filaire = (f'            <img class="project-card__wireframe" src="{R}assets/images/{p["filaire"]}" alt="" aria-hidden="true" loading="lazy">\n'
               if p.get('filaire') else '')
    return (
        f'        <a href="{href}" class="project-card{f" project-card--{gabarit}" if gabarit else ""}"{attrs} data-reveal>\n'
        f'          <figure class="project-card__media">\n'
        f'            <img src="{R}assets/images/{p["images"][0]}" alt="{e(alt_principal(p, lang))}" loading="lazy">\n'
        f'{filaire}'
        f'{etiquette(p, "            ", lang)}'
        f'{visuels_a_venir(p, "            ", lang)}'
        f'          </figure>\n'
        f'          <div class="project-card__caption">\n'
        f'            <p class="project-card__meta"><span>{i:02d}</span> {court}</p>\n'
        f'            <{niveau} class="project-card__title">{e(p["titre"])}</{niveau}>\n'
        f'            <p class="project-card__place">{e(ligne_lieu(p, lang))}</p>\n'
        f'          </div>\n'
        f'        </a>\n'
    )


def carte_accueil(p, i, R='', lang='fr'):
    e = escape
    _, court, _, _ = depts(lang)[p['departement']]
    acc = p['accueil']
    image = acc.get('image') or p['images'][0]
    fil = acc.get('filaire') if 'filaire' in acc else p.get('filaire')
    filaire = (f'            <img class="latest-card__wireframe" src="{R}assets/images/{fil}" alt="" aria-hidden="true" loading="lazy">\n'
               if fil else '')
    return (
        f'        <a href="pages/projets/{p["slug"]}.html" class="latest-card">\n'
        f'          <figure class="latest-card__media">\n'
        f'            <img src="{R}assets/images/{image}" alt="{e(alt_principal(p, lang))}" loading="lazy">\n'
        f'{filaire}'
        f'            <span class="latest-card__flash" aria-hidden="true"></span>\n'
        f'{etiquette(p, "            ", lang)}'
        f'{visuels_a_venir(p, "            ", lang)}'
        f'          </figure>\n'
        f'          <p class="latest-card__meta"><span class="latest-card__num">{i:02d}</span> <span class="latest-card__dept">{court}</span></p>\n'
        f'          <p class="latest-card__title">{e(p["titre"])}</p>\n'
        f'          <p class="latest-card__place">{e(ligne_lieu(p, lang))}</p>\n'
        f'          <span class="latest-card__cta">{TEXTES[lang]["voir"]} <span aria-hidden="true">→</span></span>\n'
        f'        </a>\n'
    )


def rendre_cartes(vue, options, projets, page):
    lang = langue_de(page)
    R = vers_racine(page)
    projets = [traduit(p, lang) for p in projets]
    if vue == 'accueil':
        choix = [p for p in projets if p.get('accueil')]
        return ''.join(carte_accueil(p, i, R, lang) for i, p in enumerate(choix, 1))
    if vue == 'grille':
        choix, niveau, avec_categorie = projets, 'h2', True
    elif vue == 'departement':
        dept = options[0] if options else None
        if dept not in DEPARTEMENTS:
            raise ErreurDonnees(f'{page.name} : @projets:departement attend {", ".join(DEPARTEMENTS)}')
        choix, niveau, avec_categorie = [p for p in projets if p['departement'] == dept], 'h3', False
    else:
        raise ErreurDonnees(f'{page.name} : vue @projets:{vue} inconnue (grille, departement, accueil, hero-index, hero-defile, filtres)')
    g = gabarits(len(choix))
    return ''.join(
        carte_grille(p, i + 1, g[i], R, f'projets/{p["slug"]}.html', niveau, avec_categorie, lang)
        for i, p in enumerate(choix))


def hero_index(projets, indent, page):
    """Ouverture de la page Projets : l'index des départements, avec le nombre
    de projets de chacun. Un clic filtre la grille (assets/js/filter.js)."""
    lang = langue_de(page)
    lignes = []
    for i, (cle, (complet, _, _, _)) in enumerate(depts(lang).items(), 1):
        n = sum(p['departement'] == cle for p in projets)
        if not n:
            continue
        lignes.append(
            f'{indent}<li><a href="#contenu" class="pj-hero__index-lien" data-filtre-lien="{cle}">'
            f'<span class="pj-hero__index-num">{i:02d}</span>'
            f'<span class="pj-hero__index-nom">{escape(complet)}</span>'
            f'<span class="pj-hero__index-total">{n:02d}<span class="sr-only">{TEXTES[lang]["projets_sr"]}</span></span>'
            f'<span class="pj-hero__index-fleche" aria-hidden="true">→</span></a></li>\n')
    return ''.join(lignes)


def hero_defile(projets, indent, page):
    """Ouverture de la page Projets : les réalisations qui défilent dans le
    cadre de droite (assets/js/projets-hero.js). Seuls les projets aux
    visuels réels ; la deuxième image, pour ne pas répéter la carte."""
    e = escape
    lang = langue_de(page)
    R = vers_racine(page)
    choix = [traduit(p, lang) for p in projets if not p.get('visuels_a_venir')]
    if not choix:
        return ''
    images = []
    for i, p in enumerate(choix):
        img = p['images'][1] if len(p['images']) > 1 else p['images'][0]
        attrs = ' class="is-active" fetchpriority="high"' if i == 0 else ' aria-hidden="true" loading="lazy"'
        images.append(
            f'{indent}  <img src="{R}assets/images/{img}" alt="{e(p["alt"])}"{attrs} decoding="async"'
            f' data-titre="{e(p["titre"])}" data-lieu="{e(ligne_lieu(p, lang))}" data-lien="projets/{p["slug"]}.html">\n')
    p0 = choix[0]
    return (
        f'{indent}<span class="pj-hero__frame">\n'
        f'{"".join(images)}'
        f'{indent}</span>\n'
        f'{indent}<figcaption class="pj-hero__caption">\n'
        f'{indent}  <span class="pj-hero__compteur" aria-hidden="true"><span data-defile-num>01</span> / {len(choix):02d}</span>\n'
        f'{indent}  <a href="projets/{p0["slug"]}.html" class="pj-hero__projet" data-defile-lien>\n'
        f'{indent}    <span class="pj-hero__projet-titre" data-defile-titre>{e(p0["titre"])}</span>\n'
        f'{indent}    <span class="pj-hero__projet-lieu" data-defile-lieu>{e(ligne_lieu(p0, lang))}</span>\n'
        f'{indent}  </a>\n'
        f'{indent}  <button type="button" class="pj-hero__pause" data-defile-pause aria-label="{TEXTES[lang]["pause"]}" aria-pressed="false">'
        f'<span aria-hidden="true"></span></button>\n'
        f'{indent}  <span class="pj-hero__progress" aria-hidden="true"><span></span></span>\n'
        f'{indent}</figcaption>\n'
    )


def filtres(projets, indent, page):
    """Barre de filtres de la page Projets, avec le nombre de projets de
    chaque département (assets/js/filter.js)."""
    lang = langue_de(page)
    def bouton(cle, libelle, n, actif=False):
        etat = ' class="is-active" aria-pressed="true"' if actif else ' aria-pressed="false"'
        return (f'{indent}<button type="button" data-filter="{cle}"{etat}>{libelle}'
                f'<span class="projects__filtre-n" aria-hidden="true">{n:02d}</span></button>\n')
    sortie = [bouton('all', TEXTES[lang]['tous'], len(projets), True)]
    for cle, libelle in FILTRES[lang].items():
        n = sum(p['departement'] == cle for p in projets)
        if n:
            sortie.append(bouton(cle, libelle, n))
    return ''.join(sortie)


VUES_HERO = {'hero-index': hero_index, 'hero-defile': hero_defile, 'filtres': filtres}


def remplir_cartes(texte, page, projets):
    def remplacer(m):
        options = m.group('opts').split()
        indent = m.group('indent')
        if m.group('vue') in VUES_HERO:
            contenu = VUES_HERO[m.group('vue')](projets, indent, page)
        else:
            contenu = rendre_cartes(m.group('vue'), options, projets, page)
        return (f'{indent}<!-- @projets:{m.group("vue")}{m.group("opts")} -->\n'
                f'{contenu}'
                f'{indent}<!-- @/projets -->\n')
    return MARQUEUR.sub(remplacer, texte)


# --- Page projet ---------------------------------------------------------------

def titre_scinde(titre):
    """« Résidence Almadies » → contour « Résidence », plein « Almadies »."""
    mots = titre.split(' ', 1)
    return (mots[0], mots[1]) if len(mots) == 2 else ('', titre)


def page_projet(p, projets, lang='fr'):
    e = escape
    T = TEXTES[lang]
    R = '../../../' if lang == 'en' else '../../'
    rang = projets.index(p)
    projets = [traduit(q, lang) for q in projets]
    p = projets[rang]
    suivant = projets[(rang + 1) % len(projets)]
    precedent = projets[rang - 1]
    complet, _, num, page_dept = depts(lang)[p['departement']]
    s = statut_de(p, lang)
    titre = e(p['titre'])
    desc = e(resume(p))
    n = len(p['images'])

    faits = [(T['lieu'], e(p['lieu'])), (s[1] if s else T['annee'], p['annee']),
             (T['departement'], f'<a href="../{page_dept}">{complet}</a>')]
    if s:
        faits.append((T['statut'], f'<span class="pstatut-dot pstatut-dot--{p["statut"]}" aria-hidden="true"></span>{s[0]}'))
    faits_html = ''.join(f'          <div><dt>{t}</dt><dd>{v}</dd></div>\n' for t, v in faits)

    def alt(i):
        if p.get('visuels_a_venir'):
            return e(alt_principal(p, lang)) if i == 0 else T['ambiance_n'].format(t=titre, i=i + 1, n=n)
        return e(p['alt']) if i == 0 else T['vue_n'].format(t=titre, i=i + 1, n=n)

    PREMIERE, SUIVANTES = ' fetchpriority="high"', ' loading="lazy"'
    # Vue verticale (tour) : montrée en entier sur un fond sombre, plutôt que
    # rognée dans le cadre paysage ; un reflet flouté de la vue habille le fond
    portraits = [est_portrait(img) for img in p['images']]

    def diapo(i, img):
        classe = 'pgal__slide' + (' is-active' if i == 0 else '') + (' pgal__slide--portrait' if portraits[i] else '')
        chargement = PREMIERE if i == 0 else SUIVANTES
        fond = (f'<img class="pgal__fond" src="{R}assets/images/{img}" alt="" aria-hidden="true" loading="lazy">'
                if portraits[i] else '')
        return (f'            <li class="{classe}">{fond}'
                f'<img src="{R}assets/images/{img}" alt="{alt(i)}"{chargement}></li>\n')

    diapos = ''.join(diapo(i, img) for i, img in enumerate(p['images']))
    classe_galerie = 'pgal pgal--portrait' if sum(portraits) * 2 > len(portraits) else 'pgal'
    if n > 1:
        ACTUELLE = ' aria-current="true"'
        vignettes = ''.join(
            f'            <li><button type="button" class="pgal__thumb" data-gallery-go="{i}" aria-label="{T['vue'].format(i=i + 1, n=n)}"'
            f'{ACTUELLE if i == 0 else ""}><img src="{R}assets/images/{img}" alt="" loading="lazy"></button></li>\n'
            for i, img in enumerate(p['images']))
        commandes = (
            f'        <div class="pgal__bar">\n'
            f'          <ol class="pgal__thumbs">\n{vignettes}          </ol>\n'
            f'          <div class="pgal__nav">\n'
            f'            <button type="button" class="pgal__btn" data-gallery-prev aria-label="{T['precedente']}">←</button>\n'
            f'            <span class="pgal__counter" aria-live="polite"><span data-gallery-index>01</span> / {n:02d}</span>\n'
            f'            <button type="button" class="pgal__btn" data-gallery-next aria-label="{T['suivante']}">→</button>\n'
            f'          </div>\n'
            f'        </div>\n')
    else:
        commandes = ''

    paragraphes = ''.join(f'          <p>{e(t)}</p>\n' for t in p['description'])
    cta = ''
    if p.get('statut') == 'commercialisation':
        cta = (f'          <a class="pcta" href="../contact.html">{T["cta"]}'
               f'<span>{T["cta_lien"]} <span aria-hidden="true">→</span></span></a>\n')

    commodites = ''
    if p.get('commodites'):
        items = ''.join(f'          <li>{icone(i)}<span>{e(l)}</span></li>\n' for i, l in p['commodites'])
        commodites = (
            f'\n  <section class="pamen" aria-labelledby="pamen-titre">\n'
            f'    <div class="container pproj__grid">\n'
            f'      <h2 class="pproj__label" id="pamen-titre" data-reveal>{T['commodites']}</h2>\n'
            f'      <ul class="pamen__grid" data-reveal-group>\n{items.replace("<li>", "<li data-reveal>")}      </ul>\n'
            f'    </div>\n'
            f'  </section>\n')

    contour, plein = titre_scinde(suivant['titre'])
    ordre = f'{projets.index(suivant) + 1:02d} / {len(projets):02d}'

    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#0D0D0D">

  <!-- {T['genere']} :
       modifier les données, pas ce fichier. -->

  <!-- JS disponible : active les animations d'apparition. Filet de sécurité :
       si les modules ne démarrent pas en 6 s (window.gcPret, posé par main.js),
       .js est retiré et tout le contenu s'affiche sans animation. -->
  <script>(function(h){{h.classList.add('js');setTimeout(function(){{if(!window.gcPret)h.classList.remove('js')}},6000)}})(document.documentElement)</script>

  <!-- @inclure:tete -->
  <!-- @/inclure -->

  <title>{titre} — Grey Concrete</title>
  <meta name="description" content="{desc}">

  <meta property="og:type" content="article">
  <meta property="og:locale" content="{T['locale']}">
  <meta property="og:site_name" content="Grey Concrete">
  <meta property="og:title" content="{titre} — {e(p['lieu'])}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="{R}assets/images/{p['images'][0]}">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="stylesheet" href="{R}assets/css/main.css">
</head>
<body class="page-flow" data-nav-section="projets.html">
  <a class="skip-link" href="#contenu">{T['skip']}</a>

  <!-- @inclure:nav -->
  <!-- @/inclure -->

  <main id="contenu" tabindex="-1" class="pproj">
  <header class="pproj__hero">
    <div class="container">
      <nav class="pproj__crumbs" aria-label="{T['ariane']}" data-reveal>
        <a href="../projets.html">{T['nos_projets']}</a>
        <span aria-hidden="true">/</span>
        <a href="../{page_dept}">{complet}</a>
      </nav>

      <h1 class="pproj__title" data-reveal>{titre}</h1>

      <dl class="pproj__facts" data-reveal>
{faits_html}      </dl>
    </div>
  </header>

  <section class="{classe_galerie}" aria-label="{T['galerie']} — {titre}" data-gallery>
    <div class="container">
      <div class="pgal__frame" data-reveal>
{visuels_a_venir(p, '        ', lang)}        <ul class="pgal__slides">
{diapos}        </ul>
      </div>
{commandes}    </div>
  </section>

  <section class="pproj__body">
    <div class="container pproj__grid">
      <h2 class="pproj__label" data-reveal>{T['le_projet']}</h2>
      <div class="pproj__text" data-reveal>
{paragraphes}{cta}      </div>
    </div>
  </section>
{commodites}
  <nav class="pproj__pager" aria-label="{T['autres']}">
    <div class="container pproj__pager-row">
      <a href="{precedent['slug']}.html" class="pproj__pager-link"><span aria-hidden="true">←</span> <span class="pproj__pager-label">{T['precedent']}</span> {e(precedent['titre'])}</a>
      <a href="../projets.html" class="pproj__pager-link">{T['tous_projets']} <span aria-hidden="true">→</span></a>
    </div>
  </nav>

  <section class="dnext">
    <div class="container">
      <a href="{suivant['slug']}.html" class="dnext__link" data-reveal>
        <span>
          <span class="dnext__label">{T['suivant']} — {ordre}</span>
          <span class="dnext__title">
            <span class="dnext__outline">{e(contour)}</span>
            <span>{e(plein)}</span>
          </span>
        </span>
        <span class="dnext__arrow" aria-hidden="true">→</span>
      </a>
    </div>
  </section>
  </main>

  <!-- @inclure:footer -->
  <!-- @/inclure -->

  <script type="module" src="{R}assets/js/main.js"></script>
</body>
</html>
'''


def pages_projets(projets):
    """{chemin: html non assemblé} pour chaque projet, dans chaque langue
    (l'anglais seulement pour les projets qui ont leurs champs « en »)."""
    pages = {DOSSIER / f'{p["slug"]}.html': page_projet(p, projets, 'fr') for p in projets}
    if (RACINE / 'en' / 'pages').is_dir():
        pages.update({DOSSIER_EN / f'{p["slug"]}.html': page_projet(p, projets, 'en') for p in projets})
    return pages

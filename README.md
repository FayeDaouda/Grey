# GREYCONCRETE — Refonte Site Web 2026

> Concevoir l'espace, concrétiser la valeur.
> Cabinet de développement immobilier, d'architecture et d'aménagement intérieur — Dakar, Sénégal.

---

## Architecture des pages

```
greyconcrete/
│
├── index.html                    # Accueil
│
├── pages/
│   ├── le-cabinet.html           # Présentation du cabinet (vision, 3 piliers)
│   ├── services.html             # Vue d'ensemble des 3 départements
│   ├── developpement.html        # Département I — Développement
│   ├── conception.html           # Département II — Conception
│   ├── amenagements.html         # Département III — Aménagements
│   ├── methode.html              # Méthode de travail + Pourquoi nous
│   ├── projets.html              # Portfolio / Réalisations
│   └── contact.html              # Contact + formulaire de cadrage
│
├── assets/
│   ├── css/
│   │   ├── variables.css         # Tokens de design (couleurs, typo, espacements)
│   │   ├── typography.css        # Styles typographiques globaux
│   │   ├── components.css        # Composants réutilisables (nav, boutons, cards...)
│   │   ├── animations.css        # Animations & transitions
│   │   ├── responsive.css        # Media queries mobile/tablette
│   │   └── main.css              # Import de tous les fichiers CSS
│   │
│   ├── js/
│   │   ├── nav.js                # Navigation (scroll, menu mobile)
│   │   ├── animations.js         # Reveal au scroll, micro-interactions
│   │   └── main.js               # Init globale
│   │
│   ├── fonts/                    # Polices locales (si hébergées)
│   │
│   └── images/                   # → voir "Organisation des images" ci-dessous
│       ├── identite/             # Logos Grey Concrete
│       ├── hero/                 # Visuels du hero de l'accueil
│       ├── projets/              # Photos de projets (optimisées pour le web)
│       ├── equipe/               # Photos de l'équipe (à venir)
│       ├── partenaires/          # Logos des partenaires (bandeau défilant)
│       ├── services/             # Pictos des 3 départements
│       └── valeurs/              # Pictos Ambition / Vision / Mission
│
└── sources/                      # Fichiers bruts NON déployés sur le site
    ├── projet-grey-2026/         # Originaux lourds des rendus projets
    └── non-utilises/             # Assets écartés, gardés en réserve

---

## Organisation des images

Convention : dossiers et fichiers en français, kebab-case, sans espaces ni majuscules.

**Ajouter / remplacer une image :**
- Logo partenaire → déposer le SVG/PNG (blanc de préférence) dans `assets/images/partenaires/`
  puis ajouter la ligne `<img>` dans les DEUX jeux du bandeau (pages/le-cabinet.html).
- Photo de projet → optimiser d'abord (JPEG ≤ 1600px, qualité 80, viser < 350 Ko) vers `assets/images/projets/`
  au format `slug-du-projet-N.jpg`, puis l'ajouter à la liste `images` du projet dans
  `donnees/projets.json` et lancer `python3 tools/assembler.py`. Original lourd → sources/projet-grey-2026/.
- Filaire de projet → `assets/images/projets/<slug>/filaire.jpg` : rendu d'architecte de préférence
  (issu de la maquette 3D). Sinon, dessin tracé et calé sur la photo de la carte : décrit dans
  `donnees/filaires.json`, produit par `tools/generer-filaire.py` (mode d'emploi en tête du fichier ;
  `--controle` sort la photo avec le tracé en rouge pour vérifier le calage).
- Photo d'équipe (≤ 1200px) → `assets/images/equipe/prenom-nom.jpg`, original → `sources/equipe-originaux/`, puis renseigner `photo:` dans
  assets/js/team-modal.js (le monogramme placeholder s'efface automatiquement).
- Pictos / logos de marque → services/, valeurs/, identite/.

Commande d'optimisation (macOS) :
`sips -Z 1600 -s format jpeg -s formatOptions 80 original.png --out assets/images/projets/slug-1.jpg`

Les images d'avant la compression de décembre 2026 sont conservées dans `sources/images-avant-compression/`.

---

## Navigation prévue

Accueil → Le Cabinet → Services → Contact
                         ├── Développement
                         ├── Conception
                         └── Aménagements

---

## Design System

Palette officielle Grey Concrete — 100% monochrome, aucune couleur d'accent (le béton est la couleur) :
  --noir-profond     : #1A1A18   (fond principal dark)
  --noir-absolu      : #0D0D0D   (noir maximum)
  --gris-medium      : #808080   (variante logo / accent monochrome)
  --gris-anthracite  : #3D3D3D   (variante logo dark)
  --blanc            : #FFFFFF   (texte, logo clair, fonds clairs)

Typographies officielles (charte, page 9), utilisées telles quelles :
  Titre principal  : A-Space Demo  (H1, hero, grands titres, logo GREY)
  Sous-titre       : Avenir        (H2, H3, tagline "A CONCRETE VISION")
  Corps de texte   : Roboto

  Toutes les polices sont hébergées sur le site (assets/fonts/, WOFF2) : aucun appel à
  Google Fonts. Roboto est en version variable (graisses 300 à 700), découpée latin / latin-ext.
  Space Grotesk et Poppins ne sont plus chargées (elles ne servaient que de secours).
  Aucune police mono séparée : les labels/nav/tags utilisent Roboto en majuscules trackées.

---

## Statut

- [x] Architecture dossier
- [x] Design system (variables.css, typography.css)
- [x] Composants (nav, footer, boutons)
- [x] Page Accueil (index.html) — hero (prisme 3D interactif), statement (+ spirale dorée de Fibonacci tracée au scroll), derniers projets (défilé continu, visuels réels, noms/lieux TODO), valeurs + compteur, footer
- [x] Page Le Cabinet — manifeste, histoire + compteurs, 3 piliers, équipe (cartes cliquables + pop-up profil, bios/noms/photos TODO dans team-modal.js), partenaires (bandeau de logos blancs en défilé continu — logos placeholder TODO dans assets/images/partenaires/)
- [x] Page Services — 3 départements en bandes alternées, méthode 5 étapes, pourquoi nous (prestations TODO à valider)
- [x] Pages Développement, Conception, Aménagements, Méthode
- [x] Pages Mentions légales et Confidentialité (champs « À COMPLÉTER » : RCCM, NINEA, siège, hébergeur…)
- [x] Page Projets — en-tête, filtres par département, grille de 10 projets (visuels réels de sources/projet-grey-2026 optimisés dans assets/images/projets/ ; noms, lieux, années et descriptions TODO à valider ; les 2 projets Aménagements attendent des photos d'intérieur)
- [x] Page Contact — accès directs, formulaire de cadrage (envoi mailto, TODO service type Formspree), carte statique nuit (tools/generer-carte.py, adresse exacte TODO)
- [x] Responsive — audit complet des 5 pages à 390/480/768/900/1024px (débordement des piliers corrigé, aucun scroll horizontal)
- [x] Intro d'accueil jouée une seule fois par session (script en ligne du <head>)
- [x] Script de construction et en-têtes de sécurité (tools/construire.py)
- [x] Finitions : fenêtres accessibles (focus piégé, page inerte, adresse par fiche), erreurs du formulaire, carrousels, structure des pages (`<main>`, titres, lien « Aller au contenu »), CSS mort retiré, blocs communs assemblés
- [ ] Mise en ligne (hébergeur à choisir, informations légales à compléter)

---

## Blocs communs : nav, footer, <head>

La navigation, le pied de page et les ressources communes du `<head>` (polices
préchargées, icônes) ne s'écrivent qu'une fois, dans `partials/`. Dans chaque page,
ils sont encadrés par des marqueurs :

    <!-- @inclure:footer compact -->
      … généré, ne pas modifier ici …
    <!-- @/inclure -->

Après toute modification d'un fichier de `partials/` :

    python3 tools/assembler.py

Options disponibles : `nav accueil` (nav transparente du hero), `footer compact`
(sans l'invitation « Concevons votre projet »), `footer aimante` (défilement par
sections de l'accueil). Le lien de la rubrique courante est marqué actif
automatiquement. La construction (`tools/construire.py`) refuse de publier une
page qui n'est pas à jour.

**Nouvelle page** : copier une page existante, garder ses marqueurs, lancer l'assembleur.
Une page ajoutée en français doit l'être aussi en anglais (`en/`, même nom de fichier).

## Français / anglais

Le français est à la racine (`index.html`, `pages/`), l'anglais sous `en/`, avec les
mêmes noms de fichiers. Les blocs communs anglais sont dans `partials/en/`.

L'assembleur contrôle à chaque passage que les deux versions d'une page gardent la
**même structure** : mêmes balises, classes, id, attributs `data-*` et champs de
formulaire (les textes, alt, aria-label et chemins sont libres). Un écart est
signalé avec les numéros de ligne dans les deux fichiers, et `--verifier` échoue :
la construction refuse alors de publier. Toute modification de mise en page se
reporte donc dans les deux langues.

## Aperçus de partage

Chaque page a une description et un aperçu de partage (balises `og:` et
`twitter:card`). Les visuels 1200 × 630 des pages principales sont dans
`assets/images/partage/`, produits par `python3 tools/generer-partage.py` (photo du
site recadrée, dégradé, logo). Pour changer une photo ou en ajouter un : modifier la
liste `VISUELS` en tête du script, le relancer, puis pointer l'`og:image` de la page
vers le fichier produit (dans les deux langues). `tools/construire.py --domaine`
rend ces adresses absolues, ce qu'exigent WhatsApp et LinkedIn.

## Projets

Toutes les données des projets sont dans **`donnees/projets.json`** (mode d'emploi
en tête du fichier). Après une modification :

    python3 tools/assembler.py

L'assembleur génère alors :
- **une page par projet**, `pages/projets/<slug>.html` : titre, lieu, année, statut,
  galerie, descriptif, commodités, projet suivant ; aperçu de partage (og:image)
  propre au projet. Ces pages sont générées : ne pas les modifier à la main ;
- **les cartes projet** de la page Projets, des pages département et de l'accueil
  (« Nos derniers projets » : projets ayant une clé `accueil`), entre les marqueurs
  `<!-- @projets:… -->`.

Ajouter un projet = ajouter une entrée au tableau (l'ordre du tableau est l'ordre
d'affichage). Retirer un projet de la liste supprime sa page. Les anciennes
adresses de fiche (`pages/projets.html#villa-saly`) redirigent vers la page du projet.

**Statut d'un projet** : champ `statut`, l'une des valeurs `"livre"`, `"chantier"`,
`"etude"`, `"commercialisation"` (ou `null` tant qu'il n'est pas connu). Il affiche
une étiquette sur les cartes, adapte la ligne « lieu — année » (« Livré en 2025 »,
« Livraison prévue 2026 ») et les faits de la page projet ; un programme en
commercialisation y gagne un lien « Ce programme vous intéresse ? ». L'année
`annee` est celle de la livraison, réelle ou prévue. Sans statut, aucune étiquette ;
le build signale les projets non renseignés, et l'assembleur refuse une valeur inconnue.

**Visuels provisoires** : `"visuels_a_venir": true` signale un projet dont les images
ne sont que des visuels d'ambiance (aujourd'hui Penthouse Mermoz et Siège social
Plateau). Une étiquette « Visuels à venir » s'affiche sur ses cartes et sur sa
galerie, et le texte alternatif des images le précise. Une fois les vraies photos
en place dans `images`, retirer la ligne puis relancer `python3 tools/assembler.py`.

## Bouton WhatsApp

Bouton flottant présent sur toutes les pages (défini dans `partials/footer.html`,
comportement dans `assets/js/whatsapp.js`) : il apparaît après le premier écran
et s'efface au bas du pied de page. Le numéro figure dans le lien
`https://wa.me/221770000000?text=…` (indicatif + numéro, sans « + » ni espaces) :
le remplacer dans `partials/footer.html` et dans la ligne « WhatsApp » de
`pages/contact.html`, puis lancer l'assembleur. Le message pré-rempli suit `?text=`.

---

## Mise en ligne

Le site se publie depuis `dist/`, généré par :

    python3 tools/construire.py --domaine https://greyconcrete.group

Le script :
- refuse de publier tant qu'il reste un champ « À COMPLÉTER » (préversion : `--brouillon`)
  et signale les TODO, le téléphone factice et le lien LinkedIn manquant ;
- copie uniquement index.html, pages/ et assets/ (jamais sources/, tools/ ni les documents internes) ;
- retire les commentaires HTML des pages publiées ;
- calcule les empreintes des scripts en ligne et pose la politique de sécurité (CSP)
  en `<meta>` dans chaque page, et en en-têtes HTTP complets dans `dist/_headers`
  (Netlify, Cloudflare Pages) et `dist/.htaccess` (hébergements Apache : OVH, Hostinger…) ;
- avec `--domaine` : URL canoniques, og:image absolues, robots.txt et sitemap.xml ;
- vérifie qu'aucun lien local n'est cassé.

**Ne jamais modifier `dist/` à la main** : il est régénéré à chaque construction.
Si vous ajoutez un `<script>` en ligne, relancez la construction (son empreinte change).
Les attributs `onclick=""`, `onerror=""`… sont bloqués par la CSP : passer par les modules JS.

Sur GitHub Pages, seuls les en-têtes posés en `<meta>` s'appliquent (pas de `frame-ancestors`
ni de HSTS) : préférer Netlify, Cloudflare Pages ou un hébergement Apache.


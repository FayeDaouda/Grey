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
- Photo de projet → optimiser d'abord (JPEG ≤ 1920px, ~80%) vers `assets/images/projets/`
  au format `slug-du-projet-N.jpg`, puis référencer dans pages/projets.html (carte)
  et assets/js/project-modal.js (galerie de la fiche). Original lourd → sources/projet-grey-2026/.
- Photo d'équipe → `assets/images/equipe/prenom-nom.jpg`, puis renseigner `photo:` dans
  assets/js/team-modal.js (le monogramme placeholder s'efface automatiquement).
- Pictos / logos de marque → services/, valeurs/, identite/.

Commande d'optimisation (macOS) :
`sips -Z 1920 -s format jpeg -s formatOptions 80 original.png --out assets/images/projets/slug-1.jpg`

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

Typographies officielles (charte, page 9) → équivalents Google Fonts retenus :
  Titre principal  : A-Space Demo  → Space Grotesk (H1, hero, grands titres, logo GREY)
  Sous-titre       : Avenir Next   → Montserrat (H2, H3, tagline "A CONCRETE VISION")
  Corps de texte   : Roboto        → Roboto (inchangé, déjà sur Google Fonts)

  Note : A-Space Demo et Avenir Next ne sont pas disponibles sur Google Fonts (polices de
  fonderie/propriétaires). Substitution validée avec l'utilisateur pour rester 100% Google Fonts.
  Aucune police mono séparée : les labels/nav/tags utilisent Roboto en majuscules trackées.

---

## Statut

- [x] Architecture dossier
- [x] Design system (variables.css, typography.css)
- [x] Composants (nav, footer, boutons)
- [x] Page Accueil (index.html) — hero (prisme 3D interactif), statement (+ spirale dorée de Fibonacci tracée au scroll), derniers projets (défilé continu, visuels réels, noms/lieux TODO), valeurs + compteur, footer
- [x] Page Le Cabinet — manifeste, histoire + compteurs, 3 piliers, équipe (cartes cliquables + pop-up profil, bios/noms/photos TODO dans team-modal.js), partenaires (bandeau de logos blancs en défilé continu — logos placeholder TODO dans assets/images/partenaires/)
- [x] Page Services — 3 départements en bandes alternées, méthode 5 étapes, pourquoi nous (prestations TODO à valider)
- [ ] Page Développement
- [ ] Page Conception
- [ ] Page Aménagements
- [ ] Page Méthode
- [x] Page Projets — en-tête, filtres par département, grille de 10 projets (visuels réels de sources/projet-grey-2026 optimisés dans assets/images/projets/ ; noms, lieux, années et descriptions TODO à valider ; les 2 projets Aménagements attendent des photos d'intérieur)
- [x] Page Contact — accès directs, formulaire de cadrage (envoi mailto, TODO service type Formspree), carte N&B (coordonnées TODO)
- [x] Responsive — audit complet des 5 pages à 390/480/768/900/1024px (débordement des piliers corrigé, aucun scroll horizontal)
- [x] Préloader joué uniquement au premier chargement de la session (sessionStorage, assets/js/preloader.js)
- [ ] Tests & mise en ligne


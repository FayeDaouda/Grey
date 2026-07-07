/* GREY CONCRETE — Fiche projet en pop-up : galerie, descriptif, commodités.
   Ouverte au clic sur une carte [data-project] de la page Nos projets.
   TODO : textes, photos et commodités placeholder — à remplacer par les
   vraies données du cabinet. */

/* Icônes ligne fine (trait 2.2, arrondi) — même vocabulaire graphique que
   les pictos "Nos valeurs" */
const ICONS = {
  parking:
    '<rect x="8" y="8" width="32" height="32" rx="6"/><path d="M20 33V15h6.5a5.5 5.5 0 0 1 0 11H20"/>',
  securite:
    '<path d="M24 6l14 5v10c0 9-6 15.5-14 19.5C16 36.5 10 30 10 21V11z"/><path d="M17.5 24l5 5 8.5-10"/>',
  ascenseur:
    '<rect x="10" y="6" width="28" height="36" rx="3"/><path d="M24 6v36"/><path d="M17 27v-8m-3.5 3.5L17 19l3.5 3.5"/><path d="M31 21v8m-3.5-3.5L31 29l3.5-3.5"/>',
  sport:
    '<path d="M14 17v14"/><path d="M19 13v22"/><path d="M29 13v22"/><path d="M34 17v14"/><path d="M19 24h10"/><path d="M8 24h6"/><path d="M34 24h6"/>',
  eau:
    '<path d="M24 7c7.5 9.5 12 15.5 12 21.5a12 12 0 1 1-24 0C12 22.5 16.5 16.5 24 7z"/>',
  energie:
    '<path d="M26 6L14 27h8l-4 15 14-23h-8z"/>',
  piscine:
    '<path d="M8 20c3-3 5-3 8 0s5 3 8 0 5-3 8 0 5 3 8 0"/><path d="M8 30c3-3 5-3 8 0s5 3 8 0 5-3 8 0 5 3 8 0"/>',
  jardin:
    '<path d="M38 9C22 11 12 19 12 33c0 2.5.5 4 1.5 5C28 38 37 29 39 9z"/><path d="M13 38c6-10 12-16 20-22"/>',
  clim:
    '<path d="M24 8v32"/><path d="M8 24h32"/><path d="M13 13l22 22"/><path d="M35 13L13 35"/>',
  connect:
    '<path d="M10 20a20 20 0 0 1 28 0"/><path d="M15 26a13 13 0 0 1 18 0"/><path d="M20 32a7.5 7.5 0 0 1 8 0"/><circle cx="24" cy="38" r="1.5" fill="currentColor"/>',
  accueil:
    '<path d="M10 34h28"/><path d="M13 33a11 11 0 0 1 22 0"/><path d="M24 17.5V21"/><path d="M21 17.5h6"/>',
};

const PROJECTS = {
  'residence-almadies': {
    title: 'Résidence Almadies',
    category: 'Développement immobilier',
    place: 'Almadies, Dakar',
    year: '2026',
    description: [
      "Une tour résidentielle de huit niveaux où les balcons filants alternent béton clair et sous-faces de bois, dessinant une façade en strates qui protège du soleil autant qu'elle signe le bâtiment dans le ciel des Almadies.",
      "Le rez-de-chaussée s'efface derrière un socle planté qui isole les résidents de la rue sans les couper du quartier.",
    ],
    images: [
      '../assets/images/projets/residence-almadies-1.jpg',
      '../assets/images/projets/residence-almadies-2.jpg',
      '../assets/images/projets/residence-almadies-3.jpg',
    ],
    commodites: [
      ['parking', 'Parking sous-sol'],
      ['securite', 'Sécurité 24/7'],
      ['ascenseur', 'Ascenseurs'],
      ['sport', 'Salle de sport'],
      ['eau', 'Forage autonome'],
      ['energie', 'Groupe électrogène'],
    ],
  },
  'villa-ngor': {
    title: 'Villa Ngor',
    category: 'Conception architecturale',
    place: 'Ngor, Dakar',
    year: '2025',
    description: [
      "Posée sur la falaise, la villa s'étire en terrasses successives jusqu'à la piscine à débordement qui prolonge l'horizon. Les volumes en pierre et enduit clair cadrent l'océan depuis chaque pièce de vie.",
      "Les débords de toiture et les retraits creusés dans la masse ménagent des ombres profondes, refuges naturels contre la lumière dure de la presqu'île.",
    ],
    images: [
      '../assets/images/projets/villa-ngor-1.jpg',
      '../assets/images/projets/villa-ngor-2.jpg',
    ],
    commodites: [
      ['piscine', 'Piscine à débordement'],
      ['jardin', 'Jardin paysager'],
      ['parking', 'Garage double'],
      ['securite', 'Sécurité 24/7'],
      ['eau', 'Forage autonome'],
      ['connect', 'Domotique'],
    ],
  },
  'tour-corniche': {
    title: 'Tour Corniche Ouest',
    category: 'Développement immobilier',
    place: 'Corniche Ouest, Dakar',
    year: '2026',
    description: [
      "Face à l'Atlantique, la tour empile des plateaux dont les balcons sculptés se décalent d'un niveau à l'autre, brisant la répétition de la façade et offrant à chaque appartement une orientation propre.",
      "Le blanc de l'enveloppe capte la lumière changeante de la corniche du matin au crépuscule ; les retraits creusés abritent les terrasses du vent dominant.",
    ],
    images: [
      '../assets/images/projets/tour-corniche-1.jpg',
      '../assets/images/projets/tour-corniche-2.jpg',
      '../assets/images/projets/tour-corniche-3.jpg',
      '../assets/images/projets/tour-corniche-4.jpg',
      '../assets/images/projets/tour-corniche-5.jpg',
    ],
    commodites: [
      ['parking', 'Parking sous-sol'],
      ['securite', 'Sécurité 24/7'],
      ['ascenseur', 'Ascenseurs'],
      ['piscine', 'Piscine commune'],
      ['eau', 'Forage autonome'],
      ['energie', 'Groupe électrogène'],
    ],
  },
  'immeuble-sacre-coeur': {
    title: 'Immeuble Sacré-Cœur',
    category: 'Développement immobilier',
    place: 'Sacré-Cœur 3, Dakar',
    year: '2025',
    description: [
      "Une résidence de dix niveaux dont les balcons en zigzag facettent la façade comme un origami de béton blanc : chaque pli oriente les vues et protège l'intimité des logements voisins.",
      "La trame se resserre vers le couronnement pour affiner la silhouette ; en pied d'immeuble, un jardin filtrant tient la rue à distance.",
    ],
    images: [
      '../assets/images/projets/immeuble-sacre-coeur-1.jpg',
      '../assets/images/projets/immeuble-sacre-coeur-2.jpg',
    ],
    commodites: [
      ['parking', 'Parking sous-sol'],
      ['ascenseur', 'Ascenseurs'],
      ['securite', 'Sécurité 24/7'],
      ['sport', 'Salle de sport'],
      ['connect', 'Fibre optique'],
      ['energie', 'Groupe électrogène'],
    ],
  },
  'villa-saly': {
    title: 'Villa Saly',
    category: 'Conception architecturale',
    place: 'Saly, Petite Côte',
    year: '2025',
    description: [
      "Une villa de vacances composée comme une succession de cadres : murs enduits, boiseries chaudes et pierre naturelle se relaient pour guider le regard du portail jusqu'au jardin.",
      "Les pièces de vie s'ouvrent en angle sur la terrasse et le bassin, effaçant la limite entre dedans et dehors aux heures douces de la journée.",
    ],
    images: [
      '../assets/images/projets/villa-saly-1.jpg',
      '../assets/images/projets/villa-saly-2.jpg',
      '../assets/images/projets/villa-saly-3.jpg',
      '../assets/images/projets/villa-saly-4.jpg',
    ],
    commodites: [
      ['piscine', 'Piscine privée'],
      ['jardin', 'Jardin paysager'],
      ['parking', 'Garage double'],
      ['securite', 'Sécurité 24/7'],
      ['clim', 'Climatisation'],
      ['connect', 'Domotique'],
    ],
  },
  'villas-ngaparou': {
    title: 'Villas jumelées Ngaparou',
    category: 'Conception architecturale',
    place: 'Ngaparou, Petite Côte',
    year: '2024',
    description: [
      "Deux villas sœurs partagent une même écriture — socle blanc, attique en bois sombre, garages creusés dans la masse — tout en préservant l'intimité de chacune par un jeu de murs pleins décalés.",
      "Le plan en peigne dégage pour chaque maison un jardin propre, planté d'essences locales à faible arrosage.",
    ],
    images: [
      '../assets/images/projets/villas-ngaparou-1.jpg',
      '../assets/images/projets/villas-ngaparou-2.jpg',
      '../assets/images/projets/villas-ngaparou-3.jpg',
      '../assets/images/projets/villas-ngaparou-4.jpg',
    ],
    commodites: [
      ['jardin', 'Jardin privatif'],
      ['parking', 'Garage attenant'],
      ['securite', 'Résidence gardée'],
      ['eau', 'Forage autonome'],
      ['energie', 'Panneaux solaires'],
      ['clim', 'Climatisation'],
    ],
  },
  'penthouse-mermoz': {
    title: 'Penthouse Mermoz',
    category: 'Aménagements intérieurs',
    place: 'Mermoz, Dakar',
    year: '2024',
    description: [
      "Au dernier étage d'un immeuble des années 70, un plateau de 280 m² entièrement redessiné : enfilade de volumes libres, matériaux bruts adoucis par le chêne clair et la pierre de Rufisque.",
      "Le mobilier, dessiné sur mesure par le studio, prolonge l'architecture jusque dans le détail des poignées.",
    ],
    images: [
      '../assets/images/hero/hero-droite.jpg',
      '../assets/images/hero/hero-centre.jpg',
    ],
    commodites: [
      ['ascenseur', 'Ascenseur privatif'],
      ['clim', 'Climatisation centralisée'],
      ['connect', 'Domotique'],
      ['sport', 'Salle de sport'],
      ['securite', 'Sécurité 24/7'],
      ['parking', 'Parking privé'],
    ],
  },
  'immeuble-point-e': {
    title: 'Immeuble Point E',
    category: 'Développement immobilier',
    place: 'Point E, Dakar',
    year: '2024',
    description: [
      "Un immeuble résidentiel de six niveaux qui recompose l'angle de rue : les loggias en bois s'encastrent dans une enveloppe blanche épurée et s'ouvrent sur les deux façades à la fois.",
      "Le dernier niveau se retire pour offrir une terrasse commune plantée, tandis que le rez-de-chaussée accueille commerces et hall traversant.",
    ],
    images: [
      '../assets/images/projets/immeuble-point-e-1.jpg',
      '../assets/images/projets/immeuble-point-e-2.jpg',
      '../assets/images/projets/immeuble-point-e-3.jpg',
      '../assets/images/projets/immeuble-point-e-4.jpg',
    ],
    commodites: [
      ['parking', 'Parking sous-sol'],
      ['ascenseur', 'Ascenseurs'],
      ['energie', 'Groupe électrogène'],
      ['securite', 'Sécurité 24/7'],
      ['connect', 'Fibre optique'],
      ['accueil', 'Conciergerie'],
    ],
  },
  'villa-fann-hock': {
    title: 'Villa Fann Hock',
    category: 'Conception architecturale',
    place: 'Fann Hock, Dakar',
    year: '2024',
    description: [
      "Deux volumes horizontaux glissés l'un sur l'autre : un socle minéral fermé sur la rue, un étage en porte-à-faux habillé de bois qui s'ouvre sur le jardin. La nuit, les sous-faces rétroéclairées font flotter la villa au-dessus de son patio.",
      "Les circulations traversantes captent la brise et distribuent des pièces toutes prolongées d'une terrasse ombragée.",
    ],
    images: [
      '../assets/images/projets/villa-fann-hock-1.jpg',
      '../assets/images/projets/villa-fann-hock-2.jpg',
      '../assets/images/projets/villa-fann-hock-3.jpg',
    ],
    commodites: [
      ['piscine', 'Bassin extérieur'],
      ['jardin', 'Jardin paysager'],
      ['parking', 'Garage double'],
      ['securite', 'Sécurité 24/7'],
      ['eau', 'Forage autonome'],
      ['clim', 'Climatisation'],
    ],
  },
  'siege-plateau': {
    title: 'Siège social Plateau',
    category: 'Aménagements intérieurs',
    place: 'Plateau, Dakar',
    year: '2022',
    description: [
      "1 200 m² de bureaux pour un groupe panafricain : un paysage de travail ouvert, ponctué de volumes acoustiques en textile et de salles de réunion vitrées.",
      "La matérialité — béton poli, métal thermolaqué, essences locales — affirme une identité sobre et durable.",
    ],
    images: [
      '../assets/images/hero/hero-gauche.jpg',
      '../assets/images/hero/hero-fond.jpg',
    ],
    commodites: [
      ['accueil', 'Accueil & conciergerie'],
      ['connect', 'Fibre optique'],
      ['clim', 'Climatisation centralisée'],
      ['securite', 'Sécurité 24/7'],
      ['parking', 'Parking sous-sol'],
      ['energie', 'Groupe électrogène'],
    ],
  },
};

function iconSvg(name) {
  return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;
}

function buildModal() {
  const root = document.createElement('div');
  root.className = 'pmodal';
  root.hidden = true;
  root.innerHTML = `
    <div class="pmodal__backdrop" data-modal-close></div>
    <div class="pmodal__panel" role="dialog" aria-modal="true" aria-labelledby="pmodal-title">
      <button type="button" class="pmodal__close" data-modal-close aria-label="Fermer la fiche projet">
        <span></span><span></span>
      </button>
      <div class="pmodal__gallery">
        <!-- Deux couches d'image : la nouvelle photo balaie l'ancienne (clip-path) -->
        <figure class="pmodal__media"><img src="" alt=""><img src="" alt=""></figure>
        <div class="pmodal__gallery-nav">
          <button type="button" class="pmodal__gallery-btn" data-gallery-prev aria-label="Photo précédente">←</button>
          <span class="pmodal__counter">01 / 01</span>
          <button type="button" class="pmodal__gallery-btn" data-gallery-next aria-label="Photo suivante">→</button>
        </div>
      </div>
      <div class="pmodal__info">
        <p class="pmodal__meta"></p>
        <h2 class="pmodal__title" id="pmodal-title"></h2>
        <div class="pmodal__desc"></div>
        <div class="pmodal__commodites">
          <p class="pmodal__commodites-title">Commodités</p>
          <ul class="pmodal__commodites-grid"></ul>
        </div>
      </div>
    </div>`;
  document.body.appendChild(root);
  return root;
}

export function initProjectModal() {
  const cards = document.querySelectorAll('[data-project]');
  if (!cards.length) return;

  const modal = buildModal();
  const media = modal.querySelector('.pmodal__media');
  const layers = [...media.querySelectorAll('img')];
  const counter = modal.querySelector('.pmodal__counter');
  const closeBtn = modal.querySelector('.pmodal__close');

  const SWEEP_CLASSES = ['is-over', 'sweep-ltr', 'sweep-rtl', 'is-in'];

  let images = [];
  let index = 0;
  let title = '';
  let lastFocused = null;
  let hideTimer = null;
  let front = 0; // couche actuellement visible
  let sweepTimer = null;
  let finishSweep = null;

  // Les photos voisines sont préchargées pour que le balayage parte sans délai
  const preloadNeighbours = () => {
    [index + 1, index - 1].forEach((k) => {
      const im = new Image();
      im.src = images[(k + images.length) % images.length];
    });
  };

  /* Changement de photo : la nouvelle balaie l'ancienne (clip-path), dans le
     sens du parcours — suivant vers la droite, précédent vers la gauche.
     Une fois posée, elle vit d'un zoom très lent (Ken Burns, en CSS). */
  const showImage = (i, dir = 1, animate = true) => {
    finishSweep?.(); // un balayage en cours est terminé net avant le suivant
    index = (i + images.length) % images.length;
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;

    const current = layers[front];
    const incoming = layers[1 - front];
    incoming.src = images[index];
    incoming.alt = `${title} — photo ${index + 1}`;

    const settle = () => {
      current.classList.remove('is-active');
      incoming.classList.remove(...SWEEP_CLASSES);
      incoming.classList.add('is-active');
      front = 1 - front;
      finishSweep = null;
      preloadNeighbours();
    };

    if (!animate) {
      layers.forEach((im) => im.classList.remove('is-active', ...SWEEP_CLASSES));
      settle();
      return;
    }

    incoming.classList.add('is-over', dir >= 0 ? 'sweep-ltr' : 'sweep-rtl');
    void incoming.offsetWidth; // reflow : l'état de départ du clip doit être posé
    incoming.classList.add('is-in');
    finishSweep = () => {
      clearTimeout(sweepTimer);
      settle();
    };
    sweepTimer = setTimeout(finishSweep, 900);
  };

  const open = (slug) => {
    const data = PROJECTS[slug];
    if (!data) return;

    title = data.title;
    images = data.images;
    modal.querySelector('.pmodal__meta').textContent =
      `${data.category} · ${data.place} — ${data.year}`;
    modal.querySelector('.pmodal__title').textContent = data.title;
    modal.querySelector('.pmodal__desc').innerHTML =
      data.description.map((p) => `<p>${p}</p>`).join('');
    modal.querySelector('.pmodal__commodites-grid').innerHTML = data.commodites
      .map(([icon, label]) => `<li>${iconSvg(icon)}<span>${label}</span></li>`)
      .join('');
    modal.querySelector('.pmodal__gallery-nav').style.display =
      images.length > 1 ? '' : 'none';
    showImage(0, 1, false);

    clearTimeout(hideTimer);
    lastFocused = document.activeElement;
    modal.hidden = false;
    // Reflow avant .is-open, sinon les transitions d'entrée ne jouent pas
    void modal.offsetHeight;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    hideTimer = setTimeout(() => {
      modal.hidden = true;
    }, 700);
    lastFocused?.focus();
  };

  cards.forEach((card) => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', (e) => {
      e.preventDefault();
      open(card.dataset.project);
    });
  });

  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });
  modal.querySelector('[data-gallery-prev]').addEventListener('click', () => showImage(index - 1, -1));
  modal.querySelector('[data-gallery-next]').addEventListener('click', () => showImage(index + 1, 1));

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') showImage(index - 1, -1);
    if (e.key === 'ArrowRight') showImage(index + 1, 1);
  });

  // Swipe sur la photo (mobile) : glisser vers la gauche → photo suivante
  let swipeStart = null;
  media.addEventListener('pointerdown', (e) => { swipeStart = e.clientX; });
  media.addEventListener('pointerup', (e) => {
    if (swipeStart === null || images.length < 2) return;
    const dx = e.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) showImage(index + 1, 1);
    else showImage(index - 1, -1);
  });
}

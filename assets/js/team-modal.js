/* GREY CONCRETE — Profil d'équipe en pop-up : portrait, bio, expertises,
   contact. Ouvert au clic sur une carte [data-member] de la page Le Cabinet.
   Décliné du langage de la fiche projet (.pmodal), en plus compact.
   TODO : noms, bios, expertises, emails et photos placeholder — à remplacer
   par les vraies données du cabinet (photo: null → monogramme). */

const MEMBERS = {
  'directeur-general': {
    name: 'Prénom Nom',
    role: 'Fondateur — Directeur général',
    photo: null,
    bio: [
      "Architecte de formation, il fonde Grey Concrete avec la conviction qu'un même regard doit porter le projet du foncier à la poignée de porte. Quinze ans de pratique entre Dakar et l'international nourrissent une approche où la rigueur du montage sert l'ambition architecturale.",
      "Il pilote la stratégie du cabinet et garde un œil sur chaque projet — parce que la ligne directrice ne se délègue pas.",
    ],
    expertises: ['Stratégie immobilière', "Montage d'opérations", 'Architecture', 'Management de projet'],
    email: 'direction@greyconcrete.sn',
    linkedin: '#',
  },
  'direction-conception': {
    name: 'Prénom Nom',
    role: 'Direction de la conception',
    photo: null,
    bio: [
      "Elle dirige le studio de conception : de l'esquisse aux plans d'exécution, chaque projet passe par sa table. Son obsession — que la lumière, la brise et l'usage dictent la forme avant le geste.",
      "Elle a développé au sein du cabinet une pratique BIM complète qui fait dialoguer architectes, ingénieurs et entreprises sur une même maquette.",
    ],
    expertises: ['Conception architecturale', 'Conception bioclimatique', 'BIM & maquette numérique', 'Suivi de chantier'],
    email: 'conception@greyconcrete.sn',
    linkedin: '#',
  },
  'direction-developpement': {
    name: 'Prénom Nom',
    role: 'Direction du développement',
    photo: null,
    bio: [
      "Il identifie les fonciers, structure les opérations et sécurise leur financement. Sa lecture du marché dakarois — quartier par quartier — transforme des parcelles complexes en projets viables.",
      "Interlocuteur des investisseurs et des banques, il tient la promesse économique de chaque programme sans jamais rogner sur l'exigence architecturale.",
    ],
    expertises: ['Développement foncier', 'Études de faisabilité', 'Financement de projets', 'Relations investisseurs'],
    email: 'developpement@greyconcrete.sn',
    linkedin: '#',
  },
  'responsable-amenagements': {
    name: 'Prénom Nom',
    role: 'Responsable des aménagements',
    photo: null,
    bio: [
      "Elle prolonge l'architecture jusque dans le détail : plans d'agencement, mobilier dessiné sur mesure, matériaux choisis à la source. Son terrain de jeu commence là où s'arrêtent les plans du bâtiment.",
      "Sa signature — des intérieurs sobres où les essences locales et la lumière naturelle font l'essentiel du décor.",
    ],
    expertises: ["Design d'espace", 'Mobilier sur mesure', 'Direction artistique', 'Sourcing matériaux'],
    email: 'amenagements@greyconcrete.sn',
    linkedin: '#',
  },
};

/* Initiales pour le monogramme du portrait placeholder ("Prénom Nom" → "PN") */
function initials(name) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function buildModal() {
  const root = document.createElement('div');
  root.className = 'pmodal pmodal--team';
  root.hidden = true;
  root.innerHTML = `
    <div class="pmodal__backdrop" data-modal-close></div>
    <div class="pmodal__panel" role="dialog" aria-modal="true" aria-labelledby="tmodal-title">
      <button type="button" class="pmodal__close" data-modal-close aria-label="Fermer le profil">
        <span></span><span></span>
      </button>
      <div class="pmodal__gallery">
        <figure class="pmodal__media tmodal__portrait">
          <span class="tmodal__mono" aria-hidden="true"></span>
          <img src="" alt="" hidden>
        </figure>
      </div>
      <div class="pmodal__info">
        <p class="pmodal__meta"></p>
        <h2 class="pmodal__title" id="tmodal-title"></h2>
        <div class="pmodal__desc"></div>
        <div class="tmodal__skills">
          <p class="tmodal__skills-title">Expertises</p>
          <ul class="tmodal__tags"></ul>
        </div>
        <p class="tmodal__contact"></p>
      </div>
    </div>`;
  document.body.appendChild(root);
  return root;
}

export function initTeamModal() {
  const cards = document.querySelectorAll('[data-member]');
  if (!cards.length) return;

  const modal = buildModal();
  const mono = modal.querySelector('.tmodal__mono');
  const photo = modal.querySelector('.tmodal__portrait img');
  const closeBtn = modal.querySelector('.pmodal__close');

  let lastFocused = null;
  let hideTimer = null;

  const open = (slug) => {
    const data = MEMBERS[slug];
    if (!data) return;

    modal.querySelector('.pmodal__meta').textContent = data.role;
    modal.querySelector('.pmodal__title').textContent = data.name;
    modal.querySelector('.pmodal__desc').innerHTML =
      data.bio.map((p) => `<p>${p}</p>`).join('');
    modal.querySelector('.tmodal__tags').innerHTML = data.expertises
      .map((e) => `<li>${e}</li>`)
      .join('');
    modal.querySelector('.tmodal__contact').innerHTML =
      `<a href="mailto:${data.email}">${data.email}</a><span aria-hidden="true"> · </span><a href="${data.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`;

    if (data.photo) {
      photo.src = data.photo;
      photo.alt = `Portrait de ${data.name}`;
      photo.hidden = false;
      mono.hidden = true;
    } else {
      mono.textContent = initials(data.name);
      mono.hidden = false;
      photo.hidden = true;
    }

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
    card.addEventListener('click', () => open(card.dataset.member));
  });

  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.hidden && e.key === 'Escape') close();
  });
}

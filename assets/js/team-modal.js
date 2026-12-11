/* GREY CONCRETE — Profil d'équipe en pop-up : portrait, bio, expertises,
   contact. Ouvert au clic sur une carte [data-member] de la page Le Cabinet.
   Décliné du langage de la fiche projet (.pmodal), en plus compact.
   TODO : noms complets, bios et emails personnels encore à recevoir — à
   remplacer (photo: null → monogramme). Rôles confirmés, photos posées. */

import { t } from './i18n.js';

import { createDialog } from './dialog.js';

// Chemin des portraits, résolu depuis ce module : juste à toute profondeur
// de page (pages/ comme en/pages/)
const photo = (fichier) => new URL(`../images/equipe/${fichier}`, import.meta.url).href;

const MEMBERS = {
  architecte: {
    name: t('Prénom Nom', 'First Last'),
    role: t('Architecte', 'Architect'),
    photo: photo('architecte.jpg'),
    bio: [t('Bio à venir.', 'Bio coming soon.')],
    expertises: [t('Architecture', 'Architecture')],
    email: 'contact@greyconcrete.group',
    linkedin: null, // URL du profil LinkedIn ; null → lien masqué
  },
  'responsable-rh': {
    name: t('Prénom Nom', 'First Last'),
    role: t('Responsable Ressources Humaines', 'Head of Human Resources'),
    photo: photo('responsable-rh.jpg'),
    bio: [t('Bio à venir.', 'Bio coming soon.')],
    expertises: [t('Ressources humaines', 'Human resources')],
    email: 'contact@greyconcrete.group',
    linkedin: null, // URL du profil LinkedIn ; null → lien masqué
  },
  'infographie-motion-design': {
    name: t('Prénom Nom', 'First Last'),
    role: t('Infographiste — Motion Designer', 'Graphic & Motion Designer'),
    photo: photo('infographie-motion-design.jpg'),
    bio: [t('Bio à venir.', 'Bio coming soon.')],
    expertises: [t('Infographie', 'Graphic design'), 'Motion design'],
    email: 'contact@greyconcrete.group',
    linkedin: null, // URL du profil LinkedIn ; null → lien masqué
  },
  logistique: {
    name: t('Prénom Nom', 'First Last'),
    role: t('Responsable Logistique', 'Head of Logistics'),
    photo: photo('logistique.jpg'),
    bio: [t('Bio à venir.', 'Bio coming soon.')],
    expertises: [t('Logistique', 'Logistics')],
    email: 'contact@greyconcrete.group',
    linkedin: null, // URL du profil LinkedIn ; null → lien masqué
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
      <button type="button" class="pmodal__close" data-modal-close aria-label="${t('Fermer le profil', 'Close profile')}">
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
          <p class="tmodal__skills-title">${t('Expertises', 'Expertise')}</p>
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
  const dialog = createDialog(modal, { initialFocus: () => modal.querySelector('.pmodal__close') });
  const mono = modal.querySelector('.tmodal__mono');
  const photo = modal.querySelector('.tmodal__portrait img');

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
      `<a href="mailto:${data.email}">${data.email}</a>` +
      (data.linkedin
        ? `<span aria-hidden="true"> · </span><a href="${data.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn<span class="sr-only">${t(` de ${data.name} (nouvel onglet)`, ` of ${data.name} (new tab)`)}</span></a>`
        : '');

    mono.textContent = initials(data.name);

    if (data.photo) {
      // Tant que la photo n'est pas déposée dans assets/images/equipe/, on
      // retombe silencieusement sur le monogramme plutôt qu'une icône cassée.
      photo.onerror = () => {
        photo.hidden = true;
        mono.hidden = false;
      };
      photo.src = data.photo;
      photo.alt = t(`Portrait de ${data.name}`, `Portrait of ${data.name}`);
      photo.hidden = false;
      mono.hidden = true;
    } else {
      mono.hidden = false;
      photo.hidden = true;
    }

    dialog.open();
  };

  const close = () => dialog.close();

  cards.forEach((card) => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', () => open(card.dataset.member));
  });

  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (dialog.isOpen() && e.key === 'Escape') close();
  });
}

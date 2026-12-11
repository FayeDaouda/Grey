/* GREY CONCRETE — Ouverture de la page Projets : les réalisations défilent
   dans le cadre de droite. Chaque image entre par un rideau qui monte ; la
   légende (titre, lieu, lien, compteur) suit. Pause au survol, au focus,
   hors écran, onglet masqué, et via le bouton (WCAG 2.2.2). */

import { t } from './i18n.js';

const DUREE = 5200; // ms par réalisation (la barre de progression la suit)

export function initDefileProjets() {
  const figure = document.querySelector('[data-defile]');
  if (!figure) return;

  const images = [...figure.querySelectorAll('.pj-hero__frame img')];
  if (images.length < 2) return;

  const num = figure.querySelector('[data-defile-num]');
  const lien = figure.querySelector('[data-defile-lien]');
  const titre = figure.querySelector('[data-defile-titre]');
  const lieu = figure.querySelector('[data-defile-lieu]');
  const bouton = figure.querySelector('[data-defile-pause]');

  figure.style.setProperty('--defile-duree', `${DUREE}ms`);

  let index = 0;
  let minuteur = null;
  let debut = 0;
  let reste = DUREE;
  const raisons = new Set(); // ce qui tient le défilement en pause

  function montrer(i) {
    figure.classList.add('a-defile'); // fin de l'entrée au chargement
    const avant = images[index];
    index = (i + images.length) % images.length;
    const apres = images[index];

    // L'image sortante reste dessous le temps que le rideau monte
    images.forEach((img) => img.classList.remove('is-sortie'));
    avant.classList.remove('is-active');
    avant.classList.add('is-sortie');
    avant.setAttribute('aria-hidden', 'true');
    apres.removeAttribute('aria-hidden');
    apres.loading = 'eager';
    apres.classList.add('is-active');

    // Précharge la suivante pour que son rideau ne découvre pas un cadre vide
    images[(index + 1) % images.length].loading = 'eager';

    num.textContent = String(index + 1).padStart(2, '0');
    lien.href = apres.dataset.lien;
    titre.textContent = apres.dataset.titre;
    lieu.textContent = apres.dataset.lieu;

    // Relance les animations de la légende et de la barre
    figure.classList.remove('is-change');
    void figure.offsetWidth;
    figure.classList.add('is-change');
  }

  function planifier(delai) {
    clearTimeout(minuteur);
    debut = performance.now();
    reste = delai;
    minuteur = setTimeout(() => {
      montrer(index + 1);
      planifier(DUREE);
    }, delai);
  }

  function pause(raison) {
    if (!raisons.size) {
      clearTimeout(minuteur);
      reste = Math.max(0, reste - (performance.now() - debut));
      figure.classList.add('is-pause');
    }
    raisons.add(raison);
  }

  function reprise(raison) {
    if (!raisons.delete(raison) || raisons.size) return;
    figure.classList.remove('is-pause');
    planifier(reste);
  }

  figure.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause('survol'); });
  figure.addEventListener('pointerleave', () => reprise('survol'));
  // Focus clavier seulement : un clic sur le bouton ne doit pas figer le défilement
  figure.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pause('focus'); });
  figure.addEventListener('focusout', (e) => { if (!figure.contains(e.relatedTarget)) reprise('focus'); });

  bouton?.addEventListener('click', () => {
    const enPause = bouton.getAttribute('aria-pressed') === 'true';
    bouton.setAttribute('aria-pressed', String(!enPause));
    bouton.setAttribute('aria-label', enPause
      ? t('Mettre le défilement en pause', 'Pause the slideshow')
      : t('Reprendre le défilement', 'Resume the slideshow'));
    if (enPause) reprise('bouton');
    else pause('bouton');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause('onglet');
    else reprise('onglet');
  });

  new IntersectionObserver(([entree]) => {
    if (entree.isIntersecting) reprise('ecran');
    else pause('ecran');
  }).observe(figure);

  figure.classList.add('is-change');
  planifier(DUREE);

  // Mouvement réduit : pas de défilement automatique, le bouton le lance
  if (matchMedia('(prefers-reduced-motion: reduce)').matches && bouton) {
    bouton.setAttribute('aria-pressed', 'true');
    bouton.setAttribute('aria-label', t('Reprendre le défilement', 'Resume the slideshow'));
    pause('bouton');
  }
}

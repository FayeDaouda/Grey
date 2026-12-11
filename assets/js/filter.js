/* GREY CONCRETE — Filtre du portfolio par département

   - un trait glisse sous le filtre actif ; le total se met à jour ;
   - au changement, les cartes sortent, la grille se recompose (gabarits),
     puis les cartes rentrent en cascade ;
   - la barre reste collée sous la nav pendant la lecture de la grille
     (--nav-h suit la hauteur réelle de la nav, qui s'affine au défilement). */

import { t } from './i18n.js';

const SORTIE_MS = 320;

export function initProjectFilter() {
  const bar = document.querySelector('[data-filter-bar]');
  if (!bar) return;

  const buttons = [...bar.querySelectorAll('button[data-filter]')];
  const grid = document.querySelector('.projects__grid');
  const cards = [...document.querySelectorAll('[data-category]')];
  const indicateur = bar.querySelector('.projects__indicateur');
  const total = document.querySelector('[data-filter-total]');
  const totalLabel = document.querySelector('[data-filter-total-label]');
  const barre = document.querySelector('[data-filter-sticky]');
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let minuteur = null;

  const actif = () => bar.querySelector('button.is-active') || buttons[0];

  function placerIndicateur(btn) {
    if (!indicateur || !btn) return;
    indicateur.style.width = `${btn.offsetWidth}px`;
    indicateur.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  function afficherTotal(n) {
    if (total) total.textContent = String(n).padStart(2, '0');
    if (totalLabel) totalLabel.textContent = n > 1 ? t('projets', 'projects') : t('projet', 'project');
  }

  function appliquer(filter) {
    const visibles = [];
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !show);
      if (show) visibles.push(card);
    });
    relayout(visibles);
    afficherTotal(visibles.length);
    return visibles;
  }

  // Remonte au début de la grille si l'on filtre depuis plus bas dans la page
  function recadrer() {
    const haut = grid.getBoundingClientRect().top;
    const marge = (barre?.offsetHeight || 0) + navHauteur() + 16;
    if (haut < marge) {
      window.scrollTo({ top: window.scrollY + haut - marge, behavior: reduit ? 'auto' : 'smooth' });
    }
  }

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn || btn.classList.contains('is-active')) return;

    buttons.forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    placerIndicateur(btn);
    btn.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduit ? 'auto' : 'smooth' });

    const filter = btn.dataset.filter;
    clearTimeout(minuteur);

    if (reduit || !grid) {
      appliquer(filter);
      return;
    }

    grid.classList.remove('is-entree');
    grid.classList.add('is-sortie');
    minuteur = setTimeout(() => {
      const visibles = appliquer(filter);
      visibles.forEach((card, i) => {
        card.style.setProperty('--ordre', Math.min(i, 8));
        card.classList.add('is-visible'); // pas de second rideau après un filtre
      });
      grid.classList.remove('is-sortie');
      void grid.offsetWidth;
      grid.classList.add('is-entree');
      recadrer();
      minuteur = setTimeout(() => grid.classList.remove('is-entree'), 1500);
    }, SORTIE_MS);
  });

  // Index des départements de l'ouverture : active le filtre correspondant ;
  // la descente vers la grille est faite par initSmoothAnchors (href="#contenu")
  document.querySelectorAll('[data-filtre-lien]').forEach((lien) => {
    lien.addEventListener('click', () => {
      bar.querySelector(`button[data-filter="${lien.dataset.filtreLien}"]`)?.click();
    });
  });

  // État initial : total réel, gabarits, trait sous le filtre actif
  const visibles = cards.filter((c) => !c.classList.contains('is-hidden'));
  afficherTotal(visibles.length);
  relayout(visibles);
  placerIndicateur(actif());
  bar.classList.add('a-indicateur');
  // Les polices changent la largeur des libellés : on recale une fois chargées
  document.fonts?.ready.then(() => placerIndicateur(actif()));
  addEventListener('resize', () => placerIndicateur(actif()), { passive: true });

  if (barre) suivreBarre(barre);
}

/* Hauteur réelle de la nav fixe */
function navHauteur() {
  return document.querySelector('.nav')?.getBoundingClientRect().height || 0;
}

/* Barre collante : top = hauteur de la nav ; fond et filet quand elle colle */
function suivreBarre(barre) {
  const nav = document.querySelector('.nav');
  let attente = false;
  const verifier = () => {
    attente = false;
    const colle = window.scrollY > 0 && barre.getBoundingClientRect().top <= navHauteur() + 2;
    barre.classList.toggle('is-colle', colle);
  };
  // border-box : la nav s'affine par son padding, que la boîte de contenu ignore
  // --barre-h : les cartes se calent sous la nav ET la barre (points d'arrêt
  // du défilement intelligent, scroll-margin-top des cartes)
  const poser = () => {
    const racine = document.documentElement.style;
    racine.setProperty('--nav-h', `${navHauteur()}px`);
    racine.setProperty('--barre-h', `${barre.offsetHeight}px`);
    verifier();
  };
  poser();
  if ('ResizeObserver' in globalThis) {
    const suivi = new ResizeObserver(poser);
    if (nav) suivi.observe(nav, { box: 'border-box' });
    suivi.observe(barre, { box: 'border-box' });
  }

  addEventListener('scroll', () => {
    if (!attente) {
      attente = true;
      requestAnimationFrame(verifier);
    }
  }, { passive: true });
}

/* Même règle que tools/projets.py (gabarits) : pleine largeur pour la
   première carte, et pour la dernière si elle resterait seule sur sa ligne ;
   entre les deux, des paires qui alternent ample (7/12) et étroite (5/12).
   Une seule carte : pleine largeur ; deux : une paire. Sans ce recalcul, un
   filtre laissait un trou à côté d'une carte. --decale retarde l'entrée de
   la seconde carte d'une paire. */
function relayout(visibles) {
  const n = visibles.length;
  const pleines = new Set(n <= 2 ? [] : (n - 1) % 2 ? [0, n - 1] : [0]);
  let rang = 0;
  let paire = 0;
  visibles.forEach((card, i) => {
    let gabarit = '';
    let decale = 0;
    if (n === 1 || pleines.has(i)) {
      gabarit = 'wide';
    } else {
      if ((rang === 0) === (paire % 2 === 0)) gabarit = 'ample';
      decale = rang;
      rang += 1;
      if (rang === 2) {
        rang = 0;
        paire += 1;
      }
    }
    card.style.setProperty('--decale', decale);
    card.classList.toggle('project-card--wide', gabarit === 'wide');
    card.classList.toggle('project-card--ample', gabarit === 'ample');
  });
}

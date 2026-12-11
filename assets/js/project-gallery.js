/* GREY CONCRETE — Galerie d'une page projet (pages/projets/<slug>.html)
   La vue entrante balaie la vue en place (même « tracé technique » que les
   pictos et les cartes). Flèches, vignettes, touches ← → quand la galerie a
   le focus, glissement au doigt. Pas de défilement automatique : le visiteur
   garde la main. Sans JS, les vues s'affichent les unes sous les autres. */

const DUREE_BALAYAGE = 850;

export function initProjectGallery() {
  const galerie = document.querySelector('[data-gallery]');
  if (!galerie) return;

  const cadre = galerie.querySelector('.pgal__frame');
  const vues = [...galerie.querySelectorAll('.pgal__slide')];
  const vignettes = [...galerie.querySelectorAll('[data-gallery-go]')];
  const compteur = galerie.querySelector('[data-gallery-index]');
  galerie.classList.add('is-ready');
  if (vues.length < 2) return;

  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let enCours = null; // { vue, minuteur } du balayage en cours

  const terminer = () => {
    if (!enCours) return;
    clearTimeout(enCours.minuteur);
    vues.forEach((v) => v.classList.remove('is-active'));
    enCours.vue.classList.remove('is-over', 'sweep-ltr', 'sweep-rtl', 'is-in');
    enCours.vue.classList.add('is-active');
    enCours = null;
  };

  const afficher = (cible, sens) => {
    const suivant = (cible + vues.length) % vues.length;
    if (suivant === index) return;
    terminer();
    const vue = vues[suivant];
    index = suivant;

    compteur.textContent = String(index + 1).padStart(2, '0');
    vignettes.forEach((b, i) => {
      if (i === index) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });

    if (reduit.matches) {
      vues.forEach((v) => v.classList.toggle('is-active', v === vue));
      return;
    }
    vue.classList.add('is-over', sens >= 0 ? 'sweep-ltr' : 'sweep-rtl');
    void vue.offsetWidth; // reflow : l'état de départ du clip doit être posé
    vue.classList.add('is-in');
    enCours = { vue, minuteur: setTimeout(terminer, DUREE_BALAYAGE) };
  };

  galerie.querySelector('[data-gallery-prev]')?.addEventListener('click', () => afficher(index - 1, -1));
  galerie.querySelector('[data-gallery-next]')?.addEventListener('click', () => afficher(index + 1, 1));
  vignettes.forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.galleryGo);
      afficher(i, i >= index ? 1 : -1);
    });
  });

  galerie.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') afficher(index - 1, -1);
    else if (e.key === 'ArrowRight') afficher(index + 1, 1);
    else return;
    e.preventDefault();
  });

  // Glissement horizontal (doigt ou stylet) ; le défilement vertical reste natif
  let depart = null;
  cadre.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') depart = { x: e.clientX, y: e.clientY };
  });
  cadre.addEventListener('pointerup', (e) => {
    if (!depart) return;
    const dx = e.clientX - depart.x;
    const dy = e.clientY - depart.y;
    depart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) afficher(index + 1, 1);
      else afficher(index - 1, -1);
    }
  });
  cadre.addEventListener('pointercancel', () => { depart = null; });
}

/* Anciennes adresses de fiche (projets.html#villa-saly, liens déjà partagés) :
   redirigées vers la page du projet. */
export function initAnciensLiensProjets() {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (!slug) return;
  const carte = document.querySelector(`.project-card[data-project="${CSS.escape(slug)}"]`);
  if (carte) location.replace(carte.href);
}

/* GREY CONCRETE — Carrousels à glisser au doigt (accueil, mobile)
   Nos métiers et Nos derniers projets : sur mobile et petite tablette, les
   cartes défilent au doigt (scroll-snap CSS, responsive.css). Ce module
   suit la carte en cours : il l'éclaire (.is-active) et met à jour le
   compteur « 01 / 03 » et la barre de progression qui suivent la piste.
   Il ne fait rien tant que la piste n'est pas aimantée (ordinateur). */

function initSwipe(scroller) {
  // Les cartes sont les enfants directs, ou ceux de l'unique piste interne
  const parent = scroller.children.length === 1 ? scroller.firstElementChild : scroller;
  const items = Array.from(parent.children);
  const block = scroller.closest('section');
  const progress = block?.querySelector('[data-swipe-progress]');
  const current = progress?.querySelector('[data-swipe-current]');
  const total = progress?.querySelector('[data-swipe-total]');
  const bar = progress?.querySelector('[data-swipe-bar]');
  if (total) total.textContent = String(items.length).padStart(2, '0');
  let active = -1;

  const update = () => {
    if (getComputedStyle(scroller).scrollSnapType === 'none') {
      // Ordinateur : pas de carrousel, aucune carte « en cours »
      if (active !== -1) items.forEach((item) => item.classList.remove('is-active'));
      active = -1;
      return;
    }
    const max = scroller.scrollWidth - scroller.clientWidth;
    let index = 0;
    if (max > 1 && scroller.scrollLeft >= max - 2) {
      // Butée de fin : la dernière carte ne peut pas s'aligner à gauche
      index = items.length - 1;
    } else {
      // offsetLeft ne dépend pas du défilement : l'écart à la 1re carte
      // donne la position de chaque carte sur la piste
      const origin = items[0].offsetLeft;
      let best = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - origin - scroller.scrollLeft);
        if (d < best) {
          best = d;
          index = i;
        }
      });
    }
    if (index === active) return;
    active = index;
    items.forEach((item, i) => item.classList.toggle('is-active', i === index));
    if (current) current.textContent = String(index + 1).padStart(2, '0');
    if (bar) bar.style.setProperty('--p', ((index + 1) / items.length).toFixed(4));
  };

  let raf = 0;
  scroller.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
  }, { passive: true });
  globalThis.addEventListener('resize', update, { passive: true });
  update();
}

export function initSwipeCarousels() {
  document.querySelectorAll('[data-swipe]').forEach(initSwipe);
}

/* GREY CONCRETE — Accueil : défilé continu des derniers projets.
   Le jeu de cartes est cloné pour boucler sans couture ; le bandeau avance
   seul, ralentit au survol et se laisse tirer à la souris (avec inertie).
   Sans JS ou en motion réduite : bandeau natif à défilement manuel. */

export function initLatestSlider() {
  const slider = document.querySelector('[data-latest-slider]');
  const track = slider?.querySelector('.latest__track');
  if (!slider || !track || track.children.length === 0) return;

  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Second jeu de cartes, purement décoratif, pour la boucle infinie
  [...track.children].forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    track.appendChild(clone);
  });

  slider.classList.add('is-flowing');

  const BASE_SPEED = 0.55; // px par frame (~33 px/s)
  const HOVER_SPEED = 0.12; // au survol : presque à l'arrêt, pour lire la carte

  let period = 0; // largeur d'un jeu de cartes = point de rebouclage
  const measure = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    period = (track.scrollWidth + gap) / 2;
  };
  measure();
  globalThis.addEventListener('resize', measure);

  let offset = 0;
  let speed = BASE_SPEED;
  let targetSpeed = BASE_SPEED;
  let drift = 0; // vitesse résiduelle après un drag (inertie)
  let dragging = false;
  let visible = true;

  const render = () => {
    if (visible) {
      if (!dragging) {
        speed += (targetSpeed - speed) * 0.08;
        offset += speed + drift;
        drift *= 0.94;
      }
      offset = ((offset % period) + period) % period;
      track.style.transform = `translateX(${(-offset).toFixed(2)}px)`;
    }
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  // Économie : le bandeau ne tourne que lorsqu'il est à l'écran
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(slider);

  slider.addEventListener('pointerenter', () => { targetSpeed = HOVER_SPEED; });
  slider.addEventListener('pointerleave', () => { targetSpeed = BASE_SPEED; });

  // Drag à la souris / au doigt ; un vrai déplacement neutralise le clic
  let startX = 0;
  let startOffset = 0;
  let lastX = 0;
  let moved = false;

  slider.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    startX = e.clientX;
    lastX = e.clientX;
    startOffset = offset;
    drift = 0;
    slider.classList.add('is-dragging');
  });

  slider.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    offset = startOffset - (e.clientX - startX);
    drift = (lastX - e.clientX) * 0.6; // vitesse instantanée → inertie au lâcher
    lastX = e.clientX;
    if (!moved && Math.abs(e.clientX - startX) > 8) {
      moved = true;
      // Capturé seulement une fois le drag avéré : un simple clic sur une
      // carte doit rester un clic
      slider.setPointerCapture(e.pointerId);
    }
  });

  const endDrag = () => {
    dragging = false;
    slider.classList.remove('is-dragging');
  };
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);

  slider.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);
}

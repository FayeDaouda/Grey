/* GREY CONCRETE — Accueil : défilé continu des derniers projets (ordinateur).
   Le jeu de cartes est cloné pour boucler sans couture ; le bandeau avance
   seul, ralentit au survol, se laisse tirer à la souris ou au doigt (avec
   inertie, puis une pause avant de repartir) et s'arrête sur la carte qui
   reçoit le focus clavier.
   Sans JS ou en motion réduite : bandeau natif à défilement manuel. */

export function initLatestSlider() {
  const slider = document.querySelector('[data-latest-slider]');
  const track = slider?.querySelector('.latest__track');
  if (!slider || !track || track.children.length === 0) return;

  // Écran tactile : pas de survol, donc la transition filaire → photo se
  // joue d'elle-même quand la carte arrive à l'écran (.is-inview)
  const touch = globalThis.matchMedia('(hover: none)').matches;

  // Mobile et petite tablette : carrousel natif à glisser au doigt, carte
  // par carte (assets/js/swipe-carousel.js éclaire la carte en cours)
  if (globalThis.matchMedia('(max-width: 900px)').matches) return;

  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (touch) revealOnView(track);
    return;
  }

  // Second jeu de cartes, purement décoratif, pour la boucle infinie
  const originals = [...track.children];
  originals.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    clone.querySelectorAll('a, button').forEach((el) => { el.tabIndex = -1; });
    track.appendChild(clone);
  });
  const firstClone = track.children[originals.length];

  slider.classList.add('is-flowing');
  if (touch) revealOnView(track);

  const BASE_SPEED = 0.55; // px par frame (~33 px/s)
  const HOVER_SPEED = 0.12; // au survol : presque à l'arrêt, pour lire la carte
  const RESUME_DELAY = 2500; // après un glissé : pause avant de repartir

  /* Longueur d'un tour = écart réel entre la 1re carte et son clone.
     (Déduire ce tour de scrollWidth / 2 comptait la marge intérieure de la
     piste : la boucle sautait d'autant à chaque passage.) */
  let period = 0;
  const measure = () => {
    period = firstClone.offsetLeft - originals[0].offsetLeft;
  };
  measure();
  new ResizeObserver(measure).observe(track);

  let offset = 0;
  let speed = BASE_SPEED;
  let targetSpeed = BASE_SPEED;
  let drift = 0; // vitesse résiduelle après un glissé (inertie)
  let dragging = false;
  let visible = true;
  let hovering = false;
  let paused = false;
  let resumeTimer = null;

  const cruise = () => (paused ? 0 : hovering ? HOVER_SPEED : BASE_SPEED);
  const updateSpeed = () => { targetSpeed = cruise(); };

  // Après une action du visiteur, le bandeau attend avant de repartir —
  // il ne repart jamais aussitôt à contre-sens de son geste
  const pauseThenResume = () => {
    paused = true;
    updateSpeed();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      paused = false;
      updateSpeed();
    }, RESUME_DELAY);
  };

  const render = () => {
    if (visible && period > 0) {
      if (!dragging) {
        speed += (targetSpeed - speed) * 0.08;
        offset += speed + drift;
        drift *= 0.94;
        if (Math.abs(drift) < 0.01) drift = 0;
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

  // Survol à la souris uniquement : un doigt posé n'est pas un survol
  slider.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
    updateSpeed();
  });
  slider.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = false;
    updateSpeed();
  });

  // Glissé à la souris / au doigt ; un vrai déplacement neutralise le clic
  let startX = 0;
  let startOffset = 0;
  let lastX = 0;
  let lastT = 0;
  let moved = false;

  slider.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    lastX = e.clientX;
    lastT = e.timeStamp;
    startOffset = offset;
    drift = 0;
    speed = 0;
    slider.classList.add('is-dragging');
  });

  slider.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    offset = startOffset - (e.clientX - startX);
    // Vitesse du doigt en px par frame (16,7 ms) → inertie au lâcher
    const dt = Math.max(e.timeStamp - lastT, 1);
    drift = ((lastX - e.clientX) / dt) * 16.7;
    lastX = e.clientX;
    lastT = e.timeStamp;
    if (!moved && Math.abs(e.clientX - startX) > 8) {
      moved = true;
      // Capturé seulement une fois le glissé avéré : un simple clic sur une
      // carte doit rester un clic
      slider.setPointerCapture(e.pointerId);
    }
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    slider.classList.remove('is-dragging');
    // Doigt immobile avant le lâcher : pas d'élan
    if (e.timeStamp - lastT > 80) drift = 0;
    if (moved) pauseThenResume();
  };
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', () => {
    // Défilement vertical de la page repris par le navigateur : on rend la main
    dragging = false;
    slider.classList.remove('is-dragging');
    drift = 0;
    if (moved) pauseThenResume();
  });

  slider.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);

  // Clavier : la carte qui prend le focus est amenée au centre et le
  // bandeau s'arrête le temps de la lecture
  slider.addEventListener('focusin', (e) => {
    const card = e.target.closest('.latest-card');
    if (!card) return;
    slider.scrollLeft = 0; // le navigateur a pu faire défiler le conteneur
    offset = card.offsetLeft - (slider.clientWidth - card.offsetWidth) / 2;
    speed = 0;
    drift = 0;
    paused = true;
    updateSpeed();
    clearTimeout(resumeTimer);
  });
  slider.addEventListener('focusout', (e) => {
    if (slider.contains(e.relatedTarget)) return;
    pauseThenResume();
  });
}

/* Pose .is-inview sur chaque carte (originaux et clones) dès qu'elle est
   bien visible ; la classe reste ensuite : la photo est révélée une fois
   pour toutes. */
function revealOnView(track) {
  const cards = track.querySelectorAll('.latest-card');
  if (!('IntersectionObserver' in globalThis)) {
    cards.forEach((card) => card.classList.add('is-inview'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-inview');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  cards.forEach((card) => observer.observe(card));
}

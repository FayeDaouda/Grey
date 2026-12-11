/* GREY CONCRETE — Carrousel horizontal "vitrine" en profondeur (piliers,
   équipe sur mobile) : avance seul, par intervalle, tant que le visiteur
   n'a pas pris la main. Boucle à sens unique — jamais de retour visible
   vers la première carte : le premier jeu de cartes est cloné et ajouté à
   la suite ; une fois la piste posée sur ce clone (visuellement identique
   à l'original), on revient silencieusement (sans animation) sur le vrai
   premier élément.

   Le défilement est piloté à la main (requestAnimationFrame + easing) plutôt
   que scrollIntoView natif : durée et courbe maîtrisées pour un mouvement
   lent et élégant. La carte cible passe en .is-active dès le départ du
   mouvement (pas à l'arrivée) — l'effet de profondeur (components.css :
   scale/rotateY/translateZ sur .is-active/.is-prev/.is-next) et le
   glissement se jouent ensemble, pas l'un après l'autre.

   Un vrai geste (doigt, souris, molette) coupe l'auto-avance pour de bon —
   jamais de lutte contre une navigation manuelle. No-op sur les grilles
   desktop (le conteneur n'y défile pas). */

const SCROLL_DURATION_MS = 1400;

// Départ et arrivée très progressifs (quint plutôt que cubic) : le
// mouvement se pose en douceur au lieu de freiner sec en fin de course
function easeInOutQuint(t) {
  return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
}

// signal.cancelled : posé dès que le visiteur touche la piste — l'animation
// s'interrompt net au lieu de lutter contre son doigt jusqu'à la fin
function animateScrollTo(track, targetLeft, signal = {}) {
  return new Promise((resolve) => {
    const startLeft = track.scrollLeft;
    const delta = targetLeft - startLeft;
    if (Math.abs(delta) < 1) {
      resolve();
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      if (signal.cancelled) {
        resolve();
        return;
      }
      const progress = Math.min((now - startTime) / SCROLL_DURATION_MS, 1);
      track.scrollLeft = startLeft + delta * easeInOutQuint(progress);
      if (progress < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

function closestIndex(track, items) {
  let best = 0;
  let bestDist = Infinity;
  items.forEach((el, i) => {
    const d = Math.abs(el.offsetLeft - track.scrollLeft);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

// Positionne la carte active, plus la voisine avant/après (visibles
// inclinées en profondeur) — modulo sur tout le tableau (originaux + clones)
// pour que "prev" reste toujours valide, même à l'index 0
function markPositions(items, i) {
  const n = items.length;
  const prev = (i - 1 + n) % n;
  const next = (i + 1) % n;
  items.forEach((el, idx) => {
    el.classList.remove('is-active', 'is-prev', 'is-next');
    if (idx === i) el.classList.add('is-active');
    else if (idx === prev) el.classList.add('is-prev');
    else if (idx === next) el.classList.add('is-next');
  });
}

export function initAutoCarousel() {
  const tracks = document.querySelectorAll('[data-auto-carousel]');
  if (!tracks.length) return;

  const reduced = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;

  tracks.forEach((track) => {
    const originals = Array.from(track.children);
    if (originals.length < 2) return;
    // Rien à faire défiler (grille desktop) : no-op, pas de clones inutiles
    if (track.scrollWidth <= track.clientWidth + 1) return;

    const total = originals.length;

    // Boucle à sens unique : un second jeu, cloné, prolonge la piste
    originals.forEach((el) => {
      const clone = el.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a, button').forEach((n) => n.setAttribute('tabindex', '-1'));
      if (clone.matches('a, button')) clone.setAttribute('tabindex', '-1');
      track.appendChild(clone);
    });

    const items = Array.from(track.children);
    markPositions(items, 0);

    // Après un swipe manuel (pas d'animation pilotée en cours), on remet à
    // jour la carte active et on gère le rebouclage sur le clone
    let manualPending = false;
    const settleManual = () => {
      if (!manualPending) return;
      manualPending = false;
      const i = closestIndex(track, items);
      if (i >= total) {
        track.scrollLeft = items[i - total].offsetLeft;
        markPositions(items, i - total);
      } else {
        markPositions(items, i);
      }
    };
    track.addEventListener('pointerdown', () => {
      manualPending = true;
    });
    // Fin de défilement : scrollend quand il existe, sinon (Safari) une
    // pause de 160 ms sans événement scroll en tient lieu
    if ('onscrollend' in globalThis) {
      track.addEventListener('scrollend', settleManual);
    } else {
      let idle = null;
      track.addEventListener('scroll', () => {
        if (!manualPending) return;
        clearTimeout(idle);
        idle = setTimeout(settleManual, 160);
      }, { passive: true });
    }

    let stopped = reduced;
    let timer = null;
    let visible = false;
    let animation = { cancelled: false };

    const advance = async () => {
      const i = closestIndex(track, items);
      const next = i + 1;
      markPositions(items, next);
      animation = { cancelled: false };
      await animateScrollTo(track, items[next].offsetLeft, animation);
      if (animation.cancelled) return;
      if (next >= total) {
        track.scrollLeft = items[next - total].offsetLeft;
        markPositions(items, next - total);
      }
    };

    const start = () => {
      if (stopped || timer) return;
      timer = setInterval(advance, Number(track.dataset.autoCarousel) || 3500);
    };

    const pause = () => {
      clearInterval(timer);
      timer = null;
    };

    const stop = () => {
      stopped = true;
      animation.cancelled = true;
      pause();
    };

    track.addEventListener('pointerdown', stop, { once: true });
    track.addEventListener('touchstart', stop, { once: true, passive: true });
    track.addEventListener('wheel', stop, { once: true, passive: true });
    // Navigation clavier dans la piste : le visiteur a pris la main
    track.addEventListener('focusin', stop, { once: true });

    if (reduced) return;

    // Ne joue (et ne consomme des cycles) que pendant que la piste est réellement
    // à l'écran — le compte à rebours démarre quand le visiteur y arrive, pas avant
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible) start();
          else pause();
        });
      },
      { threshold: 0.6 }
    );
    sectionObserver.observe(track);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
      else if (visible) start();
    });
  });
}

/* GREY CONCRETE — Reveal au scroll & micro-interactions */

export function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in globalThis)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const onEntries = (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  };
  const observer = new IntersectionObserver(onEntries, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  /* Sections plein écran : l'écran entier est la scène (l'entrée y est déjà
     calée sur .is-current) — sans marge basse, sinon un élément posé tout en
     bas (bandeau des partenaires sur mobile) n'apparaît jamais */
  const snapObserver = new IntersectionObserver(onEntries, { threshold: 0.15 });

  items.forEach((item, i) => {
    const group = item.closest('[data-reveal-group]');
    if (group) {
      item.style.setProperty('--reveal-index', i % 8);
    }
    (item.closest('[data-snap-section]') ? snapObserver : observer).observe(item);
  });
}

export function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const rafIds = new WeakMap();
  const format = (n) => n.toLocaleString('fr-FR'); // 45000 → « 45 000 »

  const animate = (el) => {
    const target = parseInt(el.dataset.countTo, 10) || 0;

    if (reduceMotion) {
      el.textContent = format(target);
      return;
    }

    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out : démarre vite, ralentit sur les derniers chiffres
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(Math.round(eased * target));
      if (progress < 1) rafIds.set(el, requestAnimationFrame(tick));
    };

    rafIds.set(el, requestAnimationFrame(tick));
  };

  // Remise à zéro quand le compteur quitte l'écran, pour rejouer au prochain passage
  const reset = (el) => {
    cancelAnimationFrame(rafIds.get(el));
    el.textContent = '0';
  };

  if (!('IntersectionObserver' in globalThis)) {
    counters.forEach((el) => {
      el.textContent = format(parseInt(el.dataset.countTo, 10) || 0);
    });
    return;
  }

  /* Dans une section snap, le contenu reste masqué tant que .is-current
     n'est pas posée (voir animations.css) : on cale le comptage sur cette
     classe, sinon il se joue en coulisses pendant la transition de scroll
     et le visiteur ne voit que le "60" final figé. */
  const snapCounters = new Map();
  const freeCounters = [];
  counters.forEach((el) => {
    const section = el.closest('[data-snap-section]');
    if (section) {
      if (!snapCounters.has(section)) snapCounters.set(section, []);
      snapCounters.get(section).push(el);
    } else {
      freeCounters.push(el);
    }
  });

  snapCounters.forEach((els, section) => {
    let wasCurrent = section.classList.contains('is-current');
    if (wasCurrent) els.forEach(animate);
    const watcher = new MutationObserver(() => {
      const isCurrent = section.classList.contains('is-current');
      if (isCurrent === wasCurrent) return;
      wasCurrent = isCurrent;
      els.forEach(isCurrent ? animate : reset);
    });
    watcher.observe(section, { attributes: true, attributeFilter: ['class'] });
  });

  if (freeCounters.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) animate(entry.target);
          else reset(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    freeCounters.forEach((el) => observer.observe(el));
  }
}

/* Parallaxe douce : l'image glisse lentement dans son cadre pendant le
   défilement. S'applique aux <figure data-parallax> contenant une <img> ;
   l'image est légèrement surdimensionnée (scale 1.12) pour que le
   déplacement (±5%) ne découvre jamais les bords. */
export function initParallax() {
  const frames = document.querySelectorAll('[data-parallax]');
  if (!frames.length) return;
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const items = Array.from(frames)
    .map((frame) => ({ frame, img: frame.querySelector('img') }))
    .filter((item) => item.img);

  items.forEach(({ img }) => {
    img.style.transform = 'scale(1.12)';
    img.style.willChange = 'transform';
  });

  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = globalThis.innerHeight;
    items.forEach(({ frame, img }) => {
      const r = frame.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      // Progression de -1 (cadre en bas d'écran) à +1 (cadre en haut)
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      img.style.transform = `translateY(${(-p * 5).toFixed(2)}%) scale(1.12)`;
    });
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  globalThis.addEventListener('scroll', onScroll, { passive: true });
  globalThis.addEventListener('resize', onScroll, { passive: true });
  update();
}

export function initScrollCue() {
  document.querySelectorAll('[data-scroll-cue]').forEach((cue) => {
    // Vers le bloc suivant (calé sur son haut), à défaut un écran plus bas
    cue.addEventListener('click', () => {
      const next = cue.closest('section, header')?.nextElementSibling;
      if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else globalThis.scrollBy({ top: globalThis.innerHeight, behavior: 'smooth' });
    });
  });

  // « Haut de page » (pied de page) : remontée douce, puis le clavier
  // reprend au début du contenu
  document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const reduce = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
      globalThis.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      document.querySelector('main')?.focus({ preventScroll: true });
    });
  });
}

export function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Cible focalisable (ex. <main tabindex="-1"> du lien « Aller au
      // contenu ») : le clavier reprend à partir d'elle
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    });
  });
}

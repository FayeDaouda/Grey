/* GREY CONCRETE — Un scroll = une section (hero → statement, etc.)
   Le CSS scroll-snap-type gère le calage natif ; ce module garantit qu'un
   simple geste de molette/trackpad suffit à faire basculer d'une section
   plein écran à la suivante, sans attendre qu'il franchisse la moitié de
   l'écran (comportement par défaut du snap CSS seul). */

/* Marque la section plein écran actuellement à l'écran avec .is-current.
   Le contenu (data-reveal, tracé des icônes...) attend cette classe avant
   de se révéler, pour ne pas démarrer en plein milieu de la transition. */
function initCurrentSectionTracking(sections) {
  /* On mesure la part du VIEWPORT couverte par la section (et non la part de
     la section visible) : une section plus haute que l'écran — footer sur
     petit viewport — ne serait sinon jamais "vue à 85%" et resterait cachée. */
  const steps = Array.from({ length: 21 }, (_, i) => i / 20);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const covered = entry.intersectionRect.height >= globalThis.innerHeight * 0.85;
        entry.target.classList.toggle('is-current', entry.isIntersecting && covered);
      });
    },
    { threshold: steps }
  );
  sections.forEach((el) => observer.observe(el));
}

export function initSectionSnap() {
  const sections = Array.from(document.querySelectorAll('[data-snap-section]'));
  if (sections.length < 2) return;

  initCurrentSectionTracking(sections);

  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let isAnimating = false;
  let unlockTimer = null;

  const currentIndex = () => {
    const y = globalThis.scrollY + globalThis.innerHeight / 2;
    let idx = 0;
    sections.forEach((el, i) => {
      if (el.offsetTop <= y) idx = i;
    });
    return idx;
  };

  const goTo = (index) => {
    const target = sections[index];
    if (!target) return;
    isAnimating = true;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(() => {
      isAnimating = false;
    }, 900);
  };

  globalThis.addEventListener('wheel', (e) => {
    if (isAnimating) {
      e.preventDefault();
      return;
    }
    if (Math.abs(e.deltaY) < 12) return;

    const idx = currentIndex();
    const next = e.deltaY > 0 ? idx + 1 : idx - 1;
    if (next < 0 || next >= sections.length) return;

    e.preventDefault();
    goTo(next);
  }, { passive: false });
}

/* GREY CONCRETE — Accueil : suivi des sections plein écran (scène en cours,
   profondeur, sens du défilement) et repères de fin des sections trop
   hautes pour le snap tactile. Le saut d'une section à l'autre est fait par
   assets/js/scroll-intelligent.js (ordinateur) et le snap CSS (tactile). */

/* Suivi des sections plein écran, recalculé à chaque image de défilement.

   1. .is-current marque les sections « en scène ». Le contenu (data-reveal,
      lignes de titre, tracés...) attend cette classe pour entrer, et
      retrouve son état de départ quand elle disparaît. Hystérésis, pour que
      l'enchaînement ne passe jamais par un écran vide :
      - entrée dès que la section couvre la moitié de l'écran : l'animation
        démarre pendant le glissement, et non une fois la section posée ;
      - sortie seulement quand la section a complètement quitté l'écran :
        le bloc qui s'en va reste lisible pendant que le suivant le recouvre,
        et son contenu ne se « réinitialise » jamais sous les yeux.
      La part couverte se mesure sur le plus petit de (viewport, section) :
      une section plus haute (footer sur mobile) ou plus courte que l'écran
      doit pouvoir atteindre le seuil.
      (Un IntersectionObserver ne suffisait pas : deux sections bord à bord
      ne déclenchent aucun évènement, l'ancienne restait « en scène ».)

   2. Profondeur : pendant le glissement, le contenu de la section qui part
      prend du retard sur son fond, recule et s'éteint, tandis que la
      suivante monte par-dessus. --d vaut 0 quand la section remplit
      l'écran, tend vers -1 quand elle sort par le haut, vers 1 quand elle
      est sous l'écran (même effet, inversé, pour celle qui arrive). Une
      section plus haute que l'écran reste à 0 tant qu'on la parcourt.

   3. Sens du défilement, noté sur <html> (.defile-haut) : en remontant, le
      contenu entre par le haut au lieu du bas (animations.css). */
function initSectionTracking(sections) {
  const root = document.documentElement;
  const reduit = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
  let lastY = globalThis.scrollY;
  let frame = 0;

  const update = () => {
    frame = 0;
    const y = globalThis.scrollY;
    if (Math.abs(y - lastY) > 2) {
      root.classList.toggle('defile-haut', y < lastY);
      lastY = y;
    }
    const vh = globalThis.innerHeight;
    sections.forEach((el) => {
      const r = el.getBoundingClientRect();

      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible < 2) el.classList.remove('is-current');
      else if (visible >= Math.min(vh, r.height) * 0.5) el.classList.add('is-current');

      if (reduit.matches) return;
      let d = 0;
      if (r.top > 0) d = r.top / vh;
      else if (r.bottom < vh) d = -(vh - r.bottom) / vh;
      const value = Math.max(-1, Math.min(1, d)).toFixed(3);
      if (el.dataset.profondeur !== value) {
        el.dataset.profondeur = value;
        el.style.setProperty('--d', value);
        el.style.setProperty('--ad', Math.abs(value).toFixed(3));
      }
    });
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  globalThis.addEventListener('scroll', schedule, { passive: true });
  globalThis.addEventListener('resize', schedule);
  update();
}

/* Scènes hors défilement par sections ([data-scene], ex. « Notre vision »
   du Cabinet) : même règle d'entrée/sortie que les sections de l'accueil
   (.is-current dès la moitié de l'écran couverte, retirée une fois sortie),
   sans le saut section par section ni la profondeur. */
export function initScenes() {
  const scenes = Array.from(document.querySelectorAll('[data-scene]'));
  if (!scenes.length) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = globalThis.innerHeight;
    scenes.forEach((el) => {
      const r = el.getBoundingClientRect();
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible < 2) el.classList.remove('is-current');
      else if (visible >= Math.min(vh, r.height) * 0.5) el.classList.add('is-current');
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  globalThis.addEventListener('scroll', schedule, { passive: true });
  globalThis.addEventListener('resize', schedule);
  update();
}

export function initSectionSnap() {
  const sections = Array.from(document.querySelectorAll('[data-snap-section]'));
  if (sections.length < 2) return;

  initSectionTracking(sections);

  // Le saut section par section est fait par le défilement intelligent
  // commun (assets/js/scroll-intelligent.js) sur ordinateur, et par le
  // snap CSS sur écran tactile.
}

/* Pages calées section par section (accueil ; pages internes sur écran tactile) : une
   section plus haute que l'écran n'offrait qu'un point d'arrêt, son haut.
   Un glissé un peu appuyé sautait donc directement à la section suivante et
   le bas de la section n'était jamais vu (ex. la valeur « Mission » sur
   mobile). On pose un repère invisible au pied de chaque section trop haute,
   calé en bas d'écran : le défilement s'y arrête avant de passer à la suite.
   Recalculé au redimensionnement (rotation, barre d'adresse). */
export function initSnapEnds() {
  const root = document.documentElement;
  const sections = Array.from(document.querySelectorAll(
    'main > section, main > header, main > div, main > article, body > section, body > header, body > footer, main ~ footer, [data-stop]'
  ));
  if (sections.length === 0) return;

  const update = () => {
    const snapActif = getComputedStyle(root).scrollSnapType !== 'none';
    sections.forEach((section) => {
      let repere = section.querySelector(':scope > .snap-fin');
      const aligne = getComputedStyle(section).scrollSnapAlign;
      const tropHaute = section.offsetHeight > globalThis.innerHeight + 8;
      if (snapActif && aligne !== 'none' && tropHaute) {
        if (!repere) {
          repere = document.createElement('span');
          repere.className = 'snap-fin';
          repere.setAttribute('aria-hidden', 'true');
          section.append(repere);
        }
        if (getComputedStyle(section).position === 'static') section.classList.add('snap-relatif');
      } else if (repere) {
        repere.remove();
      }
    });
  };

  update();
  let timer = null;
  globalThis.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(update, 200);
  });
  globalThis.addEventListener('load', update, { once: true });
}

/* GREY CONCRETE — Page Services : les trois départements.

   1. Département actif : son image monte dans le visuel fixe, son numéro et
      son nom prennent la place des précédents, son texte s'allume. Le rail
      se remplit pendant l'arrivée du département (--p, de 0 à 1).

   2. Défilement calé (grand écran) : chaque département occupe un écran et
      sert de point d'arrêt au défilement intelligent commun ; le département
      visé s'allume dès le début de la glissade. */

export function initDepartements() {
  const section = document.querySelector('[data-depts]');
  if (!section) return;

  const articles = [...section.querySelectorAll('[data-dept]')];
  const images = [...section.querySelectorAll('[data-dept-img]')];
  const nums = [...section.querySelectorAll('[data-dept-num]')];
  const noms = [...section.querySelectorAll('[data-dept-nom]')];
  const rails = [...section.querySelectorAll('[data-dept-rail]')];
  let actif = 0;
  let glissade = false; // pendant une glissade, l'actif est déjà fixé

  function activer(index) {
    if (index === actif && articles[index].classList.contains('is-actif')) return;
    actif = index;
    articles.forEach((a, i) => a.classList.toggle('is-actif', i === index));
    // Rideaux empilés : toutes les images jusqu'à l'active sont levées
    images.forEach((img, i) => img.classList.toggle('is-montee', i <= index));
    // L'image suivante se charge avant que son rideau ne monte
    if (images[index + 1]) images[index + 1].loading = 'eager';
    [nums, noms].forEach((liste) => liste.forEach((el, i) => {
      el.classList.toggle('is-actif', i === index);
      el.classList.toggle('is-passe', i < index);
    }));
  }

  // Défilement libre (clavier hors bloc, barre, tactile) : le département
  // qui croise la ligne médiane de l'écran devient actif
  const observer = new IntersectionObserver((entrees) => {
    if (glissade) return;
    entrees.forEach((e) => {
      if (e.isIntersecting) activer(articles.indexOf(e.target));
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  articles.forEach((a) => observer.observe(a));

  // Progression de lecture de chaque département sur le rail
  let attente = false;
  const mesurer = () => {
    attente = false;
    const milieu = innerHeight / 2;
    articles.forEach((a, i) => {
      const r = a.getBoundingClientRect();
      // Plein quand le département est posé (son milieu au milieu de l'écran)
      const p = Math.min(1, Math.max(0, (milieu - r.top) / (r.height / 2)));
      rails[i]?.style.setProperty('--p', p.toFixed(3));
    });
  };
  addEventListener('scroll', () => {
    if (!attente) {
      attente = true;
      requestAnimationFrame(mesurer);
    }
  }, { passive: true });
  addEventListener('resize', mesurer, { passive: true });
  mesurer();

  images[0].loading = 'eager';

  /* --- Défilement calé ------------------------------------------------------
     Les glissades viennent du défilement intelligent commun
     (assets/js/scroll-intelligent.js : chaque département est un point
     d'arrêt [data-stop]). Le département visé s'allume dès le début du
     geste, sans attendre qu'il croise le milieu de l'écran. */
  document.addEventListener('gc:glissade', (e) => {
    const index = articles.findIndex((a) => Math.abs(a.getBoundingClientRect().top + scrollY - e.detail.y) < 4);
    if (index === -1) return;
    glissade = true;
    activer(index);
  });
  document.addEventListener('gc:glissade-fin', () => {
    glissade = false;
  });
}

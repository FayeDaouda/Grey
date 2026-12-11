/* GREY CONCRETE — Page Services : la frise de la méthode sur mobile.
   La frise est verticale : sa ligne se remplit au fil du défilement (--p) et
   chaque étape s'allume quand la ligne l'atteint (.is-atteinte). Sur grand
   écran, la frise est horizontale et tracée à l'arrivée du bloc, en CSS
   seul (scène [data-scene], animations.css) : ce module n'y fait rien. */

export function initMethode() {
  const liste = document.querySelector('[data-methode]');
  if (!liste) return;

  const etapes = [...liste.querySelectorAll('.sv-etape')];
  const mobile = matchMedia('(max-width: 900px)');
  let attente = false;

  const mesurer = () => {
    attente = false;
    if (!mobile.matches) return;
    const r = liste.getBoundingClientRect();
    // La ligne suit un point de lecture situé aux deux tiers de l'écran
    const lecture = innerHeight * 0.66;
    const p = Math.min(1, Math.max(0, (lecture - r.top) / r.height));
    liste.style.setProperty('--p', p.toFixed(3));
    etapes.forEach((etape) => {
      const haut = etape.getBoundingClientRect().top;
      etape.classList.toggle('is-atteinte', haut < lecture);
    });
  };

  const planifier = () => {
    if (!attente) {
      attente = true;
      requestAnimationFrame(mesurer);
    }
  };
  addEventListener('scroll', planifier, { passive: true });
  addEventListener('resize', planifier, { passive: true });
  mesurer();
}

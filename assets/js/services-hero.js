/* GREY CONCRETE — Ouverture de la page Services : le triptyque des
   départements. Le panneau survolé (ou atteint au clavier) s'ouvre ; il reste
   ouvert quand la souris quitte le triptyque, pour ne pas faire clignoter
   la composition. */

export function initTriptyque() {
  const triptyque = document.querySelector('.sv-hero__triptyque');
  if (!triptyque) return;

  const panneaux = [...triptyque.querySelectorAll('.sv-hero__panneau')];
  const ouvrir = (cible) => panneaux.forEach((p) => p.classList.toggle('is-ouvert', p === cible));

  panneaux.forEach((panneau) => {
    panneau.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') ouvrir(panneau);
    });
    panneau.addEventListener('focus', () => ouvrir(panneau));
  });
}

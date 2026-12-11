/* GREY CONCRETE — Bouton WhatsApp flottant
   Visible une fois le premier écran passé (le hero reste dégagé) ; masqué
   quand la barre finale du pied de page est à l'écran, pour ne pas couvrir
   les liens légaux. Sans JS, le bouton reste simplement affiché. */

export function initWhatsApp() {
  const bouton = document.querySelector('.wa');
  if (!bouton) return;

  let auPied = false;

  const maj = () => {
    const passeHero = globalThis.scrollY > globalThis.innerHeight * 0.4;
    bouton.classList.toggle('is-visible', passeHero && !auPied);
  };

  const pied = document.querySelector('.footer__bottom');
  if (pied && 'IntersectionObserver' in globalThis) {
    new IntersectionObserver(([entree]) => {
      auPied = entree.isIntersecting;
      maj();
    }).observe(pied);
  }

  globalThis.addEventListener('scroll', maj, { passive: true });
  globalThis.addEventListener('resize', maj, { passive: true });
  maj();
}

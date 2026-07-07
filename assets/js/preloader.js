/* GREY CONCRETE — Préloader : la perspective du bâtiment se dessine trait
   par trait (CSS), puis on déclenche la séquence hero une fois le tracé
   terminé. Le tracé se termine à ~3.7s (voir les --d/--dur du SVG).

   La séquence ne joue qu'au PREMIER chargement du site : au retour sur
   l'accueil dans la même session (clic sur le logo ou "Accueil"), le hero
   s'affiche directement (body.is-instant coupe les transitions d'entrée). */

const BUILDING_DRAW_DURATION_MS = 4000;
const SESSION_KEY = 'gc-intro-vue';

export function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  const reveal = () => {
    preloader.classList.add('is-done');
    document.body.classList.add('is-loaded');
  };

  // sessionStorage peut être bloqué (navigation privée stricte) : dans le
  // doute, on rejoue la séquence plutôt que de planter
  let introDejaVue = false;
  try {
    introDejaVue = globalThis.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch { /* stockage indisponible */ }

  const reduced = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || introDejaVue) {
    document.body.classList.add('is-instant');
    reveal();
    return;
  }

  try {
    globalThis.sessionStorage.setItem(SESSION_KEY, '1');
  } catch { /* stockage indisponible */ }

  globalThis.setTimeout(reveal, BUILDING_DRAW_DURATION_MS);
}

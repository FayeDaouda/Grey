/* GREY CONCRETE — Défilement intelligent.

   Accueil et pages internes (body.page-flow).

   Ordinateur (molette, trackpad, clavier) : un geste = le bloc suivant,
   jamais deux : rien n'est sauté.
   Chaque bloc de la page (ouverture, sections, pied de page, et tout
   élément [data-stop], comme les départements de Nos services, et chaque
   enfant d'un [data-stops], comme les rangées de la grille des projets)
   offre un point d'arrêt à son haut, moins son scroll-margin-top ; un bloc plus haut que l'écran en offre un
   second, calé sur son bas, pour que sa fin soit toujours vue avant de
   passer à la suite. Un geste mène au point d'arrêt suivant par une
   glissade à courbe maîtrisée (pas le défilement natif, dont la durée
   varie). Au milieu d'un très long bloc, chaque geste avance d'un écran
   (moins un recouvrement) : rien n'est jamais sauté.

   Mobile et tablette (tactile) : le snap CSS natif s'en charge
   (responsive.css), l'inertie du doigt reste celle du système. Ce module
   ne fait rien sur un écran tactile, en mouvement réduit, ni sur les pages
   marquées [data-scroll-libre] (textes légaux).

   Les autres modules suivent les glissades par deux évènements sur
   document : « gc:glissade » ({ detail: { y } }) au départ, avec la position
   visée, puis « gc:glissade-fin ». */

const DUREE_MAX = 1000;      // ms, pour une glissade d'un écran ou plus
const SILENCE_MS = 320;      // calme exigé avant un nouveau geste (fin de l'élan du trackpad)
const SEUIL_MOLETTE = 10;    // en dessous : micro-mouvement, ignoré
const PAS_MIN = 0.1;         // fraction d'écran : point d'arrêt trop proche, sauté
const PORTEE = 1.1;          // fraction d'écran : point d'arrêt plus loin = long bloc
const PAGE = 0.8;            // fraction d'écran parcourue par geste dans un long bloc

const BLOCS = [
  'body > header',
  'body > section',
  'body > footer',
  'body > main > header',
  'body > main > section',
  'body > main > div',
  'body > main > article',
  'body > main > footer',
  '[data-stop]',
  '[data-stops] > *', // chaque enfant : ex. les cartes de la grille des projets
].join(', ');

const courbe = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export function initScrollIntelligent() {
  const body = document.body;
  const concernee = body.classList.contains('page-flow') || document.querySelector('[data-snap-section]');
  if (!concernee || body.hasAttribute('data-scroll-libre')) return;

  const tactile = matchMedia('(hover: none) and (pointer: coarse)');
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const actif = () => !tactile.matches && !reduit.matches
    // Menu ou fenêtre modale ouverts : la page est figée
    && body.style.overflow !== 'hidden';

  let glissade = false;
  let finGlissade = true;
  let dernierGeste = 0;
  let minuteur = null;

  /* Points d'arrêt, recalculés à chaque geste : la page change de hauteur
     (filtres des projets, FAQ dépliée, images chargées). */
  function pointsDArret() {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const points = [0, max];
    document.querySelectorAll(BLOCS).forEach((el) => {
      if (!el.offsetHeight || el.closest('[hidden]')) return;
      const position = getComputedStyle(el).position;
      if (position === 'fixed' || position === 'absolute') return; // calques, préchargeur
      const marge = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const haut = Math.round(el.getBoundingClientRect().top + scrollY - marge);
      points.push(haut);
      if (el.offsetHeight > vh + 8) points.push(haut + el.offsetHeight - vh);
    });
    return [...new Set(points.map((p) => Math.max(0, Math.min(max, p))))].sort((a, b) => a - b);
  }

  // Position visée par un geste, ou null pour laisser le défilement natif
  function cible(versLeBas) {
    const y = scrollY;
    const vh = innerHeight;
    const pas = Math.max(4, vh * PAS_MIN);
    const points = pointsDArret();
    const t = versLeBas
      ? points.find((p) => p > y + pas)
      : points.findLast((p) => p < y - pas);
    if (t === undefined) return null; // bout de la page
    // Très long bloc (méthode, grille) : on l'avance d'un écran à la fois,
    // avec un recouvrement pour garder le fil de la lecture
    if (Math.abs(t - y) > vh * PORTEE) return Math.round(versLeBas ? y + vh * PAGE : y - vh * PAGE);
    return t;
  }

  function glisserVers(y) {
    const depart = scrollY;
    const ecart = y - depart;
    if (Math.abs(ecart) < 2) return;

    glissade = true;
    finGlissade = false;
    document.dispatchEvent(new CustomEvent('gc:glissade', { detail: { y } }));
    const racine = document.documentElement;
    const comportement = racine.style.scrollBehavior;
    racine.style.scrollBehavior = 'auto'; // html { scroll-behavior: smooth } freinerait chaque pas
    const t0 = performance.now();
    const duree = Math.min(DUREE_MAX, 450 + Math.abs(ecart) * 0.6);

    const etape = (t) => {
      const k = Math.min(1, (t - t0) / duree);
      scrollTo(0, depart + ecart * courbe(k));
      if (k < 1) {
        requestAnimationFrame(etape);
        return;
      }
      racine.style.scrollBehavior = comportement;
      finGlissade = true;
      document.dispatchEvent(new CustomEvent('gc:glissade-fin'));
      deverrouiller();
    };
    requestAnimationFrame(etape);
  }

  // Ne rend la main qu'une fois la glissade finie ET l'élan du trackpad
  // éteint : sinon l'élan déclencherait un second saut
  function deverrouiller() {
    clearTimeout(minuteur);
    const calme = performance.now() - dernierGeste;
    if (finGlissade && calme >= SILENCE_MS) {
      glissade = false;
      return;
    }
    minuteur = setTimeout(deverrouiller, Math.max(40, SILENCE_MS - calme));
  }

  // Le geste vise-t-il un élément qui défile lui-même (zone de texte,
  // liste, panneau) et peut encore aller dans ce sens ?
  function defileInterne(el, versLeBas) {
    for (let n = el; n && n !== body && n !== document.documentElement; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 1) continue;
      const oy = getComputedStyle(n).overflowY;
      if (oy !== 'auto' && oy !== 'scroll') continue;
      if (versLeBas ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
    }
    return false;
  }

  /* Un geste = un bloc, jamais deux.
     - Les tout premiers évènements d'un geste de trackpad sont minuscules
       (1 à 8 px) : ils sont absorbés (preventDefault) et cumulés, au lieu
       de faire défiler la page en natif — sinon la page partait d'elle-même
       et la glissade s'ajoutait par-dessus. La glissade part quand le cumul
       du geste atteint SEUIL_MOLETTE.
     - Pendant la glissade, puis tant que la molette n'a pas été silencieuse
       SILENCE_MS, tout évènement est absorbé.
     - Même après ce silence, la queue d'un élan (des valeurs qui ne font que
       décroître) reste absorbée : une page chargée peut espacer les
       évènements, et cette queue relançait un second saut. Un nouveau geste
       se reconnaît à un vrai arrêt (PAUSE_MS), à un changement de sens ou
       à une reprise d'accélération. Une molette qu'on tourne cran après
       cran sans s'arrêter compte donc pour un seul geste.
     Les écarts se mesurent sur l'heure des évènements (timeStamp), pas sur
     l'heure de leur traitement, que la charge de la page peut retarder. */
  const PAUSE_MS = 600;
  let cumul = 0;
  let dernierEvt = -Infinity;
  let dernierAbs = 0;
  let dernierSens = 0;
  let apresGlissade = false;
  document.addEventListener('gc:glissade', () => { apresGlissade = true; cumul = 0; });

  addEventListener('wheel', (e) => {
    const t = e.timeStamp || performance.now();
    const ecart = t - dernierEvt;
    dernierEvt = t;
    dernierGeste = performance.now();
    // Molette en lignes (Firefox) : ramenée en pixels
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    const abs = Math.abs(dy);
    const sens = Math.sign(dy);
    const precedent = dernierAbs;
    const sensPrecedent = dernierSens;
    dernierAbs = abs;
    if (sens) dernierSens = sens;

    if (glissade) {
      e.preventDefault();
      return;
    }
    if (!actif() || e.ctrlKey || !dy) return;
    if (Math.abs(e.deltaX) > abs) return; // geste horizontal (carrousels)
    const versLeBas = dy > 0;
    if (e.target instanceof Element && defileInterne(e.target, versLeBas)) return;

    const nouveauGeste = ecart >= PAUSE_MS
      || sens !== sensPrecedent
      || (abs > precedent * 1.5 && abs >= 4);   // le geste repart
    if (nouveauGeste) apresGlissade = false;
    if (nouveauGeste || ecart >= SILENCE_MS) cumul = 0;

    const y = cible(versLeBas);
    if (y === null) {
      cumul = 0; // bout de la page : rien à faire
      return;
    }
    e.preventDefault();
    if (apresGlissade) return; // queue de l'élan du geste précédent
    cumul += dy;
    if (Math.abs(cumul) < SEUIL_MOLETTE) return;
    cumul = 0;
    glisserVers(y);
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('input, textarea, select, [contenteditable], [role="listbox"], [role="slider"]')) return;
    if (e.key === ' ' && el?.closest('button, a, summary')) return;
    const bas = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const haut = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!bas && !haut) return;
    if (glissade) {
      e.preventDefault();
      return;
    }
    if (!actif()) return;
    const y = cible(bas);
    if (y === null) return;
    e.preventDefault();
    dernierGeste = 0; // le clavier n'a pas d'élan
    glisserVers(y);
  });
}

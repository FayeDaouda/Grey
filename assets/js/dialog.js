/* GREY CONCRETE — Comportement commun des fenêtres (fiche projet, profil).

   - ouverture / fermeture animées (.is-open, puis hidden après la transition) ;
   - la page derrière devient inerte : ni clic, ni Tab, ni lecteur d'écran ;
   - Tab et Maj+Tab bouclent à l'intérieur de la fenêtre ;
   - à la fermeture, le focus revient à l'élément qui a ouvert la fenêtre. */

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function createDialog(root, { initialFocus, closeDelay = 700 } = {}) {
  const panel = root.querySelector('[role="dialog"]');
  let lastFocused = null;
  let hideTimer = null;
  let inerted = [];

  const focusables = () =>
    [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

  const onKeydown = (e) => {
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const inside = panel.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  };

  const isOpen = () => root.classList.contains('is-open');

  return {
    isOpen,

    open() {
      clearTimeout(hideTimer);
      if (!isOpen()) {
        lastFocused = document.activeElement;
        root.hidden = false;
        void root.offsetHeight; // reflow : sans lui, la transition d'entrée ne joue pas
        root.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        inerted = [...document.body.children].filter(
          (el) => el !== root && !el.inert && el.tagName !== 'SCRIPT'
        );
        inerted.forEach((el) => { el.inert = true; });
        document.addEventListener('keydown', onKeydown);
      }
      const cible = initialFocus?.() ?? focusables()[0];
      cible?.focus({ preventScroll: true });
    },

    close() {
      if (!isOpen()) return;
      root.classList.remove('is-open');
      document.body.style.overflow = '';
      inerted.forEach((el) => { el.inert = false; });
      inerted = [];
      document.removeEventListener('keydown', onKeydown);
      hideTimer = setTimeout(() => { root.hidden = true; }, closeDelay);
      if (lastFocused?.isConnected && lastFocused !== document.body) {
        lastFocused.focus({ preventScroll: true });
      }
      lastFocused = null;
    },
  };
}

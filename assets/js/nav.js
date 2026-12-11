/* GREY CONCRETE — Navigation : état au scroll, menu mobile, lien actif */

import { t } from './i18n.js';

const MOBILE_QUERY = '(max-width: 768px)';

export function initNav() {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');

  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('is-scrolled', globalThis.scrollY > 10);
  };
  onScroll();
  globalThis.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && links) initMobileMenu(toggle, links);

  // Les sous-pages (départements, méthode) déclarent leur rubrique parente via
  // <body data-nav-section="services.html"> pour garder l'onglet actif.
  const currentPath = document.body.dataset.navSection
    || globalThis.location.pathname.split('/').pop()
    || 'index.html';
  const markActive = (link, path) => {
    const isActive = link.getAttribute('href').split('/').pop() === path;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  };

  // Liens principaux : la rubrique ; sous-liens du menu mobile : la page exacte
  const currentFile = globalThis.location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll('.nav__links > a').forEach((link) => markActive(link, currentPath));
  nav.querySelectorAll('.nav__sub a').forEach((link) => markActive(link, currentFile));
}

/* Menu plein écran (≤ 768px) : bouton au-dessus du panneau, Échap pour
   fermer, liens hors d'atteinte du clavier quand le panneau est fermé,
   fermeture automatique si l'écran repasse en mode bureau (rotation). */
function initMobileMenu(toggle, links) {
  const mobile = globalThis.matchMedia(MOBILE_QUERY);

  if (!links.id) links.id = 'menu-principal';
  toggle.setAttribute('aria-controls', links.id);
  toggle.setAttribute('aria-expanded', 'false');

  const isOpen = () => links.classList.contains('is-open');

  // Panneau fermé sur mobile : retiré de la tabulation et des lecteurs d'écran
  const syncInert = () => {
    links.inert = mobile.matches && !isOpen();
  };

  const setOpen = (open, { returnFocus = false } = {}) => {
    links.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? t('Fermer le menu', 'Close menu') : t('Ouvrir le menu', 'Open menu'));
    document.body.style.overflow = open ? 'hidden' : '';
    syncInert();
    if (open) links.querySelector('a')?.focus({ preventScroll: true });
    else if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false, { returnFocus: true });
  });

  mobile.addEventListener('change', () => {
    if (!mobile.matches && isOpen()) setOpen(false);
    syncInert();
  });

  syncInert();
}

/* GREY CONCRETE — Point d'entrée JS */

import { initNav } from './nav.js';
import { initReveal, initSmoothAnchors, initScrollCue, initCounters, initParallax } from './animations.js';
import { initHeroSlider } from './hero-slider.js';
import { initLatestSlider } from './latest-slider.js';
import { initAutoCarousel } from './auto-carousel.js';
import { initSectionSnap, initSnapEnds, initScenes } from './scroll-snap.js';
import { initScrollIntelligent } from './scroll-intelligent.js';
import { initProjectFilter } from './filter.js';
import { initDefileProjets } from './projets-hero.js';
import { initTriptyque } from './services-hero.js';
import { initDepartements } from './services-depts.js';
import { initMethode } from './services-methode.js';
import { initHorlogeContact } from './contact-hero.js';
import { initProjectGallery, initAnciensLiensProjets } from './project-gallery.js';
import { initTeamModal } from './team-modal.js';
import { initContactForm } from './contact-form.js';
import { initCursor } from './cursor.js';
import { initWhatsApp } from './whatsapp.js';
import { initStatement } from './statement.js';
import { initSwipeCarousels } from './swipe-carousel.js';

// Images facultatives (photos d'équipe pas encore fournies) : masquées si le
// fichier manque. Remplace les onerror="" en ligne, bloqués par la CSP.
function initOptionalImages() {
  for (const img of document.querySelectorAll('img[data-optionnelle]')) {
    const masquer = () => { img.hidden = true; };
    if (img.complete && !img.naturalWidth) masquer();
    else img.addEventListener('error', masquer, { once: true });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Signale au script en ligne du <head> que les modules ont démarré
  // (sinon il retire .js au bout de 6 s pour tout afficher)
  globalThis.gcPret = true;

  initOptionalImages();
  initNav();
  initStatement(); // avant initReveal : découpe le texte en mots
  initReveal();
  initSmoothAnchors();
  initScrollCue();
  initCounters();
  initParallax();
  initHeroSlider();
  initLatestSlider();
  initSwipeCarousels();
  initAutoCarousel();
  initSectionSnap();
  initScenes();
  initSnapEnds();
  initScrollIntelligent();
  initProjectFilter();
  initDefileProjets();
  initTriptyque();
  initDepartements();
  initMethode();
  initHorlogeContact();
  initAnciensLiensProjets();
  initProjectGallery();
  initTeamModal();
  initContactForm();
  initCursor();
  initWhatsApp();
});

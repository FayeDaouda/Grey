/* GREY CONCRETE — Point d'entrée JS */

import { initNav } from './nav.js';
import { initReveal, initSmoothAnchors, initScrollCue, initCounters, initParallax } from './animations.js';
import { initPreloader } from './preloader.js';
import { initHeroSlider } from './hero-slider.js';
import { initLatestSlider } from './latest-slider.js';
import { initSectionSnap } from './scroll-snap.js';
import { initProjectFilter } from './filter.js';
import { initProjectModal } from './project-modal.js';
import { initTeamModal } from './team-modal.js';
import { initContactForm } from './contact-form.js';
import { initCursor } from './cursor.js';

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initNav();
  initReveal();
  initSmoothAnchors();
  initScrollCue();
  initCounters();
  initParallax();
  initHeroSlider();
  initLatestSlider();
  initSectionSnap();
  initProjectFilter();
  initProjectModal();
  initTeamModal();
  initContactForm();
  initCursor();
});

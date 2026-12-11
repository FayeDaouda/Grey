/* GREY CONCRETE — Curseur « table à dessin » : croix de repérage précise,
   coordonnées qui suivent (écho des coordonnées GPS du site), et quatre
   crochets d'angle qui se déploient sur les éléments interactifs.
   Désactivé sur écran tactile et si l'utilisateur préfère les animations
   réduites — dans ces cas le curseur natif reste intact. */

import { t } from './i18n.js';

export function initCursor() {
  const finePointer = globalThis.matchMedia('(pointer: fine)').matches;
  const reduced = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  document.documentElement.classList.add('has-cursor');

  const root = document.createElement('div');
  root.className = 'cursor';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML =
    '<div class="cursor__cross"><i></i><i></i></div>' +
    '<div class="cursor__frame">' +
      '<span class="cursor__corner"></span><span class="cursor__corner"></span>' +
      '<span class="cursor__corner"></span><span class="cursor__corner"></span>' +
      `<span class="cursor__label">${t('Voir', 'View')}</span>` +
    '</div>' +
    '<div class="cursor__coords">X 0000 — Y 0000</div>';
  document.body.appendChild(root);

  const cross = root.querySelector('.cursor__cross');
  const frame = root.querySelector('.cursor__frame');
  const coords = root.querySelector('.cursor__coords');

  let mx = globalThis.innerWidth / 2;
  let my = globalThis.innerHeight / 2;
  let fx = mx;
  let fy = my;
  let visible = false;
  let coordTick = 0;

  const pad = (n) => String(Math.max(0, Math.round(n))).padStart(4, '0');

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      // Première apparition : le cadre démarre sous la croix
      fx = mx;
      fy = my;
      visible = true;
    }
    // Réaffirmé à chaque mouvement : un mouseleave parasite (sortie de
    // fenêtre, iframe…) ne laisse jamais la page durablement sans curseur
    root.classList.add('is-visible');
  });

  document.addEventListener('mouseleave', () => {
    visible = false;
    root.classList.remove('is-visible');
  });

  document.addEventListener('mousedown', () => root.classList.add('is-pressed'));
  document.addEventListener('mouseup', () => root.classList.remove('is-pressed'));

  const INTERACTIVE = 'a, button, [role="button"], [data-modal-close], summary';
  const TEXTE = 'input, textarea, select';

  document.addEventListener('mouseover', (e) => {
    const t = e.target;
    const surProjet = Boolean(t.closest?.('[data-project]'));
    root.classList.toggle('is-view', surProjet);
    root.classList.toggle('is-link', !surProjet && Boolean(t.closest?.(INTERACTIVE)));
    root.classList.toggle('is-text', Boolean(t.closest?.(TEXTE)));
  });

  const tick = () => {
    fx += (mx - fx) * 0.18;
    fy += (my - fy) * 0.18;
    cross.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    frame.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0)`;
    coords.style.transform = `translate3d(${mx + 18}px, ${my + 20}px, 0)`;
    // Coordonnées mises à jour un cycle sur trois : lisible, pas frénétique
    if (++coordTick % 3 === 0) {
      coords.textContent = `X ${pad(mx)} — Y ${pad(my)}`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

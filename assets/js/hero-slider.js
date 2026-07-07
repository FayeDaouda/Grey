/* GREY CONCRETE — Hero : prisme 3D (3 photos en triptyque concave) qui
   pivote avec le curseur, avec inertie, comme si on tournait la tête
   dans la pièce. Le panneau visé est mis en lumière (.is-active). */

export function initHeroSlider() {
  const hero = document.querySelector('[data-hero-slider]');
  const stage = hero?.querySelector('[data-hero-stage]');
  const slides = hero?.querySelectorAll('.hero-arch__bg');
  if (!hero || !stage || !slides || slides.length < 2) return;

  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Pas de curseur (tactile) : lente oscillation automatique en CSS
  if (!globalThis.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    stage.classList.add('is-auto');
    return;
  }

  const MAX_RY = 16; // amplitude horizontale (degrés)
  const MAX_RX = 4;  // bascule verticale (degrés)
  const LERP = 0.07; // inertie : fraction du chemin parcourue par frame

  let targetRY = 0;
  let targetRX = 0;
  let ry = 0;
  let rx = 0;
  let raf = null;

  let current = 'center';
  const setActive = (pos) => {
    if (pos === current) return;
    current = pos;
    slides.forEach((img) => img.classList.toggle('is-active', img.dataset.pos === pos));
  };

  const render = () => {
    ry += (targetRY - ry) * LERP;
    rx += (targetRX - rx) * LERP;
    stage.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    if (Math.abs(targetRY - ry) > 0.01 || Math.abs(targetRX - rx) > 0.01) {
      raf = requestAnimationFrame(render);
    } else {
      raf = null;
    }
  };
  const kick = () => {
    if (raf === null) raf = requestAnimationFrame(render);
  };

  const onMove = (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    // Curseur à gauche → la scène pivote en négatif → le panneau gauche fait face
    targetRY = (x - 0.5) * 2 * MAX_RY;
    targetRX = (y - 0.5) * 2 * MAX_RX;
    setActive(x < 0.33 ? 'left' : x > 0.66 ? 'right' : 'center');
    kick();
  };

  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', () => {
    targetRY = 0;
    targetRX = 0;
    setActive('center');
    kick();
  });
}

/* GREY CONCRETE — « Entrez dans notre univers » + « Nos valeurs » (accueil)
   1. Le texte est découpé en mots pour une apparition mot à mot (le CSS
      les révèle en cascade quand la section devient .is-current).
   2. Sur ordinateur (souris), un halo de lumière suit le curseur et la
      spirale et le titre (ou les icônes des valeurs) se décalent
      légèrement : effet de profondeur. Inertie douce, retour au centre quand la souris sort. */

function splitWords(el) {
  let i = 0;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.append(' ');
        return;
      }
      const span = document.createElement('span');
      span.className = 'statement__mot';
      span.style.setProperty('--i', i++);
      span.textContent = part;
      frag.append(span);
    });
    node.replaceWith(frag);
  });

  // Les mots prennent le relais du fondu global du paragraphe
  el.removeAttribute('data-reveal');
  el.classList.add('is-split');
}

function initDepth(section) {
  const fine = globalThis.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  const LERP = 0.08;
  let tx = 0.5, ty = 0.5; // cible (0 à 1)
  let x = 0.5, y = 0.5;   // valeur lissée
  let raf = 0;

  const tick = () => {
    x += (tx - x) * LERP;
    y += (ty - y) * LERP;
    section.style.setProperty('--mx', x.toFixed(4));
    section.style.setProperty('--my', y.toFixed(4));
    if (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width;
    ty = (e.clientY - r.top) / r.height;
    section.classList.add('is-pointer');
    start();
  });

  section.addEventListener('pointerleave', () => {
    tx = 0.5;
    ty = 0.5;
    section.classList.remove('is-pointer');
    start();
  });
}

export function initStatement() {
  const section = document.querySelector('.statement');
  if (section) {
    const text = section.querySelector('.statement__text');
    if (text) splitWords(text);
  }

  // Profondeur au curseur : statement (spirale, titre), Nos valeurs (halo,
  // icônes), Nos métiers (photos des panneaux), ouverture du Cabinet (photo)
  document.querySelectorAll('.statement, .values, .trades, .cab-hero, .cab-vision, .pj-hero, .sv-hero, .ct-hero').forEach(initDepth);
}

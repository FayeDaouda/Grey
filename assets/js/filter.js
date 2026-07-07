/* GREY CONCRETE — Filtre du portfolio par département */

export function initProjectFilter() {
  const bar = document.querySelector('[data-filter-bar]');
  if (!bar) return;

  const buttons = bar.querySelectorAll('button[data-filter]');
  const cards = document.querySelectorAll('[data-category]');

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;

    buttons.forEach((b) => b.classList.toggle('is-active', b === btn));

    const filter = btn.dataset.filter;
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !show);
    });
  });
}

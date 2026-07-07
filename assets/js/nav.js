/* GREY CONCRETE — Navigation : scroll state, menu mobile, lien actif */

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

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        links.classList.remove('is-open');
        toggle.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  const currentPath = globalThis.location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll('.nav__links a').forEach((link) => {
    const linkPath = link.getAttribute('href').split('/').pop();
    link.classList.toggle('is-active', linkPath === currentPath);
  });
}

const editor = window.parent !== window && new URLSearchParams(location.search).has('editor-preview');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function galleryPause(host, surface, label, update = () => {}, hoverItem) {
  if (editor) return () => false;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'portfolio-pause';
  button.textContent = 'Pause';
  button.setAttribute('aria-label', `Pause ${label}`);
  let manual = false;
  let hover = false;
  function sync() {
    button.setAttribute('aria-pressed', String(manual));
    button.textContent = manual ? 'Play' : 'Pause';
    button.setAttribute('aria-label', `${manual ? 'Play' : 'Pause'} ${label}`);
    host.toggleAttribute('data-gallery-paused', manual || hover);
    update();
  }
  button.addEventListener('click', () => { manual = !manual; sync(); });
  function setHover(value) {
    if (hover === value) return;
    hover = value;
    sync();
  }
  if (hoverItem) {
    surface.addEventListener('pointerover', event => {
      if (event.pointerType === 'mouse') setHover(Boolean(event.target.closest(hoverItem)));
    });
    surface.addEventListener('pointerout', event => {
      if (!surface.contains(event.relatedTarget)) setHover(false);
    });
  } else {
    surface.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') setHover(true);
    });
    surface.addEventListener('pointerleave', () => setHover(false));
  }
  host.classList.add('portfolio-pause-host');
  host.append(button);
  sync();
  return () => !reduced.matches && (manual || hover);
}

const originalNav = document.querySelector('.hero > nav, body > header nav, .page > header nav, .ayam-canvas > header nav');
if (!editor && originalNav && 'IntersectionObserver' in window) {
  const quick = document.createElement('div');
  quick.className = 'portfolio-quick-nav';
  quick.setAttribute('role', 'navigation');
  quick.setAttribute('aria-label', 'Quick navigation');
  quick.hidden = true;
  const links = [...originalNav.querySelectorAll('a[href]')].filter(link => link.getClientRects().length && !link.classList.contains('site-brand'));
  if (!links.some(link => link.getAttribute('href') === '/') && !document.querySelector('.home-scroll')) {
    const home = document.createElement('a');
    home.href = '/';
    home.textContent = '← Home';
    quick.append(home);
  }
  for (const link of links) {
    const copy = document.createElement('a');
    copy.href = link.getAttribute('href');
    copy.textContent = link.textContent.trim();
    if (copy.textContent) quick.append(copy);
  }
  document.body.append(quick);
  new IntersectionObserver(([entry]) => {
    quick.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
  }).observe(originalNav);
}

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  const setMenuState = (isOpen) => {
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    navLinks.classList.toggle('open', isOpen);
  };

  navToggle.addEventListener('click', () => {
    setMenuState(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuState(false);
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const systemInit = document.querySelector('#system-init');

if (systemInit) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('initializing');

  window.setTimeout(() => {
    systemInit.classList.add('is-hidden');
    document.body.classList.remove('initializing');
  }, reduceMotion ? 100 : 2200);
}

let startupSoundPlayed = false;
const playStartupOnce = () => {
  if (!startupSoundPlayed) {
    startupSoundPlayed = true;
    window.JarvisAudio?.startup();
  }
};
window.addEventListener('pointerdown', playStartupOnce, { once:true });
window.addEventListener('keydown', playStartupOnce, { once:true });

const revealTargets = document.querySelectorAll('.hud-panel, .project-card, .capability-card, .mission-card-large');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((target) => {
    target.classList.add('reveal-ready');
    revealObserver.observe(target);
  });
}

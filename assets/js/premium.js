/* HYU cinematic choreography: scene entry and evidence movement, kept accessible. */
(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const progress = document.createElement('div');
  progress.className = 'site-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.prepend(progress);

  const updateProgress = () => {
    const maxScroll = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--reading-progress', maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0);
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      ticking = false;
    });
  }, { passive: true });
  updateProgress();

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const scenes = document.querySelectorAll('.hero, .proof-bar, .section, .cta-band');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-scene-visible', entry.isIntersecting);
        if (!entry.isIntersecting) return;
        const rect = entry.target.getBoundingClientRect();
        const progressValue = Math.max(0, Math.min(1, 1 - rect.top / window.innerHeight));
        entry.target.style.setProperty('--scene-progress', progressValue.toFixed(3));
      });
    }, { threshold: [0, .25, .6] });
    scenes.forEach((scene) => observer.observe(scene));
  }

  document.querySelectorAll('details.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('details.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();

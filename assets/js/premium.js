/* HYU cinematic choreography: scene entry and evidence movement, kept accessible. */
(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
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

  document.querySelectorAll('details.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('details.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();

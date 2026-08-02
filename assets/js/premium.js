/* HYU interaction layer: states with utility, not decorative motion. */
(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;

  const progress = document.createElement('div');
  progress.className = 'site-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.prepend(progress);

  let scheduled = false;
  const updateProgress = () => {
    const available = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--reading-progress', available > 0 ? Math.min(window.scrollY / available, 1) : 0);
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();

  // A single open answer makes the FAQ easier to scan without altering its native semantics.
  document.querySelectorAll('details.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('details.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();

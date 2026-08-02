/* HYU premium interaction layer. Keeps motion intentional and reduced-motion safe. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const root = document.documentElement;

  const progress = document.createElement('div');
  progress.className = 'site-progress';
  progress.setAttribute('aria-hidden', 'true');
  body.prepend(progress);

  const curtain = document.createElement('div');
  curtain.className = 'page-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<span class="page-curtain__mark">HYU Abogados</span>';
  body.append(curtain);

  requestAnimationFrame(() => body.classList.add('is-loaded'));

  let framePending = false;
  const updateReadingProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    root.style.setProperty('--reading-progress', value);
    framePending = false;
  };
  const onScroll = () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateReadingProgress);
  };
  updateReadingProgress();
  window.addEventListener('scroll', onScroll, { passive: true });

  const storySections = document.querySelectorAll('.section, .proof-bar, .cta-band');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      });
    }, { threshold: .12, rootMargin: '0px 0px -10% 0px' });
    storySections.forEach((section) => {
      section.classList.add('story-section');
      sectionObserver.observe(section);
    });
  }

  if (!reduceMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.practice, .case, .testimonial, .price-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
      });
    });
  }

  const journeys = [
    ['Contexto', 'Presión financiera y continuidad operacional.'],
    ['Estrategia', 'Ruta jurídica y negociación documentada.'],
    ['Resultado', 'Resolución enfocada en proteger el valor del cliente.']
  ];
  document.querySelectorAll('.case').forEach((card) => {
    const title = card.querySelector('.case__title');
    if (!title) return;
    card.setAttribute('tabindex', '0');
    const toggle = document.createElement('button');
    toggle.className = 'case__toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Ver lectura del caso';
    const journey = document.createElement('div');
    journey.className = 'case__journey';
    journeys.forEach(([label, text]) => {
      const item = document.createElement('div');
      item.className = 'case__journey-item';
      item.innerHTML = `<b>${label}</b><span>${text}</span>`;
      journey.append(item);
    });
    card.append(toggle, journey);
    const setExpanded = (expanded) => {
      card.classList.toggle('is-expanded', expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? 'Cerrar lectura' : 'Ver lectura del caso';
    };
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      setExpanded(!card.classList.contains('is-expanded'));
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setExpanded(!card.classList.contains('is-expanded'));
      }
    });
  });

  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    const isInternalPage = href && !href.startsWith('#') && !href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:');
    if (!isInternalPage || link.target === '_blank') return;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduceMotion) return;
      event.preventDefault();
      body.classList.add('is-leaving');
      curtain.classList.add('is-active');
      window.setTimeout(() => { window.location.href = href; }, 360);
    });
  });

  document.querySelectorAll('details.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('details.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();

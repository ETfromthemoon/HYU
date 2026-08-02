/* ============================================================
   HYU Abogados — Motion System v5.2 (Opción D)
   Sin dependencias. Vanilla. GPU-accelerated. Reduced-motion aware.
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('motion-ready');

  /* ===== HEADER — border hairline al scrollear ===== */
  const header = document.getElementById('header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ===== MOBILE NAV ===== */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ===== ACTIVE NAV LINK ===== */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__item, .nav__cta').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('is-active');
    } else if (!link.classList.contains('nav__cta')) {
      link.classList.remove('is-active');
    }
  });

  /* ===== QUIET REVEAL OBSERVER ===== */
  const revealEls = document.querySelectorAll('.reveal, .stagger, .draw-line');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* Heading word-reveal — separate observer (earlier trigger) */
  /* ===== SMOOTH ANCHOR SCROLL (custom easing) ===== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      smoothScrollTo(t, prefersReducedMotion ? 0 : 1100);
    });
  });

  function smoothScrollTo(target, duration = 1100) {
    const startY = window.scrollY;
    const targetY = target.getBoundingClientRect().top + startY - 60; // offset for sticky header
    const distance = targetY - startY;
    if (duration <= 0) { window.scrollTo(0, targetY); return; }
    let startTime = null;
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function frame(now) {
      if (!startTime) startTime = now;
      const p = Math.min((now - startTime) / duration, 1);
      window.scrollTo(0, startY + distance * easeInOutCubic(p));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ===== FORM FEEDBACK (Netlify) ===== */
  document.querySelectorAll('form[data-netlify]').forEach(form => {
    form.addEventListener('submit', () => {
      const btn = form.querySelector('[type="submit"]');
      if (btn) {
        btn.textContent = 'Enviando...';
        btn.disabled = true;
      }
    });
  });

  /* ============================================================
     v6 ADDITIONS — Diagnostic Quiz + Smart WhatsApp
     ============================================================ */

  /* ===== DIAGNOSTIC INTERACTIVE QUIZ ===== */
  const diagBox = document.getElementById('diag-box');
  if (diagBox) {
    const answers = { area: null, urgency: null, channel: null };
    const steps = diagBox.querySelectorAll('.diagnostic__step');
    const progressBar = document.getElementById('diag-progress');
    const stepLbl = document.getElementById('diag-step-num');
    const resetBtn = document.getElementById('diag-reset');

    const partnerMap = {
      laboral: {
        name: 'Michael Ulriksen',
        fname: 'Michael',
        img: 'michael-ulriksen',
        area: 'derecho laboral y procesal de familia',
        wa: 'Hola%20Michael%2C%20necesito%20asesoría%20laboral.'
      },
      civil: {
        name: 'Rodrigo Herrera',
        fname: 'Rodrigo',
        img: 'rodrigo-herrera',
        area: 'derecho civil y empresarial',
        wa: 'Hola%20Rodrigo%2C%20necesito%20asesoría%20civil.'
      },
      comercial: {
        name: 'Rodrigo Herrera',
        fname: 'Rodrigo',
        img: 'rodrigo-herrera',
        area: 'derecho comercial, sociedades y arbitraje',
        wa: 'Hola%20Rodrigo%2C%20necesito%20asesoría%20para%20mi%20empresa.'
      },
      familia: {
        name: 'Michael Ulriksen',
        fname: 'Michael',
        img: 'michael-ulriksen',
        area: 'derecho procesal de familia',
        wa: 'Hola%20Michael%2C%20necesito%20asesoría%20de%20familia.'
      }
    };

    const goToStep = (target) => {
      steps.forEach(s => s.classList.remove('is-active'));
      const next = diagBox.querySelector(`[data-step="${target}"]`);
      if (!next) return;
      next.classList.add('is-active');

      // progress bar
      const stepMap = { '1': 33, '2': 66, '3': 100, 'result': 100 };
      if (progressBar) progressBar.style.width = (stepMap[target] || 33) + '%';

      // label
      if (stepLbl) {
        if (target === 'result') stepLbl.textContent = 'Resultado';
        else stepLbl.textContent = `Paso ${target} de 3`;
      }

      // render result
      if (target === 'result') renderResult();
    };

    const renderResult = () => {
      const partner = partnerMap[answers.area] || partnerMap.civil;
      const nameEl = document.getElementById('diag-partner-name');
      const fnameEl = document.getElementById('diag-partner-fname');
      const areaEl = document.getElementById('diag-area-text');
      const imgWrap = document.getElementById('diag-partner-img');
      const ctaPrimary = document.getElementById('diag-cta-primary');

      if (nameEl) nameEl.textContent = partner.name;
      if (fnameEl) fnameEl.textContent = partner.fname;
      if (areaEl) areaEl.textContent = partner.area;
      if (imgWrap) {
        imgWrap.innerHTML = `
          <source type="image/avif" srcset="IMG/optimized/${partner.img}-600w.avif">
          <source type="image/webp" srcset="IMG/optimized/${partner.img}-600w.webp">
          <img src="IMG/optimized/${partner.img}-600w.jpg" alt="${partner.name}" width="300" height="375">
        `;
      }

      // adjust CTA based on channel
      if (ctaPrimary) {
        let label = 'WhatsApp';
        let href = 'https://wa.link/zmm3nv?text=' + partner.wa;
        if (answers.channel === 'call') {
          label = 'Llamar';
          href = 'tel:+56966783536';
          ctaPrimary.innerHTML = `Llamar al estudio <span class="arrow">→</span>`;
        } else if (answers.channel === 'meeting') {
          label = 'Reunión';
          href = 'contacto.html';
          ctaPrimary.innerHTML = `Agendar reunión con ${partner.fname} <span class="arrow">→</span>`;
        } else {
          ctaPrimary.innerHTML = `Contactar a ${partner.fname} por WhatsApp <span class="arrow">→</span>`;
        }
        ctaPrimary.href = href;
      }
    };

    // Option click handlers
    diagBox.querySelectorAll('.diag-opt').forEach(opt => {
      opt.addEventListener('click', (e) => {
        const area = opt.dataset.area;
        const urgency = opt.dataset.urgency;
        const channel = opt.dataset.channel;
        const next = opt.dataset.next;

        if (area) answers.area = area;
        if (urgency) answers.urgency = urgency;
        if (channel) answers.channel = channel;

        if (next) goToStep(next);
      });
    });

    // Reset
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        answers.area = null;
        answers.urgency = null;
        answers.channel = null;
        goToStep('1');
      });
    }
  }

  /* ===== SMART WHATSAPP TOGGLE ===== */
  const waSmart = document.getElementById('waSmart');
  const waToggle = document.getElementById('waSmartToggle');
  const waClose = document.getElementById('waSmartClose');

  if (waSmart && waToggle) {
    const toggleWa = (force) => {
      const willOpen = typeof force === 'boolean' ? force : !waSmart.classList.contains('is-open');
      waSmart.classList.toggle('is-open', willOpen);
      waToggle.setAttribute('aria-expanded', willOpen);
    };
    waToggle.addEventListener('click', () => toggleWa());
    if (waClose) waClose.addEventListener('click', (e) => { e.stopPropagation(); toggleWa(false); });

    // Click outside closes
    document.addEventListener('click', (e) => {
      if (!waSmart.contains(e.target) && waSmart.classList.contains('is-open')) {
        toggleWa(false);
      }
    });

    // Keep contact available without interrupting the reading flow.
  }

})();

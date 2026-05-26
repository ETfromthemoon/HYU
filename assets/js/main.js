/* ============================================================
   HYU Abogados — Motion System v5.2 (Opción D)
   Sin dependencias. Vanilla. GPU-accelerated. Reduced-motion aware.
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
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

  /* ===== WORD-SPLIT for premium heading reveals ===== */
  const wordTargets = document.querySelectorAll(
    '.display, .hero__title, .sec-head__title, .cta-band__title, .page-hero__title, .about__title, .partner__name'
  );
  if (!prefersReducedMotion) {
    wordTargets.forEach(h => {
      if (h.dataset.split === 'done') return;
      const text = h.textContent.trim();
      if (!text) return;
      h.dataset.split = 'done';
      const words = text.split(/\s+/);
      h.innerHTML = words.map((word, i) => {
        const delay = (i * 0.045).toFixed(3);
        return `<span class="word"><span class="word__inner" style="--d:${delay}s">${escapeHtml(word)}</span></span>`;
      }).join(' ');
      h.classList.add('word-reveal');
    });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  /* ===== REVEAL OBSERVER (existing + word reveals) ===== */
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
  if (wordTargets.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const headIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          headIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    wordTargets.forEach(h => headIo.observe(h));
  } else {
    wordTargets.forEach(h => h.classList.add('is-revealed'));
  }

  /* ===== PARALLAX on hero + about images ===== */
  if (!prefersReducedMotion && !isTouch && window.innerWidth > 720) {
    const parallaxImgs = document.querySelectorAll('.hero__visual img, .about__visual img, .partner__visual img');
    parallaxImgs.forEach(img => {
      img.classList.add('parallax-img');
      if (img.parentElement) img.parentElement.classList.add('parallax-container');
    });

    let ticking = false;
    function updateParallax() {
      parallaxImgs.forEach(img => {
        const container = img.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        // distance from viewport center, normalized
        const center = rect.top + rect.height / 2;
        const distance = (vh / 2 - center) / vh;     // -1..+1 approx
        const offset = distance * 60;                  // px to translate
        img.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.15)`;
      });
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateParallax();
  }

  /* ===== MAGNETIC primary CTAs ===== */
  if (!prefersReducedMotion && !isTouch) {
    const magneticBtns = document.querySelectorAll('.btn--primary');
    magneticBtns.forEach(btn => {
      btn.classList.add('magnetic');
      const strengthX = 0.22, strengthY = 0.4;
      let raf = null;

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          btn.style.transform = `translate3d(${(x * strengthX).toFixed(2)}px, ${(y * strengthY).toFixed(2)}px, 0)`;
        });
      });

      btn.addEventListener('mouseleave', () => {
        if (raf) cancelAnimationFrame(raf);
        btn.style.transform = '';
      });
    });
  }

  /* ===== 3D TILT on practice + blog cards ===== */
  if (!prefersReducedMotion && !isTouch && window.innerWidth > 800) {
    const tiltCards = document.querySelectorAll('.practice, .post');
    tiltCards.forEach(card => {
      card.classList.add('tilt-3d');
      let raf = null;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;   // -.5..+.5
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(1000px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(-y * 3).toFixed(2)}deg) translateZ(0)`;
        });
      });

      card.addEventListener('mouseleave', () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
      });
    });
  }

  /* ===== NUMBER COUNTERS with spring overshoot ===== */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    // easeOutBack — spring overshoot
    const easeOutBack = (t) => {
      const c1 = 1.50;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };
    const countOb = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const prefix = el.dataset.prefix || '';
        let start = null;
        const duration = 1800;
        const step = (ts) => {
          if (!start) start = ts;
          const p = Math.min((ts - start) / duration, 1);
          const eased = prefersReducedMotion ? p : easeOutBack(p);
          const value = Math.max(0, Math.round(eased * target));
          el.textContent = prefix + value;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countOb.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(el => countOb.observe(el));
  }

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

    // Auto-open after 15s on first scroll engagement (one time)
    let opened = false;
    const autoOpen = () => {
      if (opened) return;
      if (window.scrollY > window.innerHeight) {
        opened = true;
        setTimeout(() => {
          if (!waSmart.classList.contains('is-open')) toggleWa(true);
        }, 800);
        window.removeEventListener('scroll', autoOpen);
      }
    };
    // Defer auto-open by 8 seconds minimum
    setTimeout(() => {
      window.addEventListener('scroll', autoOpen, { passive: true });
    }, 8000);
  }

})();

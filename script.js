/* ═══════════════════════════════════════
   NeuralClass — Interactions & JS Logic
   ═══════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Helpers ────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


  /* ══════════════════════════════════════════════
     1. NAVBAR — scroll effect + active link
  ══════════════════════════════════════════════ */
  const navbar = $('#navbar');
  const navAnchors = $$('.nav-links a');

  const sectionIds = ['hero', 'features', 'for-you', 'pricing', 'about'];

  function onScroll() {
    // Scrolled class for glass background
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // Active nav highlight
    let current = '';
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 100) current = id;
    });
    navAnchors.forEach(a => {
      const href = a.getAttribute('href').slice(1);
      a.classList.toggle('active', href === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load


  /* ══════════════════════════════════════════════
     2. HAMBURGER — mobile menu toggle
  ══════════════════════════════════════════════ */
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobile-menu');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => setMenu(!menuOpen));

  // Close on mobile link click
  $$('.mobile-link').forEach(link => link.addEventListener('click', () => setMenu(false)));

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen) setMenu(false);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (menuOpen && !navbar.contains(e.target)) setMenu(false);
  });


  /* ══════════════════════════════════════════════
     3. SMOOTH SCROLL — internal anchors
  ══════════════════════════════════════════════ */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 12;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ══════════════════════════════════════════════
     4. ANIMATED COUNTERS
  ══════════════════════════════════════════════ */
  function animateCounter(el, target, duration = 1800) {
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);

      // Format with K for thousands
      if (target >= 1000) {
        el.textContent = (value / 1000).toFixed(value < target ? 0 : 0);
      } else {
        el.textContent = value;
      }

      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target >= 1000 ? Math.round(target / 1000) : target;
    }
    requestAnimationFrame(update);
  }

  const statEls = $$('.stat-number');
  let countersRan = false;

  const heroSection = document.getElementById('hero');
  if (heroSection) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !countersRan) {
        countersRan = true;
        statEls.forEach(el => {
          const t = parseInt(el.dataset.target, 10);
          animateCounter(el, t);
        });
      }
    }, { threshold: 0.3 }).observe(heroSection);
  }


  /* ══════════════════════════════════════════════
     5. SCROLL REVEAL — feature cards + general
  ══════════════════════════════════════════════ */
  // Feature cards get staggered delay
  $$('.feature-card').forEach(card => {
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        const delay = parseInt(card.dataset.delay || '0', 10);
        setTimeout(() => card.classList.add('animate-in'), delay);
        obs.unobserve(card);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }).observe(card);
  });

  // General reveal elements
  $$('.reveal').forEach(el => {
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        el.classList.add('visible');
        obs.unobserve(el);
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }).observe(el);
  });


  /* ══════════════════════════════════════════════
     6. ROLE TABS
  ══════════════════════════════════════════════ */
  const roleTabs = $$('.role-tab');
  const rolePanels = $$('.role-panel');

  function activateTab(tab) {
    const role = tab.dataset.role;

    roleTabs.forEach(t => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });

    rolePanels.forEach(panel => {
      const isActive = panel.id === `panel-${role}`;
      panel.classList.toggle('active', isActive);
      if (isActive) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  roleTabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));

    // Keyboard: arrow keys for tab list
    tab.addEventListener('keydown', e => {
      const all = roleTabs;
      const idx = all.indexOf(tab);
      if (e.key === 'ArrowRight' && idx < all.length - 1) {
        e.preventDefault();
        all[idx + 1].focus();
        activateTab(all[idx + 1]);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        all[idx - 1].focus();
        activateTab(all[idx - 1]);
      }
    });
  });


  /* ══════════════════════════════════════════════
     7. PRICING TOGGLE — monthly / annual
  ══════════════════════════════════════════════ */
  const billingToggle = $('#billing-toggle');
  const monthlyPrices = $$('.monthly-price');
  const annualPrices = $$('.annual-price');

  if (billingToggle) {
    billingToggle.addEventListener('change', () => {
      const isAnnual = billingToggle.checked;
      monthlyPrices.forEach(el => el.classList.toggle('hidden', isAnnual));
      annualPrices.forEach(el => el.classList.toggle('hidden', !isAnnual));
    });
  }


  /* ══════════════════════════════════════════════
     8. HERO FLOATING CARDS — mouse parallax
  ══════════════════════════════════════════════ */
  const heroVisual = $('.hero-visual');
  if (heroVisual) {
    const cards = $$('.floating-card', heroVisual);
    const STRENGTHS = [8, 5, 10, 6];
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    let rafId;

    document.addEventListener('mousemove', e => {
      const hw = window.innerWidth / 2;
      const hh = window.innerHeight / 2;
      targetX = (e.clientX - hw) / hw;
      targetY = (e.clientY - hh) / hh;
    });

    function animateParallax() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      cards.forEach((card, i) => {
        const s = STRENGTHS[i] || 8;
        card.style.transform = `translate(${currentX * s}px, ${currentY * s}px)`;
      });
      rafId = requestAnimationFrame(animateParallax);
    }

    // Only run parallax for users who haven't indicated reduced motion preference
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rafId = requestAnimationFrame(animateParallax);
    }
  }


  /* ══════════════════════════════════════════════
     9. ADD .reveal CLASS TO SECTIONS DYNAMICALLY
  ══════════════════════════════════════════════ */
  [
    '.section-header',
    '.tcard',
    '.pricing-card',
    '.trusted-logos',
    '.roles-tabs',
    '.cta-box',
    '.footer-inner',
  ].forEach(sel => {
    $$(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 60}ms`;
    });
  });

  // Re-observe new .reveal elements
  $$('.reveal').forEach(el => {
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        el.classList.add('visible');
        obs.unobserve(el);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }).observe(el);
  });


  /* ══════════════════════════════════════════════
     10. TRUSTED LOGOS — marquee-like hover pause
  ══════════════════════════════════════════════ */
  // Already handled via CSS :hover opacity


})(); // END IIFE

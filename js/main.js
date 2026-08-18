/* main.js — non-GSAP: Lenis retry-loop, navbar, burger, status orari, sticky CTA, safety net */
(function () {
  'use strict';

  /* ---------- Lenis — UNA istanza, own rAF loop ---------- */
  (function initLenis() {
    if (typeof Lenis === 'undefined') {
      if (window.__lenisRetries === undefined) window.__lenisRetries = 0;
      if (++window.__lenisRetries > 40) return;
      setTimeout(initLenis, 250);
      return;
    }
    window.lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return 1 - Math.pow(1 - t, 3); },
      smoothWheel: true
    });
    function raf(time) {
      window.lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (typeof ScrollTrigger !== 'undefined' && !window.__lenisSynced) {
      window.lenis.on('scroll', ScrollTrigger.update);
      window.__lenisSynced = true;
    }
  })();

  /* ---------- Navbar scroll state ---------- */
  function initNavbar() {
    var header = document.querySelector('.header');
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Burger menu mobile ---------- */
  function initBurger() {
    var burger = document.querySelector('.nav__burger');
    var menu = document.querySelector('.nav__menu');
    if (!burger || !menu) return;
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* ---------- Anchor smooth scroll (via Lenis se pronto, altrimenti nativo) ---------- */
  function initAnchors() {
    var headerH = 76;
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - headerH + 2;
        if (window.lenis) {
          window.lenis.scrollTo(top, { duration: 1.3 });
        } else {
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

  /* ---------- Status pill orari + riga oggi — indice 0 = DOMENICA ---------- */
  var HOURS = [
    null,
    [[540, 1080]],
    [[540, 810], [900, 1080]],
    [[540, 810], [900, 1080]],
    [[540, 810], [900, 1080]],
    [[540, 810], [870, 1080]],
    null
  ];
  var DAY_NAMES = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function statusText(now) {
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var slots = HOURS[day];
    if (slots) {
      for (var i = 0; i < slots.length; i++) {
        if (mins >= slots[i][0] && mins < slots[i][1]) {
          return 'Aperto ora — chiudiamo alle ' + pad2(Math.floor(slots[i][1] / 60)) + ':' + pad2(slots[i][1] % 60);
        }
      }
    }
    for (var d = 1; d <= 7; d++) {
      var nd = (day + d) % 7;
      if (HOURS[nd]) {
        var when = (d === 1) ? 'domani' : DAY_NAMES[nd];
        return 'Chiuso ora — riapriamo ' + when + ' alle 09:00';
      }
    }
    return 'Chiuso oggi';
  }

  function initHours() {
    var pill = document.querySelector('.hours-live');
    if (pill) {
      var txt = statusText(new Date());
      pill.textContent = txt;
      pill.classList.toggle('is-closed', txt.indexOf('Aperto ora') !== 0);
    }
    var today = new Date().getDay(); /* 0 = Domenica -> data-day 7 */
    var row = document.querySelector('.hours-table tr[data-day="' + (today === 0 ? 7 : today) + '"]');
    if (row) row.classList.add('is-today');
  }

  /* ---------- Sticky CTA mobile ---------- */
  function initStickyCta() {
    var cta = document.querySelector('.sticky-cta');
    var hero = document.querySelector('.hero');
    if (!cta || !hero) return;
    var threshold = hero.offsetHeight - 100;
    var onScroll = function () {
      cta.classList.toggle('is-visible', window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Safety net: rivela TUTTO se GSAP non è mai partito ---------- */
  setTimeout(function () {
    if (window.__gsapReady) return;
    var els = document.querySelectorAll('.reveal, .hero__badge, .hero__title .word span, .hero__subtitle, .hero__cta-row, .hero__rating, .service-card');
    for (var i = 0; i < els.length; i++) {
      els[i].style.opacity = '1';
      els[i].style.transform = 'none';
    }
  }, 4000);

  function init() {
    initNavbar();
    initBurger();
    initAnchors();
    initHours();
    initStickyCta();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

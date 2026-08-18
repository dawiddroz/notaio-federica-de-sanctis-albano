/* animations.js — GSAP + ScrollTrigger: reveal bulletproof, MAI onLeaveBack */
(function () {
  'use strict';

  (function initGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      if (window.__gsapRetries === undefined) window.__gsapRetries = 0;
      if (++window.__gsapRetries > 32) return;
      setTimeout(initGSAP, 250);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    if (window.lenis && !window.__lenisSynced) {
      window.lenis.on('scroll', ScrollTrigger.update);
      window.__lenisSynced = true;
    }

    /* Pre-hide sotto la fold (blink prevention) */
    gsap.set('.reveal', { opacity: 0, y: 40 });

    /* Passata 1: griglie .reveal-grid con stagger sui figli */
    document.querySelectorAll('.reveal-grid').forEach(function (grid) {
      ScrollTrigger.create({
        trigger: grid,
        start: 'top 82%',
        once: true,
        onEnter: function () {
          gsap.fromTo(grid.querySelectorAll('.reveal'),
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
          );
        }
      });
    });

    /* Passata 2: ogni .reveal singolo fuori dalle griglie */
    document.querySelectorAll('.reveal').forEach(function (el) {
      if (el.closest('.reveal-grid')) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 82%',
        once: true,
        onEnter: function () {
          gsap.fromTo(el,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
          );
        }
      });
    });

    window.__gsapReady = true;
    ScrollTrigger.refresh();
  })();
})();

// Motion: GSAP + ScrollTrigger + SplitText, with Lenis smooth scroll.
// Rules (official GSAP guidance): animate only transform and opacity, one
// orchestrated timeline per moment, ScrollTriggers created top-to-bottom,
// pin only on large screens, pause what is off-screen, respect reduced motion.
// Content is fully visible without JavaScript.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;

  // Anchor links work with or without the libraries.
  let lenis = null;
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  if (!gsap || !ScrollTrigger) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);

  if (reduce) return; // everything is already visible and static

  // Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  if (Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(start);

  function start() {
    const ease = 'expo.out';

    // ── 1. Hero: one orchestrated page-load sequence ─────────────────────
    const intro = gsap.timeline({ defaults: { ease, duration: 1.2 } });
    intro
      .from('.rings i', { scale: 0.86, autoAlpha: 0, stagger: 0.08, duration: 1.8 }, 0)
      .from('.hero__title .line', { y: 48, autoAlpha: 0, stagger: 0.12 }, 0.1)
      .from('.hero__title .pill', { rotation: -16, scale: 0.78, autoAlpha: 0, ease: 'back.out(1.8)', duration: 1 }, 0.5)
      .from('#orb', { y: 40, autoAlpha: 0, duration: 1.4 }, 0.35)
      .from('.hero__sub > *', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 1 }, 0.65)
      .from('.tile', { y: 28, scale: 0.9, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.75);

    // Gentle float on the tiles (uses y), paused when the hero is off-screen.
    const float = gsap.timeline({ paused: true });
    gsap.utils.toArray('.tile').forEach((el, i) => {
      float.to(el, { y: -10, duration: 2.6 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }, i * 0.4);
    });
    intro.eventCallback('onComplete', () => float.play());

    // Hero exit, scrubbed to scroll. Uses yPercent so it never fights the float (y).
    // It also tells the 3D mirror how far we've scrolled: the glass capsule
    // closes the gap with the lavender one — the product's idea, in motion.
    gsap.timeline({
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1,
        onUpdate: (self) => { window.__mirrorProgress = self.progress; },
        onToggle: (self) => (self.isActive && intro.progress() === 1 ? float.play() : float.pause()),
      },
    })
      .to('.rings', { scale: 1.1, yPercent: 10, ease: 'none' }, 0)
      .to('.hero__title', { yPercent: -18, ease: 'none' }, 0)
      .to('.hero__sub', { yPercent: -40, autoAlpha: 0, ease: 'none' }, 0)
      .to('.tile', { yPercent: -120, autoAlpha: 0, ease: 'none', stagger: 0.04 }, 0);

    // ── 2. Statement: words fill in from faint to full as you read ───────
    if (SplitText) {
      const words = SplitText.create('.statement', { type: 'words' }).words;
      gsap.fromTo(words, { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 40%', scrub: true },
      });
    }

    // ── 3. How it works ──────────────────────────────────────────────────
    const mm = gsap.matchMedia();
    // Large screens: pin the section; the line fills and each step lights up in turn.
    mm.add('(min-width: 900px)', () => {
      const steps = gsap.utils.toArray('.step');
      gsap.set(steps, { opacity: 0.32 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.how', start: 'top top', end: '+=1400', pin: true, scrub: 1, anticipatePin: 1 },
      });
      tl.fromTo('.progress i', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: steps.length }, 0);
      steps.forEach((s, i) => {
        tl.to(s, { opacity: 1, yPercent: -4, duration: 0.45, ease: 'power2.out' }, i + 0.1);
      });
    });
    // Small screens: no pinning, steps simply arrive and the line fills once.
    mm.add('(max-width: 899px)', () => {
      gsap.set('.step', { y: 28, autoAlpha: 0 });
      ScrollTrigger.batch('.step', {
        start: 'top 88%', once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease, stagger: 0.08, overwrite: true }),
      });
      gsap.fromTo('.progress i', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease, scrollTrigger: { trigger: '.progress', start: 'top 85%', once: true } });
    });

    // ── 4. Section headings: words rise out of a mask ────────────────────
    gsap.utils.toArray('h2.split').forEach((h) => {
      const trigger = { trigger: h, start: 'top 85%', once: true };
      if (SplitText) {
        const split = SplitText.create(h, { type: 'words', mask: 'words' });
        gsap.from(split.words, { yPercent: 105, duration: 1.1, ease, stagger: 0.06, scrollTrigger: trigger });
      } else {
        gsap.from(h, { y: 24, autoAlpha: 0, duration: 1, ease, scrollTrigger: trigger });
      }
      const lead = h.nextElementSibling && h.nextElementSibling.classList.contains('lead') ? h.nextElementSibling : null;
      if (lead) gsap.from(lead, { y: 16, autoAlpha: 0, duration: 1, ease, delay: 0.15, scrollTrigger: trigger });
    });

    // ── 5. Cards arrive in batches ───────────────────────────────────────
    gsap.set('.reveal', { y: 28, autoAlpha: 0 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%', once: true, interval: 0.1,
      onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease, stagger: 0.08, overwrite: true }),
    });

    // ── 6. Data moments ──────────────────────────────────────────────────
    document.querySelectorAll('.count').forEach((el) => {
      const to = Number(el.dataset.to) || 0;
      const o = { v: 0 };
      gsap.to(o, {
        v: to, duration: 1.6, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onUpdate: () => { el.textContent = Math.round(o.v); },
      });
    });
    gsap.from('.track .grow', { scaleX: 0, duration: 1.4, ease, scrollTrigger: { trigger: '.track', start: 'top 90%', once: true } });
    // The batch chart grows with the scroll, so readers watch the spread form.
    gsap.fromTo('.bars i', { scaleY: 0 }, {
      scaleY: 1, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: '.bars', start: 'top 92%', end: 'top 45%', scrub: 1 },
    });

    // ── 7. Footer wordmark rises with the last bit of scroll ────────────
    gsap.fromTo('.word span, .word i', { yPercent: 100 }, {
      yPercent: 0, ease: 'none', stagger: 0.06,
      scrollTrigger: { trigger: '.word', start: 'top 100%', end: 'bottom 95%', scrub: 1 },
    });

    ScrollTrigger.refresh();
  }
})();

// Motion: GSAP + ScrollTrigger + SplitText, with Lenis smooth scroll.
// Rules (from the official GSAP performance guidance): animate only transform
// and opacity, use stagger instead of many tweens, pause what is off-screen,
// and respect prefers-reduced-motion. Content is fully visible without JS.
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

    // 1. One orchestrated page-load sequence for the hero.
    const intro = gsap.timeline({ defaults: { ease, duration: 1.2 } });
    intro
      .from('.rings i', { scale: 0.86, autoAlpha: 0, stagger: 0.08, duration: 1.8 }, 0)
      .from('.hero__title .line', { y: 48, autoAlpha: 0, stagger: 0.12 }, 0.1)
      .from('.hero__title .pill', { rotation: -16, scale: 0.78, autoAlpha: 0, ease: 'back.out(1.8)', duration: 1 }, 0.5)
      .from('#orb', { y: 40, autoAlpha: 0, duration: 1.4 }, 0.35)
      .from('.hero__sub > *', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 1 }, 0.65)
      .from('.tile', { y: 28, scale: 0.9, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.75);

    // Gentle float on the tiles, paused whenever the hero is off-screen.
    const float = gsap.timeline({ paused: true });
    gsap.utils.toArray('.tile').forEach((el, i) => {
      float.to(el, { y: -10, duration: 2.6 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }, i * 0.4);
    });
    intro.eventCallback('onComplete', () => float.play());
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onToggle: (self) => (self.isActive && intro.progress() === 1 ? float.play() : float.pause()),
    });

    // Subtle scroll depth on the hero background.
    gsap.to('.rings', { scale: 1.08, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });

    // 2. Section headings: words rise out of a mask.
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

    // 3. Cards and steps arrive in batches as they enter.
    gsap.set('.reveal', { y: 28, autoAlpha: 0 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%', once: true, interval: 0.1,
      onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease, stagger: 0.08, overwrite: true }),
    });

    // 4. Data moments: count, grow, rise.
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
    gsap.from('.bars i', { scaleY: 0, duration: 1.2, ease, stagger: 0.06, scrollTrigger: { trigger: '.bars', start: 'top 85%', once: true } });

    // 5. Footer wordmark.
    gsap.from('.word span, .word i', { yPercent: 100, duration: 1.3, ease, stagger: 0.08, scrollTrigger: { trigger: '.word', start: 'top 95%', once: true } });

    ScrollTrigger.refresh();
  }
})();

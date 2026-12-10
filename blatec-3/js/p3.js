/* Blatec 3: visualisations split into depth planes (far sky, house + ground, near foreground) */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
  const desk = matchMedia('(min-width: 1000px)').matches;
  const stacks = [...document.querySelectorAll('.p3')];
  stacks.forEach(st => { const box = st.parentElement, far = box.querySelector(':scope > img');
    if (!far) return;
    const sync = () => { const op = getComputedStyle(far).objectPosition; st.querySelectorAll('img').forEach(i => i.style.objectPosition = op); };
    sync(); addEventListener('resize', sync);
    /* when the page swaps the picture (house picker, map card) the cut-outs step aside */
    new MutationObserver(() => box.classList.toggle('p3off', !/img\/l\//.test(far.getAttribute('src') || ''))).observe(far, { attributes: true, attributeFilter: ['src'] });
  });
  if (RM || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const hero = document.querySelector('.p3h');
  stacks.forEach(st => { const box = st.parentElement, far = box.querySelector(':scope > img'), m = st.querySelector('.p3m'), n = st.querySelector('.p3n');
    if (box === hero) {
      const t = box.querySelector('.p3t'); gsap.set([m, n], { transformOrigin: '50% 0%' });
      gsap.fromTo(t, { yPercent: 55 }, { yPercent: 0, duration: 2, ease: 'expo.out', delay: .55 });
      gsap.fromTo(m, { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'expo.out', delay: .15 });
      gsap.fromTo(n, { scale: 1.2, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 2.2, ease: 'expo.out', delay: .15 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: 'top top', end: 'bottom top', scrub: true } });
      tl.to(t, { yPercent: 38, ease: 'none' }, 0).to(m, { yPercent: -4, scale: 1.1, ease: 'none' }, 0).to(n, { yPercent: -9, scale: 1.2, ease: 'none' }, 0);
      return;
    }
    const sc = { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true };
    if (!box.matches('.np, .nt__p') && far) gsap.fromTo(far, { yPercent: -6, scale: 1.16 }, { yPercent: 6, scale: 1.16, ease: 'none', scrollTrigger: sc });
    gsap.fromTo(m, { yPercent: -2.5, scale: 1.06 }, { yPercent: 2.5, scale: 1.06, ease: 'none', scrollTrigger: sc });
    gsap.fromTo(n, { yPercent: 2, scale: 1.14 }, { yPercent: -2, scale: 1.08, ease: 'none', scrollTrigger: sc });
  });
  if (!FINE || !desk) return;
  /* pointer: the far plate leans one way, the foreground the other */
  const Q = stacks.map(st => { const box = st.parentElement, far = box.querySelector(':scope > img'), t = box.querySelector('.p3t');
    const qt = (el, k) => el ? gsap.quickTo(el, k, { duration: 1.1, ease: 'power3' }) : () => {};
    return { box, fx: qt(far, 'x'), mx: qt(st.querySelector('.p3m'), 'x'), nx: qt(st.querySelector('.p3n'), 'x'), tx: qt(t, 'x'), my: qt(st.querySelector('.p3m'), 'y'), ny: qt(st.querySelector('.p3n'), 'y') }; });
  addEventListener('pointermove', e => { const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
    Q.forEach(o => { o.fx(x * 7); o.tx(x * -4); o.mx(x * -9); o.my(y * -3); o.nx(x * -20); o.ny(y * -6); }); }, { passive: true });
})();

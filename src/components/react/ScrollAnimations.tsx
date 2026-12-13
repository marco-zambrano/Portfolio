import { useEffect } from 'react';
import { ensureGsap, prefersReducedMotion } from '../../lib/motion';

/**
 * Animaciones del HTML: entrada del hero, parallax del hero al hacer scroll,
 * aparición de cada [data-reveal] y la marquesina que avanza con el scroll.
 */
export default function ScrollAnimations() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.from('.hero h1 .ln>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.35 });
      gsap.from('.hero .kicker,.hero .lede,.hero .cta,.hero .hint', {
        y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.7,
      });
      gsap.to('.hero .wrap', {
        yPercent: -18, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.closest('.hero')) return;
        gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
      });

      gsap.utils.toArray<HTMLElement>('.band .row').forEach((row) => {
        const dir = Number(row.dataset.dir);
        gsap.fromTo(
          row,
          { xPercent: dir > 0 ? -30 : 0 },
          { xPercent: dir > 0 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, []);

  return null;
}

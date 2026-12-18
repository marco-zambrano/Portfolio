import { useEffect } from 'react';
import { ensureGsap } from '../../lib/motion';

/**
 * Animaciones del HTML: entrada del hero, parallax del hero al hacer scroll,
 * y aparición de cada [data-reveal].
 */
export default function ScrollAnimations() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsap();

    const ctx = gsap.context(() => {
      if (document.querySelector('.hero')) heroIntro();
      // Páginas interiores: entrada del encabezado cuando el navegador no anima el cambio de página
      if (document.querySelector('.page-head') && !document.documentElement.classList.contains('vt')) {
        gsap.from('.page-head > *', { y: 26, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.05 });
      }
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.closest('.hero')) return;
        gsap.from(el, { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
      });
    });

    function heroIntro() {
      gsap.from('.hero h1 .ln>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.35 });
      gsap.from('.hero .kicker,.hero .lede,.hero .cta,.hero .hero-mail,.hero .hint', {
        y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.7,
      });
      gsap.to('.hero .wrap', {
        yPercent: -18, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, []);

  return null;
}

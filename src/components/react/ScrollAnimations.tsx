import { useEffect } from 'react';
import { ensureGsap } from '../../lib/motion';

/**
 * Animaciones del HTML: parallax del hero al hacer scroll y aparición de cada
 * [data-reveal]. La entrada del hero es CSS (global.css): si la hiciera el JS,
 * el texto ya pintado se escondería al cargar y parpadearía.
 */
export default function ScrollAnimations() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsap();

    const ctx = gsap.context(() => {
      if (document.querySelector('.hero')) heroParallax();
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.closest('.hero')) return;
        // Al recargar a media página, lo que ya está a la vista se queda como está
        if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
        gsap.from(el, { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
      });
    });

    function heroParallax() {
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

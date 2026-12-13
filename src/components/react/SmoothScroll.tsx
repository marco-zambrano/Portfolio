import { useEffect } from 'react';
import Lenis from 'lenis';
import { ensureGsap, prefersReducedMotion, setLenis } from '../../lib/motion';

/**
 * Scroll suave con Lenis sincronizado con GSAP ScrollTrigger,
 * y navegación animada para todos los enlaces internos (#ancla).
 */
export default function SmoothScroll() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsap();
    const reduce = prefersReducedMotion();
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time) => lenis!.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!a) return;
      // Enlaces aún sin destino (LinkedIn, CV) no hacen nada
      if (a.hasAttribute('data-pending')) {
        e.preventDefault();
        return;
      }
      const id = a.getAttribute('href')!;
      const el = document.querySelector<HTMLElement>(id);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      if (id !== '#top') {
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

import { useEffect } from 'react';
import Lenis from 'lenis';
import { ensureGsap, setLenis } from '../../lib/motion';
import { emitTravel } from '../../lib/sceneEvents';

/**
 * Scroll suave con Lenis sincronizado con GSAP ScrollTrigger,
 * y navegación animada para todos los enlaces internos (#ancla).
 */
export default function SmoothScroll() {
  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsap();
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);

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
      const target = id === '#top' ? 0 : el.getBoundingClientRect().top + lenis.scroll - 72;
      // La escena se entera del viaje para mostrar el descenso (o el ascenso) acelerado
      emitTravel({ to: id.slice(1), duration: 2.2, from: lenis.scroll, target });
      lenis.scrollTo(el, { offset: -parseFloat(getComputedStyle(el).scrollMarginTop) || 0, duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
      if (id !== '#top') {
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

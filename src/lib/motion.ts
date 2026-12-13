import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

let registered = false;

/** Registra ScrollTrigger una sola vez (solo en el navegador). */
export function ensureGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mismo punto de corte que el CSS: por debajo se simplifican 3D y pipeline. */
export const isSmallScreen = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;

/** Instancia compartida de Lenis entre islas (los módulos se comparten en la página). */
let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;
export const setLenis = (l: Lenis | null) => {
  lenisInstance = l;
};

export const scrollPosition = () => lenisInstance?.scroll ?? window.scrollY;

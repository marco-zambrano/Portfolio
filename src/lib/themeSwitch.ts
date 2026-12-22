import { ahead, cover, drawRings, easeInOut, inkEdge } from './ink';
import { getLenis } from './motion';
import { applyTheme, getTheme, saveTheme, savedTheme, switching, type Theme } from './theme';

/** Un poco más que el viaje entre páginas: aquí se alcanza a ver lo que aparece dentro. */
const MS = 700;

/**
 * Cambia de tema con la misma expansión del viaje entre páginas: desde el
 * botón crece la mancha de tinta con sus anillos por delante, y dentro de ella
 * aparece la página con el otro tema. El navegador guarda una imagen de la
 * página anterior (View Transitions) y la nueva se recorta con el contorno de
 * la mancha. Todo lo pesado ocurre antes de empezar a moverse.
 */
export async function switchTheme(x: number, y: number) {
  if (switching.active) return;
  const to: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  saveTheme(to);
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(to);
    return;
  }

  const root = document.documentElement;
  const lenis = getLenis();
  switching.active = true;
  root.classList.add('theming');
  lenis?.stop();
  const rings = createRings();
  const vt = document.startViewTransition(() => applyTheme(to));
  // Si el navegador no llega a dibujar (ventana tapada), no se espera para siempre
  const giveUp = setTimeout(() => vt.skipTransition(), 2500);
  // Pestaña oculta o cambio de tamaño: el tema cambia igual, solo se pierde la animación
  vt.ready.then(expand, () => {});
  await vt.finished.catch(() => {});
  clearTimeout(giveUp);
  rings.remove();
  lenis?.start();
  root.classList.remove('theming');
  switching.active = false;

  function expand() {
    const R = cover(x, y);
    // En móvil la imagen incluye la barra del navegador: el centro se baja esa altura
    const box = parseFloat(getComputedStyle(root, '::view-transition-group(root)').height) || innerHeight;
    const top = Math.max(0, box - innerHeight);
    const STEPS = 28;
    const clip = root.animate(
      Array.from({ length: STEPS + 1 }, (_, i) => {
        const k = i / STEPS;
        const edge = inkEdge(x, y + top, R * easeInOut(k), (k * MS) / 1000, 1.4 - k * 0.6);
        return { clipPath: `polygon(${edge.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join()})` };
      }),
      { duration: MS, fill: 'both', pseudoElement: '::view-transition-new(root)' },
    );
    const tick = () => {
      if (!switching.active) return;
      const k = Math.min(1, Number(clip.currentTime ?? 0) / MS);
      rings.draw(x, y, R * easeInOut(k), k);
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }
}

/** Lienzo de los anillos, por encima de las dos imágenes. */
function createRings() {
  const cv = document.createElement('canvas');
  cv.className = 'theme-rings';
  cv.setAttribute('aria-hidden', 'true');
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  const g = cv.getContext('2d')!;
  g.scale(dpr, dpr);
  document.body.append(cv);
  return {
    draw(x: number, y: number, r: number, k: number) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      drawRings(g, x, y, ahead(r), 1 - k * 0.8, (k * MS) / 1000);
    },
    remove: () => cv.remove(),
  };
}

/** Al volver con "atrás", o si se cambia en otra pestaña, la página toma el tema guardado. */
export function syncTheme() {
  if (!switching.active && savedTheme() !== getTheme()) applyTheme(savedTheme());
}

import { useEffect, useRef } from 'react';
import { createWorld } from '../../scene/world';
import { isSmallScreen, scrollPosition } from '../../lib/motion';
import { markSceneReady, onSceneReady } from '../../lib/sceneEvents';

/**
 * Lienzo WebGL fijo detrás de la página. La cámara baja por los estratos según
 * el scroll. Solo si el navegador no puede crear un contexto WebGL se usa la
 * versión estática; el motivo queda en <html data-fallback> y en la consola.
 */
export default function Scene3D() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fallback = (reason: string) => {
      const root = document.documentElement;
      root.classList.add('static');
      root.dataset.fallback = reason;
      console.warn(`[portafolio] Modo estático: ${reason}`);
      markSceneReady();
    };
    if (!canvas.current) {
      fallback('no se encontró el canvas');
      return;
    }
    let world: ReturnType<typeof createWorld>;
    try {
      world = createWorld(canvas.current, { small: isSmallScreen(), getScroll: scrollPosition });
    } catch (err) {
      fallback(err instanceof Error ? err.message : String(err));
      return;
    }
    const el = canvas.current;
    const off = onSceneReady(() => el.classList.add('on'));
    return () => {
      off();
      world.dispose();
    };
  }, []);

  return <canvas id="gl" ref={canvas} aria-hidden="true" />;
}

import { useEffect, useRef } from 'react';
import { createWorld } from '../../scene/world';
import { isSmallScreen, prefersReducedMotion, scrollPosition } from '../../lib/motion';
import { markSceneReady } from '../../lib/sceneEvents';

/**
 * Lienzo WebGL fijo detrás de la página. La cámara baja por los estratos según
 * el scroll. Con movimiento reducido o sin WebGL se usa la versión estática.
 */
export default function Scene3D() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fallback = () => {
      document.documentElement.classList.add('static');
      markSceneReady();
    };
    if (prefersReducedMotion() || !canvas.current) {
      fallback();
      return;
    }
    let world: ReturnType<typeof createWorld>;
    try {
      world = createWorld(canvas.current, { small: isSmallScreen(), getScroll: scrollPosition });
    } catch {
      fallback();
      return;
    }
    return () => world.dispose();
  }, []);

  return <canvas id="gl" ref={canvas} aria-hidden="true" />;
}

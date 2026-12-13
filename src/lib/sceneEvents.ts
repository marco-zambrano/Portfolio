/**
 * Canal mínimo entre la escena 3D y otras islas (loader, medidor de profundidad).
 * Cada isla es un bundle independiente, así que se comunican con eventos de window.
 */
export type DepthDetail = { depth: number; name: string };

declare global {
  interface Window {
    __sceneReady?: boolean;
  }
  interface WindowEventMap {
    'scene:ready': Event;
    'scene:depth': CustomEvent<DepthDetail>;
  }
}

export function markSceneReady() {
  if (window.__sceneReady) return;
  window.__sceneReady = true;
  window.dispatchEvent(new Event('scene:ready'));
}

/** Llama a cb cuando la escena pintó su primer fotograma (o si ya lo hizo). */
export function onSceneReady(cb: () => void) {
  if (window.__sceneReady) {
    cb();
    return () => {};
  }
  window.addEventListener('scene:ready', cb, { once: true });
  return () => window.removeEventListener('scene:ready', cb);
}

export function emitDepth(detail: DepthDetail) {
  window.dispatchEvent(new CustomEvent('scene:depth', { detail }));
}

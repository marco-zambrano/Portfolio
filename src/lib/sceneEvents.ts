/**
 * Canal mínimo entre la escena 3D y otras islas (medidor, portal de proyectos).
 * Cada isla es un bundle independiente, así que se comunican con eventos de window.
 */
export type DepthDetail = {
  /** Profundidad en km. */
  depth: number;
  tempC: number;
  gpa: number;
  /** Capa actual (índice en LAYERS) y progreso dentro de ella. */
  index: number;
  t: number;
};

/**
 * Apertura o cierre de un proyecto. `x`/`y` es el centro de la tarjeta en
 * coordenadas normalizadas (-1..1), para que la escena anime desde ahí.
 */
export type PortalDetail = { phase: 'open' | 'close'; index: number; name: string; x: number; y: number };

/** Viaje por el menú: la escena puede acelerar el descenso de forma visible. */
export type TravelDetail = { to: string; duration: number; from: number; target: number };

/** Ondas sísmicas: un clic en el fondo (fuera del contenido). x/y normalizados. */
export type QuakeDetail = { x: number; y: number };

declare global {
  interface Window {
    __sceneReady?: boolean;
    /**
     * Milisegundos que la escena necesita para su animación antes de mostrar
     * la vista del proyecto. Cada concepto lo fija al crearse.
     */
    __portalDelay?: number;
  }
  interface WindowEventMap {
    'scene:ready': Event;
    'scene:depth': CustomEvent<DepthDetail>;
    'scene:portal': CustomEvent<PortalDetail>;
    'scene:travel': CustomEvent<TravelDetail>;
    'scene:quake': CustomEvent<QuakeDetail>;
    /** El tema ya cambió en el DOM (<html data-theme>): quien dibuja sus propios colores redibuja en el acto. */
    'theme:change': Event;
    /** Los textos ya cambiaron de idioma en el DOM (<html lang>): quien dibuja los suyos los redibuja. */
    'lang:change': Event;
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

export function emitPortal(detail: PortalDetail) {
  window.dispatchEvent(new CustomEvent('scene:portal', { detail }));
}

export function emitTravel(detail: TravelDetail) {
  window.dispatchEvent(new CustomEvent('scene:travel', { detail }));
}

export function emitQuake(detail: QuakeDetail) {
  window.dispatchEvent(new CustomEvent('scene:quake', { detail }));
}

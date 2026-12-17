import type * as THREE from 'three';

/** Recursos compartidos que recibe cada capa al construirse. */
export interface SceneContext {
  scene: THREE.Scene;
  /** Pantalla pequeña: menos geometría y partículas. */
  small: boolean;
  /** Tiempo global para los shaders. */
  uniforms: { uT: { value: number } };
  /** Niebla para los ShaderMaterial que la calculan a mano. */
  fogUniforms: { uFog: { value: THREE.Color }; uFogD: { value: number } };
}

/** Estado de cada fotograma que reciben las capas. */
export interface FrameState {
  /** Segundos desde el inicio y delta del fotograma. */
  T: number;
  dt: number;
  /** Altura actual (suavizada) de la cámara: decide qué capas se dibujan. */
  cy: number;
  /** Posición del scroll en píxeles. */
  scroll: number;
  /** Velocidad del scroll (px/s, suavizada). */
  velocity: number;
  camera: THREE.PerspectiveCamera;
  /** Puntero en coordenadas normalizadas (-1..1). */
  pointer: THREE.Vector2;
}

/** Una capa del mundo 3D: objetos propios y su animación por fotograma. */
export interface Layer {
  update(frame: FrameState): void;
}

import * as THREE from 'three';
import { LAYERS } from '../lib/geology';

/**
 * Piezas compartidas por los conceptos de escena: renderer tolerante,
 * matemáticas pequeñas, colores por capa, texturas de canvas y un pase de
 * post-proceso de pantalla completa.
 */

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
/** Amortiguación independiente de los fps: k es la fracción que queda tras 1 s. */
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.pow(k, dt));
export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Crea el renderer probando de la configuración más exigente a la más segura:
 * algunos drivers rechazan antialias o la GPU dedicada pero aceptan el resto.
 */
export function createRenderer(canvas: HTMLCanvasElement, small: boolean, extra: THREE.WebGLRendererParameters = {}) {
  const attempts: THREE.WebGLRendererParameters[] = [
    { antialias: !small, powerPreference: 'high-performance', ...extra },
    { antialias: false, powerPreference: 'default', ...extra },
    { antialias: false, powerPreference: 'low-power', precision: 'mediump', ...extra },
  ];
  let lastError: unknown;
  for (const params of attempts) {
    try {
      const r = new THREE.WebGLRenderer({ canvas, ...params });
      r.outputColorSpace = THREE.SRGBColorSpace;
      return r;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('WebGL no disponible');
}

/** Colores de roca y de calor de cada capa, en el orden de LAYERS. */
export const ROCK = LAYERS.map((l) => new THREE.Color(l.rock));
export const GLOW = LAYERS.map((l) => new THREE.Color(l.glow));

/** Color de roca interpolado para una capa y su progreso. */
export function rockAt(index: number, t: number, out = new THREE.Color()) {
  const a = ROCK[Math.min(ROCK.length - 1, index)];
  const b = ROCK[Math.min(ROCK.length - 1, index + 1)];
  return out.copy(a).lerp(b, smooth(t));
}

/** Textura dibujada en un canvas 2D. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Halo radial aditivo (para puntas incandescentes, lámparas y núcleos). */
export function glowSprite(size: number, inner = 'rgba(255,176,112,1)', mid = 'rgba(255,90,31,.55)') {
  const map = canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, inner);
    r.addColorStop(0.25, mid);
    r.addColorStop(1, 'rgba(255,90,31,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.setScalar(size);
  return s;
}

/**
 * Post-proceso de un pase: la escena se dibuja en una textura y un shader de
 * pantalla completa la compone (calor, viñeta, aberración, estelas…). El
 * fragment recibe `tScene`, `uRes`, `uT` y los uniforms extra.
 */
export function createPost(renderer: THREE.WebGLRenderer, fragment: string, extra: Record<string, THREE.IUniform> = {}) {
  const target = new THREE.WebGLRenderTarget(2, 2, { samples: 0, type: THREE.HalfFloatType });
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const uniforms: Record<string, THREE.IUniform> = {
    tScene: { value: target.texture },
    uRes: { value: new THREE.Vector2(1, 1) },
    uT: { value: 0 },
    ...extra,
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: fragment,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(geo, mat);
  quad.frustumCulled = false;
  const postScene = new THREE.Scene();
  postScene.add(quad);
  const cam = new THREE.Camera();

  return {
    uniforms,
    setSize(w: number, h: number, dpr: number) {
      target.setSize(Math.max(1, Math.floor(w * dpr)), Math.max(1, Math.floor(h * dpr)));
      (uniforms.uRes.value as THREE.Vector2).set(w * dpr, h * dpr);
    },
    render(scene: THREE.Scene, camera: THREE.Camera) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, cam);
    },
    dispose() {
      target.dispose();
      mat.dispose();
      geo.dispose();
    },
  };
}

/** Libera geometrías, materiales y texturas de toda la escena. */
export function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    mats.forEach((mat) => {
      Object.values(mat).forEach((v) => v instanceof THREE.Texture && v.dispose());
      mat.dispose();
    });
  });
}

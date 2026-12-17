import * as THREE from 'three';
import type { FrameState, SceneContext } from './types';
import { markSceneReady } from '../lib/sceneEvents';
import { backgroundAt, pageProgress } from '../lib/atmosphere';
import { createSurface } from './layers/surface';
import { createSection } from './layers/section';

export interface WorldOptions {
  small: boolean;
  getScroll: () => number;
}

/**
 * Crea el renderer probando de la configuración más exigente a la más segura:
 * algunos drivers rechazan antialias o la GPU dedicada pero aceptan el resto.
 */
function createRenderer(canvas: HTMLCanvasElement, small: boolean) {
  const attempts: THREE.WebGLRendererParameters[] = [
    { antialias: !small, powerPreference: 'high-performance' },
    { antialias: false, powerPreference: 'default' },
    { antialias: false, powerPreference: 'low-power', precision: 'mediump' },
  ];
  let lastError: unknown;
  for (const params of attempts) {
    try {
      return new THREE.WebGLRenderer({ canvas, ...params });
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('WebGL no disponible');
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Profundidad de la cima del núcleo. */
const CORE_Y = -300;

/** Encuadre de la portada (no cambia). */
const TOP = { y: 24, ly: -2, r: 38, a: (20 * Math.PI) / 180 };
/** Vista lateral del corte: la cámara mira el plano z = 0 desde el frente. */
const SIDE = { r: 62, a: Math.PI / 2, lift: 5 };
/** Altura a la que mira la cámara al terminar el giro y al llegar al núcleo. */
const LOOK_START = -12;
const LOOK_END = CORE_Y + 24;
/** La punta de la perforación va un poco por debajo del centro de la pantalla. */
const TIP_BELOW = 9;
const CRATER_Y = -9;

type Shot = { y: number; ly: number; r: number; a: number; t: number };

/**
 * Escena completa. La portada es la superficie topográfica vista desde arriba.
 * Al hacer scroll la cámara gira hacia un costado mientras la superficie se
 * corta como una rebanada, y queda un corte lateral de la Tierra: la
 * perforación baja desde el cráter atravesando un estrato por sección hasta
 * llegar al núcleo, que es la sección de contacto.
 */
export function createWorld(canvas: HTMLCanvasElement, { small, getScroll }: WorldOptions) {
  const renderer = createRenderer(canvas, small);
  // La portada se dibuja a resolución completa; dentro del corte (que cubre toda
  // la pantalla con un shader por píxel) basta con un poco menos
  const DPR_TOP = Math.min(devicePixelRatio, small ? 1.5 : 2);
  const DPR_DEEP = Math.min(devicePixelRatio, small ? 1 : 1.5);
  let dpr = DPR_TOP;
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#e8e0d0');
  scene.background = bg;
  const fog = new THREE.FogExp2(bg.clone(), 0.01);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 500);

  const ctx: SceneContext = {
    scene,
    small,
    uniforms: { uT: { value: 0 } },
    fogUniforms: { uFog: { value: bg }, uFogD: { value: 0.01 } },
  };
  const surface = createSurface(ctx);
  const section = createSection(ctx, { coreY: CORE_Y });

  /** Scroll en el que termina el giro hacia la vista lateral. */
  const entry = () => innerHeight * 0.9;
  const maxScroll = () => Math.max(entry() + 1, document.documentElement.scrollHeight - innerHeight);

  /** Encuadre para un scroll dado. */
  const shotAt = (s: number, out: Shot) => {
    const e = entry();
    if (s <= e) {
      const t = smooth(Math.max(0, s / e));
      out.t = t;
      out.r = lerp(TOP.r, SIDE.r, t);
      out.a = lerp(TOP.a, SIDE.a, t);
      out.ly = lerp(TOP.ly, LOOK_START, t);
      out.y = lerp(TOP.y, LOOK_START + SIDE.lift, t);
      return out;
    }
    const u = Math.min(1, (s - e) / (maxScroll() - e));
    out.t = 1;
    out.r = SIDE.r;
    out.a = SIDE.a;
    out.ly = lerp(LOOK_START, LOOK_END, u);
    out.y = out.ly + SIDE.lift;
    return out;
  };

  /** Scroll en el que la cámara mira a una profundidad dada (inverso de shotAt dentro del corte). */
  const scrollAtDepth = (y: number) => {
    const e = entry();
    if (y >= LOOK_START) return 0;
    return e + ((LOOK_START - y) / (LOOK_START - LOOK_END)) * (maxScroll() - e);
  };

  // Estratos (uno por sección) y color de cada profundidad, igual al fondo de la página
  const tmp: Shot = { y: 0, ly: 0, r: 0, a: 0, t: 0 };
  const measure = () => {
    const ys = [...document.querySelectorAll<HTMLElement>('main section[data-name]')].map((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      return shotAt(top - innerHeight * 0.5, tmp).ly;
    });
    section.setBounds(ys);
    const max = document.documentElement.scrollHeight - innerHeight;
    section.setGradient((y) => backgroundAt(max > 0 ? scrollAtDepth(y) / max : 0));
  };

  // En escritorio el corte se desplaza a la derecha para dejar el texto libre
  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else camera.clearViewOffset();
    camera.fov = w < 600 ? 62 : 48;
    camera.updateProjectionMatrix();
    measure();
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  const bodyObserver = new ResizeObserver(measure);
  bodyObserver.observe(document.body);

  // Puntero: crudo para las ondas de la superficie, suavizado para el parallax
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  addEventListener('pointermove', onPointer);

  const frame: FrameState = { T: 0, dt: 0, cy: TOP.y, scroll: 0, velocity: 0, camera, pointer };
  const shot: Shot = { ...tmp };
  let last = performance.now();
  let lastScroll = getScroll();
  let first = true;
  let raf = 0;

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame.T += dt;
    frame.dt = dt;
    ctx.uniforms.uT.value = frame.T;
    frame.scroll = getScroll();
    if (dt > 0) frame.velocity = lerp(frame.velocity, (frame.scroll - lastScroll) / dt, 1 - Math.pow(0.001, dt));
    lastScroll = frame.scroll;

    const rgb = backgroundAt(pageProgress(frame.scroll));
    bg.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
    fog.color.copy(bg);

    shotAt(frame.scroll, shot);
    const t = shot.t;
    // La superficie se corta de atrás hacia adelante mientras la cámara gira
    surface.setCut(t > 0.001 ? lerp(90, 0, smooth(Math.min(1, t * 1.25))) : 999);
    section.setVisible(t > 0.001);
    // Ya en el corte, la superficie queda fuera de cuadro: no se dibuja
    const deep = t >= 1 && shot.ly < LOOK_START - 34;
    surface.setVisible(!deep);
    const wantDpr = deep ? DPR_DEEP : DPR_TOP;
    if (wantDpr !== dpr) {
      dpr = wantDpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(innerWidth, innerHeight, false);
    }
    // Sin niebla en el corte: se ve nítido de lado
    fog.density = lerp(0.01, 0.004, t);
    ctx.fogUniforms.uFogD.value = fog.density;

    pointerSmooth.lerp(pointer, 1 - Math.pow(0.02, dt));
    const ang = shot.a + pointerSmooth.x * lerp(0.08, 0.05, t);
    camera.position.set(Math.cos(ang) * shot.r, shot.y + pointerSmooth.y * lerp(1.2, 2, t), Math.sin(ang) * shot.r);
    camera.lookAt(0, shot.ly, 0);
    frame.cy = shot.y;

    surface.update(frame);
    // La perforación avanza con el descenso, desde el fondo del cráter hasta el núcleo
    const tip = Math.max(CORE_Y + 1, Math.min(CRATER_Y, shot.ly - TIP_BELOW * t));
    section.update(frame, tip);
    renderer.render(scene, camera);

    if (first) {
      first = false;
      markSceneReady();
    }
  };
  raf = requestAnimationFrame(loop);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('load', measure);
      removeEventListener('pointermove', onPointer);
      bodyObserver.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => {
          Object.values(mat).forEach((v) => v instanceof THREE.Texture && v.dispose());
          mat.dispose();
        });
      });
      renderer.dispose();
    },
  };
}

import * as THREE from 'three';
import type { FrameState, Layer, SceneContext } from './types';
import { markSceneReady } from '../lib/sceneEvents';
import { backgroundAt, isDark, pageProgress } from '../lib/atmosphere';
import { createSurface } from './layers/surface';
import { createShaft } from './layers/shaft';
import { createDust } from './layers/dust';
import { createCore } from './layers/core';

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
const INK = new THREE.Color('#1b1612');
const BONE = new THREE.Color('#efe7da');

/** Profundidad del núcleo y altura final de la cámara, justo encima de él. */
const CORE_Y = -300;
const END_CY = CORE_Y + 52;

/** Encuadre de la portada (no cambia) y encuadre al entrar al pozo. */
const TOP = { cy: 24, ly: -2, r: 38, a: (20 * Math.PI) / 180, fd: 0.01 };
const IN = { cy: -14, r: 1.5, a: (70 * Math.PI) / 180, fd: 0.022 };
/** Hacia dónde mira la cámara dentro del pozo: abajo y un poco hacia la pared. */
const LOOK_DOWN = 34;
const LOOK_SIDE = 4;

type Shot = { cy: number; r: number; a: number; lx: number; ly: number; lz: number; fd: number };

/**
 * Escena completa: la superficie de la portada y, debajo del cráter, un pozo
 * de curvas de nivel que la cámara recorre con el scroll. Cada sección es un
 * estrato (con su frontera de acento) y al final del recorrido está el núcleo.
 */
export function createWorld(canvas: HTMLCanvasElement, { small, getScroll }: WorldOptions) {
  const renderer = createRenderer(canvas, small);
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#e8e0d0');
  scene.background = bg;
  const fog = new THREE.FogExp2(bg.clone(), TOP.fd);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 500);

  const ctx: SceneContext = {
    scene,
    small,
    uniforms: { uT: { value: 0 } },
    fogUniforms: { uFog: { value: bg }, uFogD: { value: TOP.fd } },
  };
  const surface = createSurface(ctx);
  const shaft = createShaft(ctx, CORE_Y + 12);
  const dust = createDust(ctx);
  const core = createCore(ctx, CORE_Y);
  const layers: Layer[] = [surface, shaft, dust, core];

  /** Scroll en el que la cámara termina de entrar al pozo. */
  const entry = () => innerHeight * 0.9;

  /** Encuadre de la cámara para un scroll dado. */
  const shotAt = (s: number, out: Shot) => {
    const e = entry();
    const max = Math.max(e + 1, document.documentElement.scrollHeight - innerHeight);
    if (s <= e) {
      // Portada → boca del pozo; la niebla sube a mitad de camino para tapar el cruce de la superficie
      const t = smooth(Math.max(0, s / e));
      out.cy = lerp(TOP.cy, IN.cy, t);
      out.r = lerp(TOP.r, IN.r, t);
      out.a = lerp(TOP.a, IN.a, t);
      const la = out.a + Math.PI;
      out.lx = Math.cos(la) * LOOK_SIDE * t;
      out.lz = Math.sin(la) * LOOK_SIDE * t;
      out.ly = lerp(TOP.ly, IN.cy - LOOK_DOWN, t);
      out.fd = lerp(TOP.fd, IN.fd, t) + Math.pow(Math.sin(Math.PI * t), 2) * 0.2;
      return out;
    }
    // Dentro del pozo: baja de forma lineal hasta el núcleo, girando despacio
    const u = Math.min(1, (s - e) / (max - e));
    out.cy = lerp(IN.cy, END_CY, u);
    out.r = IN.r;
    out.a = IN.a + u * 2.4;
    const la = out.a + Math.PI;
    out.lx = Math.cos(la) * LOOK_SIDE;
    out.lz = Math.sin(la) * LOOK_SIDE;
    out.ly = out.cy - LOOK_DOWN;
    out.fd = IN.fd;
    return out;
  };

  // Una frontera de estrato por sección, a la profundidad a la que empieza
  const tmpShot: Shot = { cy: 0, r: 0, a: 0, lx: 0, ly: 0, lz: 0, fd: 0 };
  const measure = () => {
    const ys = [...document.querySelectorAll<HTMLElement>('main section[data-name]')].map((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      return shotAt(top - innerHeight * 0.5, tmpShot).cy - 4;
    });
    shaft.setBoundaries(ys);
  };

  // En escritorio el eje se desplaza a la derecha para dejar el texto libre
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

  const frame: FrameState = { T: 0, dt: 0, cy: TOP.cy, scroll: 0, velocity: 0, camera, pointer };
  const shot: Shot = { ...tmpShot };
  const ink = INK.clone();
  const inkTarget = new THREE.Color();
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

    // Fondo y niebla con el mismo color que el resto de la página
    const rgb = backgroundAt(pageProgress(frame.scroll));
    bg.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
    fog.color.copy(bg);

    // Trazos del pozo: oscuros sobre fondo claro, claros sobre fondo oscuro
    inkTarget.copy(isDark(rgb) ? BONE : INK);
    ink.lerp(inkTarget, first ? 1 : 1 - Math.pow(0.05, dt));
    shaft.setInk(ink);
    dust.setInk(ink);

    shotAt(frame.scroll, shot);
    fog.density = shot.fd;
    ctx.fogUniforms.uFogD.value = shot.fd;

    pointerSmooth.lerp(pointer, 1 - Math.pow(0.02, dt));
    const inside = frame.scroll > entry() * 0.5;
    const ang = shot.a + pointerSmooth.x * (inside ? 0.25 : 0.08);
    camera.position.set(Math.cos(ang) * shot.r, shot.cy + pointerSmooth.y * (inside ? 0.6 : 1.2), Math.sin(ang) * shot.r);
    camera.lookAt(shot.lx + pointerSmooth.x * (inside ? 2.5 : 0), shot.ly, shot.lz);
    frame.cy = shot.cy;

    for (const layer of layers) layer.update(frame);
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

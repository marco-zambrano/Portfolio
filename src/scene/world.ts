import * as THREE from 'three';
import { CameraRig } from './rig';
import type { FrameState, Layer, SceneContext } from './types';
import { emitDepth, markSceneReady } from '../lib/sceneEvents';
import { createSurface } from './layers/surface';
import { createShaft } from './layers/shaft';
import { createStrata } from './layers/strata';
import { createPanes } from './layers/panes';
import { createInfra } from './layers/infra';
import { createCore } from './layers/core';
import { createSamples } from './layers/samples';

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

/**
 * Crea el mundo 3D sobre el canvas fijo del fondo. Lanza un error si no hay
 * WebGL (quien lo llama muestra entonces la versión estática).
 */
export function createWorld(canvas: HTMLCanvasElement, { small, getScroll }: WorldOptions) {
  const renderer = createRenderer(canvas, small);
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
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

  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x2b2420, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(20, 40, 15);
  scene.add(sun);

  // Capas: superficie → muestras (proyectos, bajo la superficie) → interfaz → infraestructura → núcleo
  const layers: Layer[] = [
    createSurface(ctx),
    createShaft(ctx),
    createStrata(ctx),
    createPanes(ctx),
    createInfra(ctx),
    createCore(ctx),
    createSamples(ctx),
  ];

  const rig = new CameraRig();

  // Tamaño y encuadre: en escritorio el eje se desplaza a la derecha para dejar el texto libre
  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else camera.clearViewOffset();
    camera.fov = w < 600 ? 62 : 48;
    camera.updateProjectionMatrix();
    rig.measure();
  };
  resize();
  const measure = () => rig.measure();
  addEventListener('resize', resize);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  // Si el contenido cambia de alto (fuentes, islas hidratadas), recalcula los anclajes
  const bodyObserver = new ResizeObserver(measure);
  bodyObserver.observe(document.body);

  // Puntero: crudo para el raycast de la superficie, suavizado para el parallax de cámara
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  addEventListener('pointermove', onPointer);

  const meta = document.querySelector('meta[name=theme-color]');
  const frame: FrameState = { T: 0, dt: 0, cy: 0, scroll: 0, camera, pointer };
  let last = performance.now();
  let first = true;
  let lastName = '';
  let raf = 0;

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame.T += dt;
    frame.dt = dt;
    ctx.uniforms.uT.value = frame.T;

    frame.scroll = getScroll();
    const near = rig.sample(frame.scroll);
    rig.step(dt, first);
    pointerSmooth.lerp(pointer, 1 - Math.pow(0.02, dt));
    rig.apply(camera, pointerSmooth);

    const cur = rig.current;
    bg.copy(cur.col);
    fog.color.copy(cur.col);
    fog.density = cur.fd;
    ctx.fogUniforms.uFogD.value = cur.fd;
    frame.cy = cur.cy;

    for (const layer of layers) layer.update(frame);
    renderer.render(scene, camera);

    if (first) {
      first = false;
      markSceneReady();
    }

    const depth = Math.max(0, Math.round(-cur.cy * 9));
    const name = cur.cy > -14 || !near ? 'Superficie' : near.name;
    emitDepth({ depth, name });
    if (name !== lastName) {
      lastName = name;
      meta?.setAttribute('content', '#' + cur.col.getHexString());
    }
    raf = requestAnimationFrame(loop);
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

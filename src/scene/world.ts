import * as THREE from 'three';
import type { SceneContext } from './types';
import { markSceneReady, type PortalDetail, type QuakeDetail } from '../lib/sceneEvents';
import { backgroundAt, pageProgress } from '../lib/atmosphere';
import { getTheme, switching } from '../lib/theme';
import { createDepthModel, LAYERS } from '../lib/geology';
import { clamp01, createRenderer, damp, disposeScene, lerp, reducedMotion, smooth } from './kit';
import { createSurface } from './layers/surface';
import { paint } from './palette';
import { createPath, LENGTH } from './pozo/path';
import { createTunnel, lineUniforms } from './pozo/lines';
import { createCore, createStrata, OUT_DIR } from './pozo/strata';

export interface WorldOptions {
  small: boolean;
  getScroll: () => number;
}

const S0 = 4;
const S_END = LENGTH - 6;
const TOP_POS = new THREE.Vector3(Math.cos(0.35) * 38, 24, Math.sin(0.35) * 38);
const TOP_LOOK = new THREE.Vector3(0, -2, 0);
/** Distancia de la vista exterior al pozo. */
const OUT_DIST = 78;
/** Derecha de la vista exterior: se mira un poco a la izquierda del pozo para dejarlo a la derecha. */
const OUT_RIGHT = new THREE.Vector3().crossVectors(OUT_DIR.clone().negate(), new THREE.Vector3(0, 1, 0)).normalize();

/**
 * Concepto 1 · El pozo, en línea. Todo se dibuja con trazos finos sobre el
 * color arena de la portada, como las curvas de nivel del terreno:
 *
 * 1. Portada: la superficie topográfica vista desde arriba.
 * 2. Proyectos y experiencia: la cámara entra al cráter y baja por dentro
 *    del pozo, que es una sucesión de anillos; cada frontera de capa es un
 *    anillo de acento.
 * 3. Stack y agentes: la cámara sale y mira el pozo desde afuera, sobre un
 *    corte de la Tierra con el nombre de cada capa y lo ya perforado.
 * 4. Sobre mí: vuelve a entrar.
 * 5. Contacto: llega al núcleo, una esfera de líneas.
 *
 * Abrir un proyecto o hacer clic en el fondo manda un pulso de acento que
 * recorre los anillos hacia lo profundo.
 */
export function createWorld(canvas: HTMLCanvasElement, { small, getScroll }: WorldOptions) {
  const renderer = createRenderer(canvas, small);
  const DPR = Math.min(devicePixelRatio, small ? 1.5 : 1.75);
  renderer.setPixelRatio(DPR);
  const reduced = reducedMotion();
  window.__portalDelay = reduced ? 0 : 650;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#e8e0d0');
  scene.background = bg;
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 900);

  const ctx: SceneContext = {
    scene,
    small,
    uniforms: { uT: { value: 0 } },
    fogUniforms: { uFog: { value: bg }, uFogD: { value: 0.01 } },
  };
  const surface = createSurface(ctx);
  const path = createPath();
  const u = lineUniforms();
  u.uT = ctx.uniforms.uT;
  u.uBg.value = bg;
  const tunnel = createTunnel(scene, path, u);
  const strata = createStrata(scene, path, u);
  const core = createCore(scene, path, u);

  /** Dibuja la escena con los colores del tema actual. */
  const draw = () => {
    const theme = getTheme();
    // Fondo: arena (o tinta) que se entibia muy poco hacia el núcleo
    const rgb = backgroundAt(pageProgress(getScroll()), theme);
    bg.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
    paint(theme);
    strata.paint(theme);
    renderer.render(scene, camera);
  };
  // En el acto, sin esperar al siguiente cuadro: la página nueva se descubre ya con su fondo
  addEventListener('theme:change', draw);
  const relabel = () => {
    strata.relabel();
    draw();
  };
  addEventListener('lang:change', relabel);

  const depth = createDepthModel();
  const entry = () => innerHeight * 0.9;
  const maxScroll = () => Math.max(entry() + 1, document.documentElement.scrollHeight - innerHeight);
  const sAt = (scroll: number) => (scroll <= entry() ? S0 : lerp(S0, S_END, clamp01((scroll - entry()) / (maxScroll() - entry()))));
  const top = (id: string) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + scrollY : 1e9;
  };
  /** Tramos de scroll en los que la cámara sale y vuelve a entrar. */
  const shots = { out0: 1e9, out1: 1e9, in0: 1e9, in1: 1e9 };

  const measure = () => {
    depth.measure();
    const H = innerHeight;
    // Fuera del pozo durante habilidades; vuelve a entrar en agentes
    const st = top('habilidades');
    const sm = top('agente');
    shots.out0 = st - 0.95 * H;
    shots.out1 = st - 0.2 * H;
    shots.in0 = sm - 0.95 * H;
    shots.in1 = sm - 0.2 * H;
    const bs = LAYERS.map((_, i) => (i === 0 ? -1e5 : sAt(depth.startOf(i)) + 4));
    bs.forEach((b, i) => (u.uB.value[i] = b));
    const p = new THREE.Vector3();
    strata.setBounds(
      bs.map((b, i) => (i === 0 ? 1e5 : path.frameAt(b, p).y)),
      (i, out) => path.frameAt(bs[i], out),
    );
  };

  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(u.uRes.value);
    camera.aspect = w / h;
    // En escritorio el pozo va a la derecha para dejar libre el texto
    if (w > 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else camera.clearViewOffset();
    camera.fov = w < 600 ? 70 : 58;
    camera.updateProjectionMatrix();
    measure();
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);

  const pointer = new THREE.Vector2();
  const ps = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  addEventListener('pointermove', onPointer);

  // Pulso de acento que baja por los anillos
  const wave = { s: -1e4, a: 0, speed: 0 };
  const sendWave = (from: number, a: number) => {
    wave.s = from;
    wave.a = a;
    wave.speed = 48;
  };

  const portal = { target: 0, t: 0 };
  const onPortal = (e: CustomEvent<PortalDetail>) => {
    if (e.detail.phase === 'open') {
      portal.target = 1;
      if (!reduced) sendWave(sAt(getScroll()) - 2, 1);
    } else portal.target = 0;
  };
  addEventListener('scene:portal', onPortal);
  const onQuake = (_e: CustomEvent<QuakeDetail>) => {
    if (!reduced && getScroll() > entry() * 0.6) sendWave(sAt(getScroll()) - 2, 1);
  };
  addEventListener('scene:quake', onQuake);

  const P = new THREE.Vector3();
  const L = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const Tg = new THREE.Vector3();
  const inPos = new THREE.Vector3();
  const inLook = new THREE.Vector3();
  const outPos = new THREE.Vector3();
  const outLook = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  let last = performance.now();
  let first = true;
  let raf = 0;
  let T = 0;

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    // Durante el cambio de tema la escena se queda quieta y deja la GPU libre
    if (switching.active) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    T += reduced ? 0 : dt;
    ctx.uniforms.uT.value = T;
    const scroll = getScroll();
    const dive = smooth(clamp01(scroll / entry()));
    const s = sAt(scroll);
    const out = reduced
      ? 0
      : smooth(clamp01((scroll - shots.out0) / (shots.out1 - shots.out0))) * (1 - smooth(clamp01((scroll - shots.in0) / (shots.in1 - shots.in0))));
    // Llegada al núcleo: en el último tramo la mirada se va hacia él
    const arrive = smooth(clamp01((s - (S_END - 60)) / 60));

    const pd = reduced ? 1 : dt / 0.8;
    portal.t = portal.target > portal.t ? Math.min(1, portal.t + pd) : Math.max(0, portal.t - pd);
    const push = smooth(portal.t);

    ps.lerp(pointer, 1 - Math.pow(0.04, dt));
    path.frameAt(s, P, Tg, N, B);
    path.frameAt(s + 16, L);
    inPos.copy(P).addScaledVector(Tg, push * 4);
    inLook.copy(L).addScaledVector(N, ps.y * 0.9).addScaledVector(B, ps.x * 1.3).lerp(core.center, arrive);
    outPos.copy(P).addScaledVector(OUT_DIR, OUT_DIST).addScaledVector(OUT_RIGHT, -16 + ps.x * 3).add(new THREE.Vector3(0, 4 + ps.y * 3, 0));
    outLook.copy(P).addScaledVector(OUT_RIGHT, -16).add(new THREE.Vector3(0, -2, 0));

    pos.lerpVectors(inPos, outPos, out);
    look.lerpVectors(inLook, outLook, out);
    pos.lerpVectors(TOP_POS, pos, dive);
    look.lerpVectors(TOP_LOOK, look, dive);
    camera.position.copy(pos);
    camera.lookAt(look);

    wave.s += wave.speed * dt;
    wave.a = damp(wave.a, 0, 0.55, dt);
    u.uWave.value = wave.s;
    u.uWaveA.value = wave.a;
    u.uCam.value.copy(camera.position);
    u.uCamS.value = s;
    u.uOut.value = out;
    u.uFogD.value = lerp(0.0165, 0.0042, out);
    u.uScrim.value = (innerWidth > 900 ? 1 : 0.5) * dive * (1 - push);
    tunnel.setTip(P);
    strata.update(out);
    core.update(T, arrive);

    surface.setHole(scroll > 1 ? 7.5 * smooth(Math.min(1, (scroll / entry()) * 2.5)) : 0);
    surface.setVisible(camera.position.y > -60);
    surface.update({ T, dt, cy: camera.position.y, scroll, velocity: 0, camera, pointer });

    draw();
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
      removeEventListener('scene:portal', onPortal);
      removeEventListener('scene:quake', onQuake);
      ro.disconnect();
      removeEventListener('theme:change', draw);
      removeEventListener('lang:change', relabel);
      disposeScene(scene);
      renderer.dispose();
    },
  };
}

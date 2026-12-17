import * as THREE from 'three';
import type { SceneContext } from './types';
import { markSceneReady, type PortalDetail, type QuakeDetail } from '../lib/sceneEvents';
import { backgroundAt, pageProgress } from '../lib/atmosphere';
import { createDepthModel, LAYERS } from '../lib/geology';
import { clamp01, createPost, createRenderer, damp, disposeScene, lerp, reducedMotion, smooth } from './kit';
import { createSurface } from './layers/surface';
import { createPath, LENGTH, TUBE_R } from './pozo/path';
import { rockUniforms } from './pozo/rock';
import { createTunnel } from './pozo/tunnel';
import { createParticles } from './pozo/particles';
import { createGallery, GAL_LEN } from './pozo/gallery';
import { createMinimap } from './pozo/minimap';

export interface WorldOptions {
  small: boolean;
  getScroll: () => number;
}

/** Calor y presión de cada capa (0..1), para el post-proceso. */
const HEAT = [0, 0, 0.12, 0.4, 0.75, 1, 1];
const PRESS = [0, 0.05, 0.2, 0.45, 0.65, 0.85, 0.9];
const S0 = 4;
const S_END = LENGTH + 6;
const TOP_POS = new THREE.Vector3(Math.cos(0.35) * 38, 24, Math.sin(0.35) * 38);
const TOP_LOOK = new THREE.Vector3(0, -2, 0);
const DARK = new THREE.Color('#0d0806');
const CORE_FOG = new THREE.Color('#2a0d04');

const POST = /* glsl */ `
uniform sampler2D tScene;uniform vec2 uRes,uFocus;uniform float uT,uHeat,uSpeed,uPress,uFlash,uScrim;varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=vUv;
  // Calor: el aire tiembla, más abajo y hacia los bordes
  float hz=uHeat*.0035*(.4+.6*smoothstep(.2,1.,uv.y));
  uv+=hz*vec2(sin(uv.y*38.+uT*3.1)+sin(uv.y*91.-uT*4.3)*.5,cos(uv.x*31.+uT*2.7));
  vec2 dir=uv-uFocus;
  vec3 col;
  if(uSpeed>.02){
    // Descenso rápido (scroll o menú): estela radial hacia el punto de fuga
    col=vec3(0.);
    for(int i=0;i<12;i++){float k=float(i)/11.;col+=texture2D(tScene,uv-dir*k*uSpeed*.16).rgb;}
    col/=12.;
  }else col=texture2D(tScene,uv).rgb;
  // Aberración cromática con el calor y la velocidad
  float ca=(uHeat*.5+uSpeed*1.5)*.004;
  col.r=mix(col.r,texture2D(tScene,uv+dir*ca).r,.8);
  col.b=mix(col.b,texture2D(tScene,uv-dir*ca).b,.8);
  // Presión: la viñeta se cierra con la profundidad
  vec2 q=(vUv-.5)*vec2(uRes.x/uRes.y,1.);
  float vig=smoothstep(mix(1.25,.72,uPress),mix(.35,.12,uPress),length(q));
  col*=mix(.25,1.,vig);
  // Lado del texto más oscuro para que se lea (en escritorio el contenido va a la izquierda)
  col*=mix(1.,mix(.42,1.,smoothstep(.12,.62,vUv.x)),uScrim);
  col+=vec3(1.,.5,.2)*uFlash*.35;
  col+=(hash(vUv*uRes+uT)-.5)*.035;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

/**
 * Concepto 1 · Pozo en primera persona. La portada es la superficie vista
 * desde arriba; al hacer scroll la cámara entra al cráter y baja por dentro
 * del pozo, que cambia de roca en cada capa (con una frontera de brasas al
 * cruzarla). El cursor es una linterna, el calor deforma la imagen y la
 * presión cierra la viñeta. Al abrir un proyecto se perfora una galería
 * lateral y la cámara entra en ella.
 */
export function createWorld(canvas: HTMLCanvasElement, { small, getScroll }: WorldOptions) {
  const renderer = createRenderer(canvas, small);
  const DPR = Math.min(devicePixelRatio, small ? 1.25 : 1.6);
  renderer.setPixelRatio(DPR);
  const reduced = reducedMotion();
  window.__portalDelay = reduced ? 0 : 1250;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#e8e0d0');
  scene.background = bg;
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 500);

  const ctx: SceneContext = {
    scene,
    small,
    uniforms: { uT: { value: 0 } },
    fogUniforms: { uFog: { value: bg }, uFogD: { value: 0.01 } },
  };
  const surface = createSurface(ctx);
  const path = createPath();
  const u = rockUniforms();
  u.uT = ctx.uniforms.uT;
  const tunnel = createTunnel(scene, path, u, small);
  const particles = createParticles(scene, path, small);
  const gallery = createGallery(scene, u);
  const minimap = small ? null : createMinimap();
  const post = createPost(renderer, POST, {
    uFocus: { value: new THREE.Vector2(0.5, 0.5) },
    uHeat: { value: 0 },
    uSpeed: { value: 0 },
    uPress: { value: 0 },
    uFlash: { value: 0 },
    uScrim: { value: 0 },
  });
  const pu = post.uniforms;
  pu.uT = ctx.uniforms.uT;

  const depth = createDepthModel();
  const entry = () => innerHeight * 0.9;
  const maxScroll = () => Math.max(entry() + 1, document.documentElement.scrollHeight - innerHeight);
  const sAt = (scroll: number) => (scroll <= entry() ? S0 : lerp(S0, S_END, clamp01((scroll - entry()) / (maxScroll() - entry()))));
  /** Longitud del pozo en la que empieza cada capa. */
  let bounds: number[] = LAYERS.map((_, i) => i * 100);
  const layerOf = (s: number) => {
    let i = 0;
    while (i < bounds.length - 1 && s > bounds[i + 1]) i++;
    return i;
  };

  const measure = () => {
    depth.measure();
    bounds = LAYERS.map((_, i) => (i === 0 ? -1e4 : sAt(depth.startOf(i)) + 10));
    bounds.forEach((b, i) => (u.uB.value[i] = b));
  };

  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    post.setSize(w, h, DPR);
    particles.setPixelRatio(DPR);
    camera.aspect = w / h;
    // En escritorio el punto de fuga va a la derecha para dejar el texto libre
    if (w > 900) camera.setViewOffset(w, h, -w * 0.16, 0, w, h);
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
  const pointerSmooth = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  addEventListener('pointermove', onPointer);

  // Proyecto abierto: galería lateral
  const portal = { target: 0, t: 0, dir: new THREE.Vector3(), origin: new THREE.Vector3(), s: 0 };
  const onPortal = (e: CustomEvent<PortalDetail>) => {
    if (e.detail.phase === 'open') {
      const s = sAt(getScroll());
      portal.s = s;
      const T = new THREE.Vector3();
      path.frameAt(s + 7, portal.origin, T);
      // Hacia el lado de la pantalla donde estaba la tarjeta
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      portal.dir.copy(right).addScaledVector(T, -right.dot(T)).normalize();
      if (e.detail.x < 0.2) portal.dir.negate();
      gallery.place(portal.origin, portal.dir, layerOf(s + 7), s + 7);
      tunnel.carve.uCarveC.value.copy(portal.origin);
      tunnel.carve.uCarveD.value.copy(portal.dir);
      portal.target = 1;
    } else portal.target = 0;
  };
  addEventListener('scene:portal', onPortal);

  // Clic en el fondo: onda sísmica en la pared más cercana a la dirección del clic
  const ray = new THREE.Raycaster();
  const C = new THREE.Vector3();
  const TT = new THREE.Vector3();
  const onQuake = (e: CustomEvent<QuakeDetail>) => {
    if (getScroll() < entry()) return;
    ray.setFromCamera(new THREE.Vector2(e.detail.x, e.detail.y), camera);
    path.frameAt(sAt(getScroll()), C, TT);
    const w = ray.ray.origin.clone().sub(C);
    const d = ray.ray.direction.clone();
    w.addScaledVector(TT, -w.dot(TT));
    d.addScaledVector(TT, -d.dot(TT));
    const a = d.lengthSq();
    const b = 2 * w.dot(d);
    const c = w.lengthSq() - (TUBE_R * 0.95) ** 2;
    const t = a < 1e-4 ? 30 : (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
    u.uQ.value.copy(ray.ray.origin).addScaledVector(ray.ray.direction, Math.min(t, 40));
    u.uQt.value = ctx.uniforms.uT.value;
    shake = Math.max(shake, 0.5);
  };
  addEventListener('scene:quake', onQuake);

  const P = new THREE.Vector3();
  const L = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const focus = new THREE.Vector3();
  const sand = new THREE.Color('#e8e0d0');
  let last = performance.now();
  let lastScroll = getScroll();
  let velocity = 0;
  let lastLayer = -1;
  let flash = 0;
  let shake = 0;
  let first = true;
  let raf = 0;
  let T = 0;

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    T += dt;
    ctx.uniforms.uT.value = T;
    const scroll = getScroll();
    if (dt > 0) velocity = damp(velocity, (scroll - lastScroll) / dt, 0.002, dt);
    lastScroll = scroll;
    const e = entry();
    const dive = smooth(scroll / e);
    const camS = sAt(scroll);
    const p = pageProgress(scroll);

    // Capa actual: al cruzar una frontera, destello y sacudida
    const layer = layerOf(camS);
    if (layer !== lastLayer) {
      if (lastLayer >= 0 && !reduced && scroll > e) {
        flash = 1;
        shake = 1;
      }
      lastLayer = layer;
    }
    flash = damp(flash, 0, 0.02, dt);
    shake = damp(shake, 0, 0.05, dt);
    const lt = clamp01((camS - bounds[layer]) / Math.max(1, (bounds[layer + 1] ?? S_END) - bounds[layer]));
    const heat = lerp(HEAT[layer], HEAT[Math.min(6, layer + 1)], smooth(lt));

    // Portal: abrir la pared, perforar la galería, girar y entrar
    const pd = reduced ? 1 : dt / 1.5;
    portal.t = portal.target > portal.t ? Math.min(1, portal.t + pd) : Math.max(0, portal.t - pd);
    const pt = portal.t;
    const carve = smooth(pt / 0.25);
    const bore = smooth((pt - 0.1) / 0.5);
    const approach = smooth((pt - 0.15) / 0.35);
    const turn = smooth((pt - 0.2) / 0.35);
    const move = smooth((pt - 0.45) / 0.55);
    tunnel.carve.uCarve.value = carve;
    gallery.update(bore);

    // Cámara
    pointerSmooth.lerp(pointer, 1 - Math.pow(0.03, dt));
    const s = pt > 0 ? portal.s : camS;
    path.frameAt(s, P, undefined, N, B);
    path.frameAt(s + 14, L);
    const sway = 1.1;
    L.addScaledVector(N, pointerSmooth.y * sway * 1.6).addScaledVector(B, pointerSmooth.x * sway * 2.2);
    pos.copy(TOP_POS).lerp(P, dive);
    look.copy(TOP_LOOK).lerp(L, dive);
    if (pt > 0) {
      pos.lerp(portal.origin, approach * 0.85).addScaledVector(portal.dir, move * (GAL_LEN - 12));
      tmp.copy(pos).addScaledVector(portal.dir, 20);
      look.lerp(tmp, turn);
    }
    const sh = (shake * 0.12 + Math.min(1, Math.abs(velocity) / 6000) * 0.05) * dive;
    pos.x += (Math.random() - 0.5) * sh;
    pos.z += (Math.random() - 0.5) * sh;
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // Linterna: sigue al cursor más que la cámara
    ray.setFromCamera(pointerSmooth, camera);
    u.uCam.value.copy(camera.position);
    u.uLDir.value.copy(ray.ray.direction);
    u.uHeat.value = heat;
    u.uBurn.value = flash;

    // Fondo y niebla: arena en la portada, oscuro en el pozo, rojo en el núcleo
    const rgb = backgroundAt(p);
    bg.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
    ctx.fogUniforms.uFogD.value = 0.01;
    const deep = smooth((camS - S0) / 40) * dive;
    u.uFog.value.copy(sand).lerp(DARK, Math.max(deep, dive * 0.85)).lerp(CORE_FOG, smooth((heat - 0.5) / 0.5));
    u.uFogD.value = lerp(0.045, 0.03, heat);
    u.uLamp.value = 1 + heat * 0.3;

    surface.setHole(scroll > 1 ? 7.5 * smooth((scroll / e) * 2.5) : 0);
    surface.setVisible(camera.position.y > -40);
    surface.update({ T, dt, cy: camera.position.y, scroll, velocity, camera, pointer });
    tunnel.update(T, camS);
    const speed = Math.min(1.2, Math.max(0, Math.abs(velocity) - 900) / 3500) * (reduced ? 0 : 1);
    particles.update(T, dt, s, layerOf, speed);

    // Post-proceso: punto de fuga, calor, velocidad, presión
    focus.copy(look).project(camera);
    (pu.uFocus.value as THREE.Vector2).set(focus.x * 0.5 + 0.5, focus.y * 0.5 + 0.5);
    pu.uHeat.value = reduced ? 0 : heat * dive;
    pu.uSpeed.value = damp(pu.uSpeed.value as number, speed * dive + (reduced ? 0 : move * 0.15 * (1 - move)), 0.01, dt);
    pu.uPress.value = PRESS[layer] * dive + (PRESS[Math.min(6, layer + 1)] - PRESS[layer]) * lt * dive;
    pu.uFlash.value = flash;
    pu.uScrim.value = (innerWidth > 900 ? 1 : 0.6) * dive * (1 - smooth(pt / 0.4));
    post.render(scene, camera);

    const d = depth.at(scroll);
    minimap?.update(d.km, d.index, T);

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
      minimap?.dispose();
      post.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}

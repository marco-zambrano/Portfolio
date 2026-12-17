import * as THREE from 'three';
import { TUBE_R, type Path } from './path';

const SPAN = 70;

/**
 * Partículas propias de cada capa, en un volumen que acompaña a la cámara:
 * polvo que cae en la superficie y la corteza, brasas que suben en el manto y
 * chispas metálicas rápidas en el núcleo. Con velocidad de scroll alta se
 * estiran en el sentido del viaje.
 */
export function createParticles(scene: THREE.Scene, path: Path, small: boolean) {
  const n = small ? 260 : 520;
  const seeds = Array.from({ length: n }, () => ({
    s: Math.random() * SPAN,
    a: Math.random() * Math.PI * 2,
    r: Math.sqrt(Math.random()) * 0.88,
    v: 0.4 + Math.random(),
    ph: Math.random() * 10,
  }));
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uPx: { value: 1 } },
    vertexShader: /* glsl */ `attribute float size;attribute vec3 color;varying vec3 vC;uniform float uPx;
      void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*uPx*40./max(.8,-mv.z),6.*uPx);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: /* glsl */ `varying vec3 vC;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.05,length(d));gl_FragColor=vec4(vC*a,1.);}`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const dust = new THREE.Color('#b9a58a');
  const ember = new THREE.Color('#ff6a24');
  const spark = new THREE.Color('#ffd9a8');
  const c = new THREE.Color();

  return {
    setPixelRatio(dpr: number) {
      mat.uniforms.uPx.value = dpr;
    },
    /** layerOf: capa de una longitud s. lamp: cuánto ilumina la linterna (para el polvo). */
    update(T: number, dt: number, camS: number, layerOf: (s: number) => number, speed: number) {
      for (let i = 0; i < n; i++) {
        const p = seeds[i];
        const kind = layerOf(camS + p.s);
        // Polvo cae (s aumenta), brasas suben hacia la cámara, chispas pasan rápido
        const vel = kind <= 1 ? 0.6 * p.v : kind <= 3 ? -1.6 * p.v : -7 * p.v;
        p.s += vel * dt;
        if (p.s > SPAN) p.s -= SPAN;
        if (p.s < 0) p.s += SPAN;
        const s = camS + p.s + 1.5;
        path.frameAt(s, P, undefined, N, B);
        const wob = kind <= 1 ? 0.25 : 0.6;
        const ang = p.a + Math.sin(T * 0.4 + p.ph) * 0.2 * wob;
        const r = p.r * TUBE_R * 0.9;
        P.addScaledVector(N, Math.cos(ang) * r).addScaledVector(B, Math.sin(ang) * r);
        pos[i * 3] = P.x;
        pos[i * 3 + 1] = P.y;
        pos[i * 3 + 2] = P.z;
        const flick = 0.6 + 0.4 * Math.sin(T * (kind <= 3 ? 3 : 11) + p.ph * 7);
        if (kind <= 1) c.copy(dust).multiplyScalar(0.22);
        else if (kind <= 3) c.copy(ember).multiplyScalar(0.9 * flick);
        else c.copy(spark).multiplyScalar(1.1 * flick);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
        size[i] = (kind <= 1 ? 0.09 : kind <= 3 ? 0.11 : 0.08) * (0.6 + p.v * 0.5) * (1 + Math.min(2, speed * 2));
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      geo.attributes.size.needsUpdate = true;
    },
  };
}

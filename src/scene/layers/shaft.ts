import * as THREE from 'three';
import { ACC } from '../palette';
import { dotTexture } from '../textures';
import type { Layer, SceneContext } from '../types';

/** Radio del pozo: un poco más ancho que el cráter de la superficie. */
export const SHAFT_R = 9;
const TOP = -4;

/**
 * Pozo bajo el cráter: anillos irregulares, como curvas de nivel, apilados
 * hacia abajo. Al bajar la cámara pasan a su alrededor y dan la sensación de
 * profundidad. Cada frontera de estrato (una por sección) es una banda de
 * anillos de acento con una capa de sedimento que se abre hacia los lados.
 */
export function createShaft(ctx: SceneContext, bottom: number) {
  const group = new THREE.Group();
  ctx.scene.add(group);

  // Anillos del pozo: una sola geometría de segmentos
  const step = 2.4;
  const seg = ctx.small ? 64 : 96;
  const rings = Math.ceil((TOP - bottom) / step);
  const pos = new Float32Array(rings * seg * 6);
  let o = 0;
  for (let i = 0; i < rings; i++) {
    const y = TOP - i * step;
    const ph = i * 0.37;
    const ring = (a: number) => {
      const r = SHAFT_R * (1 + 0.07 * Math.sin(3 * a + ph * 1.9) + 0.04 * Math.sin(5 * a - ph * 3.1) + 0.03 * Math.sin(i * 0.21));
      return [Math.cos(a) * r, y + Math.sin(2 * a + ph) * 0.35, Math.sin(a) * r];
    };
    for (let j = 0; j < seg; j++) {
      pos.set(ring((j / seg) * Math.PI * 2), o);
      pos.set(ring(((j + 1) / seg) * Math.PI * 2), o + 3);
      o += 6;
    }
  }
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const wallMat = new THREE.LineBasicMaterial({ color: 0x1b1612, transparent: true, opacity: 0.32, depthWrite: false });
  group.add(new THREE.LineSegments(wallGeo, wallMat));

  // Fronteras de estrato: se colocan con setBoundaries cuando se mide la página
  const bandMat = new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.75, depthWrite: false });
  const sedMat = new THREE.PointsMaterial({ color: 0x1b1612, size: 0.3, map: dotTexture(), transparent: true, opacity: 0.55, depthWrite: false });
  const bandGeo = (() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(3 * seg * 6);
    let k = 0;
    for (let b = 0; b < 3; b++) {
      const r = SHAFT_R * (1.04 + b * 0.05);
      for (let j = 0; j < seg; j++) {
        const a0 = (j / seg) * Math.PI * 2;
        const a1 = ((j + 1) / seg) * Math.PI * 2;
        a.set([Math.cos(a0) * r, -b * 0.7, Math.sin(a0) * r, Math.cos(a1) * r, -b * 0.7, Math.sin(a1) * r], k);
        k += 6;
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  })();
  const sedGeo = (() => {
    const n = ctx.small ? 500 : 900;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = SHAFT_R * 1.1 + Math.pow(Math.random(), 1.6) * 45;
      const t = Math.random() * Math.PI * 2;
      a.set([Math.cos(t) * r, (Math.random() - 0.5) * 1.2 - 0.7, Math.sin(t) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  })();
  const bands: THREE.Group[] = [];

  let spin = 0;

  const layer: Layer & {
    setBoundaries(ys: number[]): void;
    setInk(c: THREE.Color): void;
  } = {
    setBoundaries(ys) {
      while (bands.length < ys.length) {
        const b = new THREE.Group();
        b.add(new THREE.LineSegments(bandGeo, bandMat));
        b.add(new THREE.Points(sedGeo, sedMat));
        b.rotation.y = bands.length * 1.3;
        group.add(b);
        bands.push(b);
      }
      bands.forEach((b, i) => {
        b.visible = i < ys.length;
        if (b.visible) b.position.y = ys[i];
      });
    },
    setInk(c) {
      wallMat.color.copy(c);
      sedMat.color.copy(c);
    },
    update({ dt, cy, velocity }) {
      group.visible = cy < 6;
      // Giro lento, con un pequeño empujón según la velocidad del scroll
      spin += dt * 0.03 + velocity * 0.00025;
      group.rotation.y = spin;
    },
  };
  return layer;
}

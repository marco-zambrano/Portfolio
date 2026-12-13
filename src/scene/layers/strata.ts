import * as THREE from 'three';
import { BONE, C } from '../palette';
import { dotTexture } from '../textures';
import type { Layer, SceneContext } from '../types';

type Fill = (a: Float32Array, i: number) => void;

function cloud(n: number, fill: Fill, color: THREE.Color, size: number, opacity: number, map: THREE.Texture) {
  const g = new THREE.BufferGeometry();
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) fill(a, i * 3);
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const m = new THREE.PointsMaterial({ color, size, map, transparent: true, opacity, depthWrite: false, sizeAttenuation: true });
  return new THREE.Points(g, m);
}

/** Fronteras entre estratos (discos de sedimento) y polvo flotando en todo el pozo. */
export function createStrata(ctx: SceneContext): Layer {
  const dot = dotTexture();
  const boundaries: [number, string][] = [
    [-16, '#8a6b55'],
    [-60, '#7d8a93'],
    [-104, '#c2481f'],
    [-140, '#ff7a3d'],
  ];
  const strata = boundaries.map(([y, c]) => {
    const p = cloud(
      ctx.small ? 2200 : 4200,
      (a, i) => {
        const r = 3 + Math.sqrt(Math.random()) * 70;
        const t = Math.random() * 6.283;
        a[i] = Math.cos(t) * r;
        a[i + 1] = y + (Math.random() - 0.5) * (1.5 + r * 0.02) + Math.sin(t * 3 + r * 0.2) * 1.2;
        a[i + 2] = Math.sin(t) * r;
      },
      C(c), 0.32, 0.85, dot,
    );
    ctx.scene.add(p);
    return p;
  });

  const dust = cloud(
    ctx.small ? 1800 : 3600,
    (a, i) => {
      const r = Math.random() * 48;
      const t = Math.random() * 6.283;
      a[i] = Math.cos(t) * r;
      a[i + 1] = 4 - Math.random() * 190;
      a[i + 2] = Math.sin(t) * r;
    },
    BONE, 0.12, 0.45, dot,
  );
  ctx.scene.add(dust);

  return {
    update({ T }) {
      strata.forEach((p, i) => (p.rotation.y = T * 0.01 * (i % 2 ? 1 : -1)));
      dust.rotation.y = T * 0.008;
    },
  };
}

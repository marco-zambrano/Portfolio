import * as THREE from 'three';
import { SHAFT_R } from './shaft';
import { dotTexture } from '../textures';
import type { Layer, SceneContext } from '../types';

const SPAN = 70; // alto del volumen de polvo que acompaña a la cámara

/**
 * Polvo suspendido dentro del pozo. El volumen sigue a la cámara (cada mota
 * se recicla al salir por arriba), así que siempre hay algo pasando cerca y
 * al hacer scroll se nota el desplazamiento hacia abajo.
 */
export function createDust(ctx: SceneContext) {
  const n = ctx.small ? 140 : 240;
  const base = Array.from({ length: n }, () => {
    const r = (0.25 + Math.sqrt(Math.random()) * 0.65) * SHAFT_R;
    const t = Math.random() * Math.PI * 2;
    return { x: Math.cos(t) * r, z: Math.sin(t) * r, y: Math.random() * SPAN, v: 0.2 + Math.random() * 0.5, ph: Math.random() * 6.28 };
  });
  const pos = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0x1b1612, size: 0.22, map: dotTexture(), transparent: true, opacity: 0.7, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  ctx.scene.add(points);

  const layer: Layer & { setInk(c: THREE.Color): void } = {
    setInk(c) {
      mat.color.copy(c);
    },
    update({ T, cy }) {
      points.visible = cy < -6;
      if (!points.visible) return;
      // Empieza unas unidades bajo la cámara para que ninguna mota pase pegada al lente
      const top = cy - 3;
      base.forEach((p, i) => {
        // Sube despacio; posición relativa a la cámara, envuelta en [0, SPAN)
        const rel = (((p.y + T * p.v - cy) % SPAN) + SPAN) % SPAN;
        pos[i * 3] = p.x + Math.sin(T * 0.3 + p.ph) * 0.4;
        pos[i * 3 + 1] = top - rel;
        pos[i * 3 + 2] = p.z + Math.cos(T * 0.25 + p.ph) * 0.4;
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
  return layer;
}

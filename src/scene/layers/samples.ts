import * as THREE from 'three';
import type { Layer, SceneContext } from '../types';

/** Textura de franjas de colores: los estratos atravesados. */
function sampleTexture() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 512;
  const g = c.getContext('2d')!;
  const cols = ['#e8e0d0', '#b9a58c', '#8a6b55', '#2b2420', '#7d8a93', '#3c434a', '#c2481f', '#ff5a1f', '#ffb070'];
  let y = 0;
  let k = 0;
  while (y < 512) {
    const h = 18 + ((k * 37) % 60);
    g.fillStyle = cols[k % cols.length];
    g.fillRect(0, y, 16, h);
    y += h;
    k++;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Sección Proyectos: muestras de perforación (cilindros estratificados) flotando justo bajo la superficie. */
export function createSamples(ctx: SceneContext): Layer {
  const group = new THREE.Group();
  group.position.y = -21;
  ctx.scene.add(group);
  const map = sampleTexture();
  [0, 1, 2].forEach((i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 8, 40), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }));
    const a = (i / 3) * 6.283 + 0.6;
    m.position.set(Math.cos(a) * 11, (i - 1) * 1.6, Math.sin(a) * 11);
    m.rotation.z = (i - 1) * 0.35;
    group.add(m);
  });

  return {
    update({ T, cy }) {
      group.visible = cy < 12 && cy > -42;
      if (!group.visible) return;
      group.rotation.y = T * 0.12;
      group.children.forEach((m, i) => {
        m.rotation.y = T * 0.4 + i;
        m.position.y = (i - 1) * 1.6 + Math.sin(T + i * 2) * 0.5;
      });
    },
  };
}

import * as THREE from 'three';
import type { Layer, SceneContext } from '../types';

/** Dibuja una mini interfaz (gráfico, barras, formulario o perfil) en un canvas. */
function paneTexture(i: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const g = c.getContext('2d')!;
  const R = (x: number, y: number, w: number, h: number, r: number | number[], f: string) => {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else g.rect(x, y, w, h);
    g.fillStyle = f;
    g.fill();
  };
  R(0, 0, 512, 340, 26, 'rgba(239,231,218,.94)');
  R(0, 0, 512, 48, [26, 26, 0, 0], 'rgba(27,22,18,.08)');
  ['#ff5a1f', '#c9bba6', '#c9bba6'].forEach((f, k) => {
    g.beginPath();
    g.arc(28 + k * 22, 24, 6, 0, 7);
    g.fillStyle = f;
    g.fill();
  });
  const v = i % 4;
  g.lineWidth = 5;
  g.lineCap = 'round';
  if (v === 0) {
    g.strokeStyle = '#1b1612';
    g.beginPath();
    for (let x = 0; x <= 10; x++) {
      const y = 250 - Math.sin(x * 0.7 + i) * 50 - x * 9;
      if (x) g.lineTo(40 + x * 43, y);
      else g.moveTo(40, y);
    }
    g.stroke();
    R(40, 286, 140, 18, 9, '#ff5a1f');
  }
  if (v === 1) {
    for (let k = 0; k < 7; k++) {
      const h = 40 + ((k * 37 + i * 23) % 150);
      R(48 + k * 62, 300 - h, 38, h, 8, k === 3 ? '#ff5a1f' : '#1b1612');
    }
  }
  if (v === 2) {
    for (let k = 0; k < 3; k++) {
      R(40, 78 + k * 62, 432, 42, 10, 'rgba(27,22,18,.1)');
      R(56, 94 + k * 62, 120 + k * 40, 10, 5, 'rgba(27,22,18,.45)');
    }
    R(40, 272, 180, 44, 22, '#ff5a1f');
  }
  if (v === 3) {
    g.beginPath();
    g.arc(92, 130, 46, 0, 7);
    g.fillStyle = '#1b1612';
    g.fill();
    for (let k = 0; k < 4; k++) R(168, 96 + k * 24, 280 - k * 50, 12, 6, 'rgba(27,22,18,.55)');
    R(40, 220, 432, 80, 14, 'rgba(255,90,31,.18)');
    R(60, 246, 220, 12, 6, '#ff5a1f');
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Estrato Interfaz: paneles de UI flotando en hélice alrededor del pozo. */
export function createPanes(ctx: SceneContext): Layer {
  const group = new THREE.Group();
  group.position.y = -40;
  ctx.scene.add(group);
  const geo = new THREE.PlaneGeometry(5, 3.32);
  const N = ctx.small ? 10 : 16;
  const panes = Array.from({ length: N }, (_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: paneTexture(i), transparent: true, side: THREE.DoubleSide }));
    const p = { m, a: (i / N) * Math.PI * 2 * 1.5, y: (i / N - 0.5) * 18, r: 9 + ((i * 7) % 5) * 0.9, s: 0.7 + ((i * 3) % 4) * 0.12 };
    m.scale.setScalar(p.s);
    group.add(m);
    return p;
  });

  return {
    update({ T, cy, scroll }) {
      group.visible = Math.abs(cy + 40) < 75;
      if (!group.visible) return;
      const spin = T * 0.06 + scroll * 0.0004;
      panes.forEach((p, i) => {
        const ang = p.a + spin;
        const x = Math.cos(ang) * p.r;
        const z = Math.sin(ang) * p.r;
        const y = p.y + Math.sin(T * 0.8 + i) * 0.35;
        p.m.position.set(x, y, z);
        p.m.lookAt(x * 2, y, z * 2);
      });
    },
  };
}

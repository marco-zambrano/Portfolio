import * as THREE from 'three';
import { ACC, EMB } from '../palette';
import type { Layer, SceneContext } from '../types';

function glowSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,150,80,.95)');
  r.addColorStop(0.3, 'rgba(255,90,31,.4)');
  r.addColorStop(1, 'rgba(255,90,31,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }),
  );
}

/**
 * Núcleo al fondo del pozo: esfera incandescente con una malla de alambre
 * girando y un halo. El halo ignora la niebla: desde arriba es un brillo tenue
 * al final del túnel que crece al bajar; la esfera aparece al acercarse.
 */
export function createCore(ctx: SceneContext, y: number): Layer {
  const group = new THREE.Group();
  group.position.y = y;
  ctx.scene.add(group);

  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 3), new THREE.MeshBasicMaterial({ color: ACC, transparent: true, fog: false }));
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(5.5, 1)),
    new THREE.LineBasicMaterial({ color: EMB, transparent: true, opacity: 0.5, fog: false }),
  );
  const glow = glowSprite();
  glow.scale.setScalar(30);
  group.add(glow, ball, cage);

  return {
    update({ T, cy }) {
      const dist = cy - y;
      group.visible = dist < 220;
      if (!group.visible) return;
      const near = 1 - Math.min(1, Math.max(0, (dist - 30) / 190));
      glow.material.opacity = 0.12 + near * near * 0.6 + Math.sin(T * 1.6) * 0.04;
      // La esfera y su malla se revelan solo en el último tramo
      const reveal = Math.pow(near, 4);
      ball.material.opacity = reveal;
      cage.material.opacity = reveal * 0.55;
      ball.scale.setScalar(1 + Math.sin(T * 1.6) * 0.03);
      cage.rotation.set(T * 0.08, T * 0.12, 0);
    },
  };
}

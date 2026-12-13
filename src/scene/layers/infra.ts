import * as THREE from 'three';
import { ACC, C } from '../palette';
import type { Layer, SceneContext } from '../types';

/** Estrato Infraestructura: contenedores orbitando en tres anillos, con "deploys" que saltan. */
export function createInfra(ctx: SceneContext): Layer {
  const light = new THREE.PointLight(0x9fc3d6, 260, 70, 1.6);
  light.position.set(0, -74, 0);
  ctx.scene.add(light);

  const N = ctx.small ? 240 : 420;
  const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.9, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }), N);
  boxes.position.y = -85;
  ctx.scene.add(boxes);
  const steel = [C('#5b6670'), C('#8b98a3'), C('#3c434a'), C('#c9d3da')];
  const data = Array.from({ length: N }, (_, i) => {
    const ring = i % 3;
    boxes.setColorAt(i, Math.random() < 0.08 ? ACC : steel[i % 4]);
    return {
      ring,
      a: Math.random() * 6.283,
      r: [10, 15, 20][ring] + (Math.random() - 0.5) * 1.4,
      y: [3, -1, -5][ring] + (Math.random() - 0.5) * 1.6,
      ph: Math.random() * 20,
    };
  });

  const rings = new THREE.Group();
  rings.position.y = -85;
  ctx.scene.add(rings);
  [12.5, 17.5, 23].forEach((r, k) => {
    const t = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.05, 8, 160),
      new THREE.MeshBasicMaterial({ color: k === 1 ? ACC : C('#8b98a3'), transparent: true, opacity: 0.55 }),
    );
    t.rotation.x = Math.PI / 2 + (k - 1) * 0.12;
    rings.add(t);
  });

  const dummy = new THREE.Object3D();
  const speeds = [0.22, -0.15, 0.1];

  return {
    update({ T, cy }) {
      boxes.visible = rings.visible = Math.abs(cy + 85) < 75;
      if (!boxes.visible) return;
      for (let i = 0; i < N; i++) {
        const b = data[i];
        const ang = b.a + T * speeds[b.ring];
        const lift = Math.pow(Math.max(0, Math.sin(T * 0.9 + b.ph)), 24) * 2.2;
        dummy.position.set(Math.cos(ang) * b.r, b.y + lift, Math.sin(ang) * b.r);
        dummy.rotation.set(0, -ang, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        boxes.setMatrixAt(i, dummy.matrix);
      }
      boxes.instanceMatrix.needsUpdate = true;
      rings.rotation.y = T * 0.05;
    },
  };
}

import * as THREE from 'three';

/**
 * Trayectoria del pozo: baja desde el cráter y serpentea despacio. La cámara,
 * el túnel, las partículas y la galería lateral usan los mismos marcos
 * (punto, tangente, normal y binormal) precalculados cada unidad de longitud.
 */
export const TUBE_R = 5.6;
export const LENGTH = 620;
export const START_Y = -3;

export function createPath() {
  const pts: THREE.Vector3[] = [];
  for (let s = 0; s <= LENGTH; s += 4) {
    const k = THREE.MathUtils.smoothstep(s, 4, 60);
    pts.push(
      new THREE.Vector3(
        k * (10 * Math.sin(s * 0.017) + 3.2 * Math.sin(s * 0.046 + 1)),
        START_Y - s,
        k * (8 * Math.sin(s * 0.013 + 2) + 2.6 * Math.sin(s * 0.039)),
      ),
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const n = LENGTH;
  const frames = curve.computeFrenetFrames(n, false);
  const P = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(i / n));

  const tmp = new THREE.Vector3();
  /** Marco en la longitud s (se extrapola en línea recta pasado el final). */
  const frameAt = (s: number, p: THREE.Vector3, t?: THREE.Vector3, nn?: THREE.Vector3, b?: THREE.Vector3) => {
    const c = Math.min(n, Math.max(0, s));
    const i = Math.min(n - 1, Math.floor(c));
    const f = c - i;
    p.copy(P[i]).lerp(P[i + 1], f);
    const tan = t ?? tmp;
    tan.copy(frames.tangents[i]).lerp(frames.tangents[i + 1], f).normalize();
    if (s > n) p.addScaledVector(tan, s - n);
    if (s < 0) p.addScaledVector(tan, s);
    if (nn) nn.copy(frames.normals[i]).lerp(frames.normals[i + 1], f).normalize();
    if (b) b.copy(frames.binormals[i]).lerp(frames.binormals[i + 1], f).normalize();
    return p;
  };

  return { curve, frames, frameAt };
}

export type Path = ReturnType<typeof createPath>;

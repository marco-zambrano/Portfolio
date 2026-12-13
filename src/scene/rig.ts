import * as THREE from 'three';

type Anchor = {
  s: number; // scroll en el que la sección queda centrada
  cy: number; // altura de la cámara
  ly: number; // altura a la que mira
  r: number; // radio de la órbita
  a: number; // ángulo de la órbita (rad)
  col: THREE.Color; // fondo y niebla
  fd: number; // densidad de la niebla
  name: string;
};

type Shot = { cy: number; ly: number; r: number; a: number; fd: number; col: THREE.Color };

const smooth = (t: number) => t * t * (3 - 2 * t);
const KEYS = ['cy', 'ly', 'r', 'a', 'fd'] as const;

/**
 * Cámara guiada por el scroll: cada sección con data-cam define un encuadre
 * y la cámara interpola entre ellos (con suavizado) mientras orbita el eje.
 */
export class CameraRig {
  anchors: Anchor[] = [];
  target: Shot = { cy: 24, ly: -2, r: 38, a: 0.35, fd: 0.01, col: new THREE.Color('#e8e0d0') };
  current: Shot = { ...this.target, col: this.target.col.clone() };
  private sections: HTMLElement[];

  constructor() {
    this.sections = [...document.querySelectorAll<HTMLElement>('[data-cam]')];
  }

  /** Recalcula en qué scroll queda centrada cada sección. */
  measure() {
    const max = document.documentElement.scrollHeight - innerHeight;
    this.anchors = this.sections.map((el, i) => {
      const [cy, ly, r, a, col, fd] = el.dataset.cam!.split(',');
      const top = el.getBoundingClientRect().top + scrollY;
      const s = i === 0 ? 0 : Math.min(max, Math.max(0, top + el.offsetHeight / 2 - innerHeight / 2));
      return { s, cy: +cy, ly: +ly, r: +r, a: (+a * Math.PI) / 180, col: new THREE.Color(col), fd: +fd, name: el.dataset.name || 'Superficie' };
    });
  }

  /** Fija el encuadre objetivo para un scroll dado y devuelve la sección más cercana. */
  sample(s: number): Anchor | null {
    const A0 = this.anchors;
    if (!A0.length) return null;
    let i = 0;
    while (i < A0.length - 1 && s > A0[i + 1].s) i++;
    const A = A0[i];
    const B = A0[Math.min(i + 1, A0.length - 1)];
    const t = B === A || B.s === A.s ? 0 : smooth(Math.min(1, Math.max(0, (s - A.s) / (B.s - A.s))));
    const st = this.target;
    for (const k of KEYS) st[k] = A[k] + (B[k] - A[k]) * t;
    st.col.copy(A.col).lerp(B.col, t);
    return t < 0.5 ? A : B;
  }

  /** Acerca el encuadre actual al objetivo (k = 1 salta directo). */
  step(dt: number, jump: boolean) {
    const k = jump ? 1 : 1 - Math.pow(0.0015, dt);
    for (const key of KEYS) this.current[key] += (this.target[key] - this.current[key]) * k;
    this.current.col.lerp(this.target.col, k);
  }

  /** Coloca la cámara en su órbita, con un leve parallax del puntero. */
  apply(camera: THREE.PerspectiveCamera, pointer: THREE.Vector2) {
    const c = this.current;
    const a = c.a + pointer.x * 0.08;
    camera.position.set(Math.cos(a) * c.r, c.cy + pointer.y * 1.2, Math.sin(a) * c.r);
    camera.lookAt(0, c.ly, 0);
  }
}

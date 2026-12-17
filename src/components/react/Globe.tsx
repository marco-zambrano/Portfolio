import { useEffect, useRef } from 'react';
import { LAND_RINGS, LAND_STEP } from '../../data/landDots';

type Props = { lat: number; lon: number };

const RAD = Math.PI / 180;

/** Puntos de tierra como vectores unitarios (x, y, z) a partir de los tramos por anillo. */
function landPoints() {
  const out: number[] = [];
  LAND_RINGS.split(';').forEach((ring, i) => {
    if (!ring) return;
    const lat = -90 + LAND_STEP / 2 + i * LAND_STEP;
    const n = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / LAND_STEP));
    const runs = ring.split(',').map(Number);
    for (let r = 0; r < runs.length; r += 2) {
      for (let k = runs[r]; k < runs[r] + runs[r + 1]; k++) {
        const lon = -180 + ((k + 0.5) * 360) / n;
        out.push(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));
      }
    }
  });
  return new Float32Array(out);
}

/**
 * Globo de puntos que flota junto a "Sobre mí", con la ubicación marcada. Se
 * mece despacio alrededor de Ecuador y sigue un poco al puntero; fuera de
 * pantalla no dibuja y con movimiento reducido queda quieto.
 */
export default function Globe({ lat, lon }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const pts = landPoints();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mark = [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
    let w = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let px = 0;
    let sway = 0;
    const t0 = performance.now();

    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth;
      canvas.width = canvas.height = Math.round(w * dpr);
    };

    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      sway += (px - sway) * 0.04;
      // Centro de la vista: un poco al este y al norte de la ubicación
      const lon0 = (lon + 16 + (reduced ? 0 : Math.sin(t * 0.18) * 22) + sway * 25) * RAD;
      const lat0 = 10 * RAD;
      const cl = Math.cos(lon0), sl = Math.sin(lon0), ct = Math.cos(lat0), st = Math.sin(lat0);
      const R = (w * dpr) / 2 - 4 * dpr;
      const c = (w * dpr) / 2;
      const project = (x: number, y: number, z: number) => {
        // Giro en Y (longitud) y luego en X (latitud) para traer el centro de la vista al frente
        const x1 = x * cl - z * sl;
        const z1 = x * sl + z * cl;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        return [c + x1 * R, c - y2 * R, z2];
      };

      g.clearRect(0, 0, canvas.width, canvas.height);
      // Disco y borde
      const grd = g.createRadialGradient(c - R * 0.3, c - R * 0.35, R * 0.1, c, c, R);
      grd.addColorStop(0, 'rgba(239,231,218,.07)');
      grd.addColorStop(1, 'rgba(239,231,218,.01)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(c, c, R, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(239,231,218,.16)';
      g.lineWidth = dpr;
      g.stroke();

      const s = 1.7 * dpr;
      for (let i = 0; i < pts.length; i += 3) {
        const [sx, sy, z] = project(pts[i], pts[i + 1], pts[i + 2]);
        if (z <= 0) continue;
        g.fillStyle = `rgba(239,231,218,${(0.18 + 0.82 * z * z).toFixed(3)})`;
        g.fillRect(sx - s / 2, sy - s / 2, s, s);
      }

      const [mx, my, mz] = project(mark[0], mark[1], mark[2]);
      if (mz > 0) {
        const pulse = reduced ? 0.5 : (t * 0.6) % 1;
        g.strokeStyle = `rgba(255,90,31,${(0.8 * (1 - pulse)).toFixed(3)})`;
        g.lineWidth = 1.5 * dpr;
        g.beginPath();
        g.arc(mx, my, (6 + pulse * 18) * dpr, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = 'rgba(255,90,31,.25)';
        g.beginPath();
        g.arc(mx, my, 9 * dpr, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ff5a1f';
        g.beginPath();
        g.arc(mx, my, 4 * dpr, 0, Math.PI * 2);
        g.fill();
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = visible && !reduced ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    size();
    draw(performance.now());
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const card = canvas.closest<HTMLElement>('.globe-card') ?? canvas;
    const onMove = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
    };
    const onLeave = () => (px = 0);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, [lat, lon]);

  return <canvas ref={ref} className="globe" aria-hidden="true" />;
}

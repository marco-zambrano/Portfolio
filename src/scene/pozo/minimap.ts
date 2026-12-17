import { EARTH_KM, LAYERS } from '../../lib/geology';

/** Radio (km) en que termina cada capa, medido desde el centro. */
const SHELLS = [
  { r: EARTH_KM, c: '#b7a588' },
  { r: EARTH_KM - 35, c: '#6f6a3e' },
  { r: EARTH_KM - 670, c: '#6a2e1c' },
  { r: EARTH_KM - 2890, c: '#d0611f' },
  { r: EARTH_KM - 5150, c: '#ffd9a8' },
];

/**
 * Minimapa: media Tierra en corte con proporciones reales y la perforación
 * avanzando hacia el centro. La corteza real es tan delgada que casi no se ve:
 * por eso se dibuja con un mínimo de grosor.
 */
export function createMinimap() {
  const wrap = document.createElement('div');
  wrap.className = 'minimap';
  wrap.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const label = document.createElement('span');
  wrap.append(canvas, label);
  document.body.append(wrap);
  const g = canvas.getContext('2d')!;
  const W = 132;
  const H = 168;
  const dpr = Math.min(2, devicePixelRatio);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  let last = -1;

  const draw = (km: number, T: number) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const cx = 14;
    const cy = H / 2;
    const R = H / 2 - 6;
    SHELLS.forEach((s, i) => {
      // La corteza se engrosa para que se vea
      const r = i === 1 ? R * 0.955 : (s.r / EARTH_KM) * R;
      g.beginPath();
      g.moveTo(cx, cy - r);
      g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
      g.closePath();
      g.fillStyle = s.c;
      g.globalAlpha = 0.9;
      g.fill();
    });
    g.globalAlpha = 1;
    // Perforación: del polo hacia el centro, siguiendo el borde izquierdo
    const depth = (km / EARTH_KM) * R;
    g.strokeStyle = 'rgba(255,255,255,.35)';
    g.lineWidth = 1;
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(cx, cy - R);
    g.lineTo(cx, cy);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = '#ff5a1f';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, cy - R - 2);
    g.lineTo(cx, cy - R + depth);
    g.stroke();
    const pulse = 3.5 + Math.sin(T * 4) * 1;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(cx, cy - R + depth, pulse, 0, Math.PI * 2);
    g.fill();
  };

  return {
    update(km: number, index: number, T: number) {
      draw(km, T);
      const k = Math.round(km);
      if (k !== last) {
        last = k;
        label.textContent = `${LAYERS[index].name} · ${k.toLocaleString('es-EC')} km`;
      }
    },
    dispose() {
      wrap.remove();
    },
  };
}

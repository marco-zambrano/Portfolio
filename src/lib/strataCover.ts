/**
 * Portada de proyecto: el nombre dibujado con estratos, en líneas claras
 * sobre tinta. Son líneas horizontales, como las del pozo, que se engrosan donde pasan por las letras.
 * Sirve para cualquier proyecto, tenga o no captura.
 *
 * Hover: baja el mismo pulso del túnel de la portada. Por donde pasa, las
 * líneas se hinchan y se pintan de naranja. Si el proyecto tiene captura
 * real, debajo del pulso ya no hay líneas sino la captura.
 * Con reduced-motion el pulso salta directo al final.
 */

const GAP = 5; // px entre estratos
const INK = [239, 231, 218]; // líneas en hueso sobre fondo de tinta
const ACC = [255, 90, 31];
const SAND = '#1b1612';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Cover = {
  cv: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  mask: Float32Array;
  shot: boolean;
  p: number;
  target: number;
  raf: number;
  seed: number;
};

function layoutName(g: CanvasRenderingContext2D, name: string, w: number, h: number) {
  const SQUEEZE = 0.7;
  const lines: string[] = [];
  for (const word of name.replace(/([a-z])([A-Z])/g, '$1 $2').split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + word).length <= 6) lines[lines.length - 1] = last + ' ' + word;
    else lines.push(word);
  }
  const font = (px: number) => `800 ${px}px Syne, system-ui, sans-serif`;
  let size = h;
  g.font = font(size);
  const widest = () => Math.max(...lines.map((l) => g.measureText(l).width)) * SQUEEZE;
  while (size > 8 && (widest() > w * 0.84 || size * 0.9 * lines.length > h * 0.74)) {
    size -= 1;
    g.font = font(size);
  }
  g.fillStyle = '#000';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.translate(w / 2, h / 2);
  g.scale(SQUEEZE, 1);
  lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 0.9));
}

function build(cv: HTMLCanvasElement): Cover | null {
  const box = cv.getBoundingClientRect();
  const w = Math.round(box.width);
  const h = Math.round(box.height);
  if (w < 40 || h < 40) return null;
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = w * dpr;
  cv.height = h * dpr;
  const g = cv.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const og = off.getContext('2d', { willReadFrequently: true })!;
  layoutName(og, cv.dataset.name ?? '', w, h);
  const a = og.getImageData(0, 0, w, h).data;
  const mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = a[i * 4 + 3] / 255;

  const shot = !!cv.closest('.pj-img')?.querySelector('.pj-shot');
  return { cv, g, w, h, mask, shot, p: 0, target: 0, raf: 0, seed: (cv.dataset.name ?? '').length * 1.7 };
}

/** Cobertura de las letras alrededor de (x, y): promedio de 5 px en vertical. */
function cover(c: Cover, x: number, y: number) {
  let s = 0;
  for (let k = -2; k <= 2; k++) {
    const yy = Math.min(c.h - 1, Math.max(0, Math.round(y + k)));
    s += c.mask[yy * c.w + x];
  }
  return s / 5;
}

function draw(c: Cover, t: number) {
  const { g, w, h } = c;
  g.clearRect(0, 0, w, h);
  const front = c.p * (h + 40) - 20;
  // Fondo opaco donde todavía no pasó el pulso: tapa la captura
  const open = c.shot ? Math.max(0, Math.min(h, front - 8)) : 0;
  g.fillStyle = SAND;
  g.fillRect(0, open, w, h - open);
  const STEP = 2;
  for (let y = GAP; y < h; y += GAP) {
    const d = y - front;
    // Con captura, lo que el pulso ya recorrió queda abierto
    if (c.shot && d < -8) continue;
    const near = c.p > 0 && c.p < 1 ? Math.exp(-(d * d) / 260) : 0;
    const trail = c.p > 0 && !c.shot && d < 0 ? Math.exp(d / 70) * 0.55 * (c.p < 1 ? 1 : 0) : 0;
    const heat = Math.min(1, Math.max(near, trail));
    const col = INK.map((v, k) => Math.round(v + (ACC[k] - v) * heat));
    const alpha = 0.6 + heat * 0.4;

    const top: number[] = [];
    const bot: number[] = [];
    for (let x = 0; x <= w; x += STEP) {
      const cx = Math.min(w - 1, x);
      const k = cover(c, cx, y);
      // Trazo a mano: una ondulación muy leve propia de cada línea
      const wob = Math.sin(x * 0.021 + y * 0.37 + c.seed) * 0.6;
      const swell = near * Math.sin(x * 0.07 - t * 0.012 + y * 0.2) * 2.4;
      const yc = y + wob + swell;
      const half = 0.45 + k * 1.75 + near * 0.9;
      top.push(x, yc - half);
      bot.push(x, yc + half);
    }
    g.beginPath();
    g.moveTo(top[0], top[1]);
    for (let i = 2; i < top.length; i += 2) g.lineTo(top[i], top[i + 1]);
    for (let i = bot.length - 2; i >= 0; i -= 2) g.lineTo(bot[i], bot[i + 1]);
    g.closePath();
    g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
    g.fill();
  }
}

function animate(c: Cover) {
  if (c.raf) return;
  let last = performance.now();
  const tick = (t: number) => {
    const dt = Math.min(48, t - last);
    last = t;
    const speed = c.target > c.p ? 1 / 900 : 1 / 650;
    c.p = still ? c.target : c.target > c.p ? Math.min(c.target, c.p + dt * speed) : Math.max(c.target, c.p - dt * speed);
    draw(c, t);
    if (c.p !== c.target) c.raf = requestAnimationFrame(tick);
    else c.raf = 0;
  };
  c.raf = requestAnimationFrame(tick);
}

const covers = new Map<HTMLCanvasElement, Cover>();

function setup(cv: HTMLCanvasElement, interactive: boolean) {
  const c = build(cv);
  if (!c) return;
  const prev = covers.get(cv);
  if (prev) cancelAnimationFrame(prev.raf);
  covers.set(cv, c);
  // La vista ampliada muestra la captura completa si existe
  if (!interactive && c.shot) c.p = 1;
  draw(c, 0);
  if (!interactive || cv.dataset.bound) return;
  cv.dataset.bound = '1';
  const card = cv.closest<HTMLElement>('.pj');
  const on = () => {
    const cc = covers.get(cv)!;
    cc.target = 1;
    animate(cc);
  };
  const off = () => {
    const cc = covers.get(cv)!;
    cc.target = 0;
    animate(cc);
  };
  card?.addEventListener('pointerenter', on);
  card?.addEventListener('pointerleave', off);
  card?.addEventListener('focus', on);
  card?.addEventListener('blur', off);
}

export async function initStrataCovers() {
  await document.fonts.load('800 64px Syne').catch(() => {});
  const all = () => [...document.querySelectorAll<HTMLCanvasElement>('canvas.pj-cover')];
  const place = (cv: HTMLCanvasElement) => setup(cv, !cv.closest('.portal-body'));
  all().forEach(place);

  let vw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - vw) < 2) return;
    vw = innerWidth;
    all().forEach(place);
  });

  // La vista ampliada clona la tarjeta: el canvas clonado llega vacío
  new MutationObserver((ms) => {
    for (const m of ms)
      m.addedNodes.forEach((n) => {
        if (n instanceof HTMLElement) n.querySelectorAll<HTMLCanvasElement>('canvas.pj-cover').forEach((cv) => requestAnimationFrame(() => place(cv)));
      });
  }).observe(document.body, { childList: true, subtree: true });
}

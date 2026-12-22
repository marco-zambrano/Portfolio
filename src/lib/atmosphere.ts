import type { Theme } from './theme';

/**
 * Color del fondo según cuánto se ha recorrido la página (0 = portada, 1 = final).
 * En tonos arena (o en tinta, con el tema oscuro): se entibia apenas hacia el final (el núcleo).
 * Lo usan la escena 3D (fondo y niebla) y la isla Atmosphere (fondo del body y tono del texto).
 */
type Stop = [number, [number, number, number]];
const LIGHT: Stop[] = [
  [0, hex('#e8e0d0')],
  [0.55, hex('#e7dccb')],
  [0.85, hex('#e8dccb')],
  [1, hex('#e9d9c6')],
];
const DARK: Stop[] = [
  [0, hex('#1b1612')],
  [0.55, hex('#1c1511')],
  [0.85, hex('#1f1510')],
  [1, hex('#24160f')],
];

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Color RGB (0-255) del fondo para un progreso dado. */
export function backgroundAt(p: number, theme: Theme): [number, number, number] {
  const STOPS = theme === 'dark' ? DARK : LIGHT;
  p = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < STOPS.length - 2 && p > STOPS[i + 1][0]) i++;
  const [p0, a] = STOPS[i];
  const [p1, b] = STOPS[i + 1];
  const t = (p - p0) / (p1 - p0);
  const s = t * t * (3 - 2 * t);
  return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * s)) as [number, number, number];
}

/**
 * Luminancia relativa (WCAG). Por debajo de 0.17 el texto claro (--bone)
 * contrasta más que el oscuro (--ink).
 */
export function isDark([r, g, b]: [number, number, number]) {
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.17;
}

/** Progreso del scroll en toda la página (0..1). */
export function pageProgress(scroll: number) {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? scroll / max : 0;
}

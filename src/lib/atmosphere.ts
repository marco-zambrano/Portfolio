/**
 * Color del fondo según cuánto se ha recorrido la página (0 = portada, 1 = final).
 * La primera mitad se queda en tonos arena; desde la mitad se oscurece poco a poco.
 * Lo usan la escena 3D (fondo y niebla) y la isla Atmosphere (fondo del body y tono del texto).
 */
const STOPS: [number, [number, number, number]][] = [
  [0, hex('#e8e0d0')],
  [0.5, hex('#ddd2bf')],
  [0.66, hex('#c4b49f')],
  // El tramo de tonos medios es corto: ahí ni el texto claro ni el oscuro contrastan bien
  [0.74, hex('#3a2f27')],
  [0.9, hex('#241d18')],
  [1, hex('#1b1612')],
];

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Color RGB (0-255) del fondo para un progreso dado. */
export function backgroundAt(p: number): [number, number, number] {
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

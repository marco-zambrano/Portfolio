/**
 * La mancha de tinta que se abre paso desde el punto de un clic, con unos
 * anillos finos de acento por delante. La comparten el viaje entre páginas
 * (Transport.astro) y el cambio de tema (themeSwitch.ts).
 */
const ACC = '255,90,31';

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Radio que cubre toda la pantalla desde (px, py), con margen para el borde vivo. */
export const cover = (px: number, py: number) => Math.hypot(Math.max(px, innerWidth - px), Math.max(py, innerHeight - py)) * 1.18;

/** Contorno de la mancha: un círculo con el borde ondulado por tres armónicos que giran. */
export function inkEdge(px: number, py: number, r: number, t: number, wob: number) {
  const N = 120;
  return Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + wob * (0.05 * Math.sin(3 * a + t * 2.1) + 0.035 * Math.sin(5 * a - t * 2.7 + 1.3) + 0.02 * Math.sin(8 * a + t * 3.4 + 2.1));
    return [px + Math.cos(a) * r * k, py + Math.sin(a) * r * k] as const;
  });
}

/** Radios de los anillos que corren por delante de una mancha de radio `r`. */
export const ahead = (r: number) => [r * 1.08 + 14, r * 1.17 + 26, r * 1.27 + 40];

/** Anillos finos de acento: los estratos que corren delante de la tinta. */
export function drawRings(g: CanvasRenderingContext2D, px: number, py: number, rs: number[], alpha: number, t: number) {
  rs.forEach((r, i) => {
    if (r <= 1) return;
    g.beginPath();
    const N = 96;
    for (let j = 0; j <= N; j++) {
      const a = (j / N) * Math.PI * 2;
      const k = 1 + 0.02 * Math.sin(4 * a + t * 2 + i);
      const x = px + Math.cos(a) * r * k;
      const y = py + Math.sin(a) * r * k;
      j ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = `rgba(${ACC},${alpha * (1 - i * 0.28)})`;
    g.lineWidth = 1.6 - i * 0.35;
    g.stroke();
  });
}

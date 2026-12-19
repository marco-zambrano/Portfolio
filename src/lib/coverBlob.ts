/**
 * Hover de las portadas con captura: una mancha sale de la broca (80% 30%) y
 * trae la captura. Tres capas con el mismo borde: un filo naranja, una franja
 * de tinta y la captura. El borde usa los armónicos de Transport.astro para
 * que se lea como la misma tinta que cruza entre páginas.
 */
const DUR = 680;
const N = 72;
/** Radio de cada capa respecto al filo naranja. */
const LAYERS: [string, number][] = [['.pj-rim', 1], ['.pj-ink', 0.965], ['.pj-shot', 0.88]];

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function shape(cx: number, cy: number, r: number, t: number, wob: number) {
  if (r < 0.5) return 'circle(0 at 80% 30%)';
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + wob * (0.05 * Math.sin(3 * a + t * 2.1) + 0.035 * Math.sin(5 * a - t * 2.7 + 1.3) + 0.02 * Math.sin(8 * a + t * 3.4 + 2.1));
    pts.push(`${(cx + Math.cos(a) * r * k).toFixed(1)}px ${(cy + Math.sin(a) * r * k).toFixed(1)}px`);
  }
  return `polygon(${pts.join(',')})`;
}

function bind(card: HTMLElement) {
  const fig = card.querySelector<HTMLElement>('.pj-img');
  const els = LAYERS.map(([sel, f]) => [card.querySelector<HTMLElement>(sel), f] as const).filter(([el]) => el);
  if (!fig || els.length < 3) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let v = 0, goal = 0, last = 0, raf = 0;

  const draw = (now: number) => {
    const w = fig.clientWidth, h = fig.clientHeight;
    const cx = w * 0.8, cy = h * 0.3;
    // Lo justo para tapar la esquina más lejana aun en el valle del borde
    const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    const R = (far / 0.89 / 0.88) * 1.03;
    const e = ease(v);
    const t = now / 1000;
    els.forEach(([el, f], j) => (el!.style.clipPath = shape(cx, cy, R * e * f, t + j * 0.4, 1 + (1 - e) * 0.8)));
  };

  const step = (now: number) => {
    const dt = last ? now - last : 16;
    last = now;
    v = goal > v ? Math.min(goal, v + dt / DUR) : Math.max(goal, v - dt / DUR);
    draw(now);
    raf = v === goal ? 0 : requestAnimationFrame(step);
  };

  const go = (to: number) => {
    goal = to;
    if (still.matches) {
      v = to;
      draw(0);
      return;
    }
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(step);
    }
  };

  card.addEventListener('pointerenter', () => go(1));
  card.addEventListener('pointerleave', () => go(0));
  card.addEventListener('focus', () => card.matches(':focus-visible') && go(1));
  card.addEventListener('blur', () => go(0));
}

export function initCoverBlobs() {
  document.querySelectorAll<HTMLElement>('.pj--card.has-shot').forEach(bind);
}

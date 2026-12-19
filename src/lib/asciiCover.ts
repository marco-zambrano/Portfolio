/**
 * Portada de proyecto en ASCII: el nombre se dibuja en un canvas con la
 * tipografía display del sitio y se traduce a caracteres por densidad.
 * Así cualquier proyecto tiene portada, tenga o no captura.
 *
 * Movimiento: unos pocos caracteres del fondo parpadean (la pantalla está
 * viva) y al pasar el mouse el nombre se "decodifica" de izquierda a derecha
 * al mismo ritmo que la línea de escaneo del CSS. Con reduced-motion, quieto.
 */

const RAMP = ' .:-=+*#%@';
const NOISE = '.·:';
const GLYPHS = '#%@*+=-:01';

type Cover = { el: HTMLElement; cols: number; rows: number; base: string[]; mask: boolean[]; busy?: boolean };

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function measure(el: HTMLElement) {
  const probe = document.createElement('span');
  probe.textContent = 'M'.repeat(20);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  el.appendChild(probe);
  const cw = probe.getBoundingClientRect().width / 20;
  probe.remove();
  const lh = parseFloat(getComputedStyle(el).lineHeight) || cw * 2;
  return { cw, lh };
}

function render(el: HTMLElement): Cover | null {
  const name = el.dataset.name ?? '';
  const { cw, lh } = measure(el);
  const box = el.getBoundingClientRect();
  if (!cw || box.width < 40) return null;
  const cols = Math.floor(box.width / cw);
  const rows = Math.floor(box.height / lh);
  const CW = 4;
  const CH = Math.max(4, Math.round((CW * lh) / cw));
  const cv = document.createElement('canvas');
  cv.width = cols * CW;
  cv.height = rows * CH;
  const g = cv.getContext('2d', { willReadFrequently: true })!;

  // Una palabra por línea (las cortas se juntan) y condensada en horizontal:
  // Syne es muy ancha y en ASCII necesita altura para leerse.
  const SQUEEZE = 0.62;
  const lines: string[] = [];
  // CineStream → Cine / Stream: las mayúsculas internas también parten
  for (const w of name.replace(/([a-z])([A-Z])/g, '$1 $2').split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + w).length <= 6) lines[lines.length - 1] = last + ' ' + w;
    else lines.push(w);
  }
  const font = (px: number) => `800 ${px}px Syne, system-ui, sans-serif`;
  let size = cv.height;
  g.font = font(size);
  const widest = () => Math.max(...lines.map((l) => g.measureText(l).width)) * SQUEEZE;
  while (size > 8 && (widest() > cv.width * 0.88 || size * 0.92 * lines.length > cv.height * 0.78)) {
    size -= 2;
    g.font = font(size);
  }
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const step = size * 0.92;
  g.save();
  g.translate(cv.width / 2, cv.height / 2);
  g.scale(SQUEEZE, 1);
  lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * step));
  g.restore();

  const px = g.getImageData(0, 0, cv.width, cv.height).data;
  const base: string[] = [];
  const mask: boolean[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) sum += px[((r * CH + y) * cv.width + c * CW + x) * 4 + 3];
      const v = sum / (CW * CH * 255);
      const on = v > 0.04;
      mask.push(on);
      base.push(on ? RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(v * (RAMP.length - 1)))] : Math.random() < 0.035 ? NOISE[(Math.random() * NOISE.length) | 0] : ' ');
    }
  }
  const cover = { el, cols, rows, base, mask };
  paint(cover, base);
  return cover;
}

function paint(c: Cover, chars: string[]) {
  let out = '';
  for (let r = 0; r < c.rows; r++) out += chars.slice(r * c.cols, (r + 1) * c.cols).join('') + (r < c.rows - 1 ? '\n' : '');
  c.el.textContent = out;
}

/** Decodifica el nombre al ritmo de la línea de escaneo (de arriba abajo). */
function decode(c: Cover, ms = 850) {
  if (still || c.busy) return;
  c.busy = true;
  const t0 = performance.now();
  const tick = (t: number) => {
    const k = Math.min(1, (t - t0) / ms);
    const edge = k * (c.rows + 2);
    const chars = c.base.map((ch, i) => {
      const r = Math.floor(i / c.cols);
      const near = Math.abs(r - edge) < 2.2;
      if (r > edge) return c.mask[i] ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ch;
      return near && c.mask[i] ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ch;
    });
    paint(c, chars);
    if (k < 1) requestAnimationFrame(tick);
    else {
      c.busy = false;
      paint(c, c.base);
    }
  };
  requestAnimationFrame(tick);
}

export async function initAsciiCovers() {
  const els = [...document.querySelectorAll<HTMLElement>('.pj-ascii[data-name]')];
  if (!els.length) return;
  await document.fonts.load('800 64px Syne').catch(() => {});
  const covers = new Map<HTMLElement, Cover>();
  const build = (el: HTMLElement) => {
    const c = render(el);
    if (c) covers.set(el, c);
  };
  els.forEach(build);

  let w = innerWidth;
  const ro = new ResizeObserver(() => {
    if (Math.abs(innerWidth - w) < 2) return;
    w = innerWidth;
    els.forEach(build);
  });
  els.forEach((el) => ro.observe(el));

  els.forEach((el) => {
    const card = el.closest<HTMLElement>('.pj');
    const go = () => {
      const c = covers.get(el);
      if (c) decode(c);
    };
    card?.addEventListener('pointerenter', go);
    card?.addEventListener('focus', go);
  });

  if (still) return;
  // Parpadeo del fondo, solo en las portadas visibles
  const visible = new Set<HTMLElement>();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement))));
  els.forEach((el) => io.observe(el));
  setInterval(() => {
    visible.forEach((el) => {
      const c = covers.get(el);
      if (!c || c.busy) return;
      for (let n = 0; n < 6; n++) {
        const i = (Math.random() * c.base.length) | 0;
        if (!c.mask[i]) c.base[i] = Math.random() < 0.5 ? ' ' : NOISE[(Math.random() * NOISE.length) | 0];
      }
      paint(c, c.base);
    });
  }, 180);
}

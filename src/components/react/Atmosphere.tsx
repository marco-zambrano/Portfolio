import { useEffect } from 'react';
import { backgroundAt, isDark, pageProgress } from '../../lib/atmosphere';
import { scrollPosition } from '../../lib/motion';
import { getTheme } from '../../lib/theme';
import { createDepthModel } from '../../lib/geology';
import { emitDepth, emitQuake } from '../../lib/sceneEvents';

/** Elementos que ya tienen su propio clic: ahí no se dispara la onda sísmica. */
const INTERACTIVE = 'a,button,input,textarea,select,label,[data-portal],.term,#portal';

/**
 * Fondo de la página: el color se oscurece de forma progresiva con el scroll
 * (claro en la primera mitad) y el texto cambia de tono cuando hace falta.
 * También informa al medidor la profundidad real (km), la temperatura y la
 * capa actual, y avisa a la escena de los clics sobre el fondo.
 */
export default function Atmosphere() {
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name=theme-color]');
    const depth = createDepthModel();
    depth.measure();
    const remeasure = () => {
      depth.measure();
      lastScroll = -1;
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    addEventListener('load', remeasure);
    addEventListener('theme:change', remeasure);

    let lastKey = '';
    let raf = 0;
    let lastScroll = -1;
    let lastTone = '';

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const scroll = scrollPosition();
      // Sin scroll no cambia nada: no se toca el DOM
      if (scroll === lastScroll) return;
      lastScroll = scroll;
      const p = pageProgress(scroll);
      const rgb = backgroundAt(p, getTheme());
      const key = rgb.join(',');
      if (key !== lastKey) {
        lastKey = key;
        const css = `rgb(${key})`;
        // Con WebGL el lienzo ya pinta el fondo; cambiar el del body en cada
        // fotograma obligaría a repintar toda la página
        if (root.classList.contains('static')) document.body.style.backgroundColor = css;
        meta?.setAttribute('content', css);
        const tone = isDark(rgb) ? 'dark' : 'light';
        if (tone !== lastTone) {
          lastTone = tone;
          root.dataset.tone = tone;
        }
      }
      const d = depth.at(scroll);
      emitDepth({ depth: d.km, name: d.layer.name, tempC: d.tempC, gpa: d.gpa, index: d.index, t: d.t });
    };
    raf = requestAnimationFrame(loop);

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest(INTERACTIVE) || getSelection()?.toString()) return;
      emitQuake({ x: (e.clientX / innerWidth) * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 });
    };
    addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('load', remeasure);
      removeEventListener('theme:change', remeasure);
      removeEventListener('click', onClick);
    };
  }, []);

  return null;
}

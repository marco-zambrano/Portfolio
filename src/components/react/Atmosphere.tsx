import { useEffect } from 'react';
import { backgroundAt, isDark, pageProgress } from '../../lib/atmosphere';
import { scrollPosition } from '../../lib/motion';
import { emitDepth } from '../../lib/sceneEvents';

/** Profundidad del recorrido completo en metros (la misma escala del medidor). */
const MAX_DEPTH = 1490;

/**
 * Fondo de la página: el color se oscurece de forma progresiva con el scroll
 * (claro en la primera mitad) y el texto cambia de tono cuando hace falta.
 * También informa al medidor lateral la profundidad y la sección actual.
 */
export default function Atmosphere() {
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name=theme-color]');
    const sections = [...document.querySelectorAll<HTMLElement>('[data-name]')];
    let lastKey = '';
    let lastName = '';
    let raf = 0;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const p = pageProgress(scrollPosition());
      const rgb = backgroundAt(p);
      const key = rgb.join(',');
      if (key !== lastKey) {
        lastKey = key;
        const css = `rgb(${key})`;
        document.body.style.backgroundColor = css;
        root.dataset.tone = isDark(rgb) ? 'dark' : 'light';
        meta?.setAttribute('content', css);
      }

      const mid = innerHeight / 2;
      const here = sections.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= mid && r.bottom > mid;
      });
      const name = here?.dataset.name ?? lastName ?? 'Superficie';
      lastName = name;
      emitDepth({ depth: Math.round(p * MAX_DEPTH), name });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}

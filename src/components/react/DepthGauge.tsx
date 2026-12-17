import { useEffect, useRef } from 'react';
import type { DepthDetail } from '../../lib/sceneEvents';
import { LAYERS } from '../../lib/geology';

/**
 * Medidor lateral de profundidad: kilómetros reales, temperatura y capa
 * actual, con una marca por capa en el riel. Se actualiza escribiendo directo
 * en el DOM, sin re-renderizar React.
 */
export default function DepthGauge() {
  const depthRef = useRef<HTMLSpanElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fmt = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 0 });
    let last = '';
    let lastName = '';
    const onDepth = (e: CustomEvent<DepthDetail>) => {
      const { depth, name, tempC, index, t } = e.detail;
      const key = `${Math.round(depth)}|${Math.round(tempC)}`;
      if (key !== last) {
        last = key;
        depthRef.current!.textContent = fmt.format(depth) + ' km';
        tempRef.current!.textContent = fmt.format(tempC) + ' °C';
      }
      // El punto avanza por tramos iguales: uno por capa
      const pos = Math.min(1, (index + (index < LAYERS.length - 1 ? t : 0)) / (LAYERS.length - 1));
      dotRef.current!.style.top = pos * 100 + '%';
      if (name !== lastName) {
        lastName = name;
        nameRef.current!.textContent = name;
      }
    };
    window.addEventListener('scene:depth', onDepth);
    return () => window.removeEventListener('scene:depth', onDepth);
  }, []);

  return (
    <div className="gauge" aria-hidden="true">
      <div className="read">
        <span ref={depthRef}>0 km</span>
        <span ref={tempRef}>15 °C</span>
        <span ref={nameRef}>Superficie</span>
      </div>
      <div className="rail">
        {LAYERS.map((l, i) => (
          <i key={l.id} style={{ top: (i / (LAYERS.length - 1)) * 100 + '%' }} />
        ))}
        <b ref={dotRef} />
      </div>
    </div>
  );
}

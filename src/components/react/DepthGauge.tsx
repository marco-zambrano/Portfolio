import { useEffect, useRef } from 'react';
import type { DepthDetail } from '../../lib/sceneEvents';

/** Profundidad del recorrido completo en metros (cámara a -166 × 9). */
const MAX_DEPTH = 1490;

/**
 * Medidor lateral de profundidad: metros y estrato actual. Se actualiza en cada
 * fotograma escribiendo directo en el DOM, sin re-renderizar React.
 */
export default function DepthGauge() {
  const depthRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fmt = new Intl.NumberFormat('es-EC');
    let lastDepth = -1;
    let lastName = '';
    const onDepth = (e: CustomEvent<DepthDetail>) => {
      const { depth, name } = e.detail;
      if (depth !== lastDepth) {
        lastDepth = depth;
        depthRef.current!.textContent = fmt.format(depth) + ' m';
        dotRef.current!.style.top = Math.min(100, (depth / MAX_DEPTH) * 100) + '%';
      }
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
        <span ref={depthRef}>0 m</span>
        <span ref={nameRef}>Superficie</span>
      </div>
      <div className="rail">
        <b ref={dotRef} />
      </div>
    </div>
  );
}

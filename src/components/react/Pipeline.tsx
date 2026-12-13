import { useEffect, useRef, useState } from 'react';
import { ensureGsap, isSmallScreen, prefersReducedMotion } from '../../lib/motion';

type Step = { title: string; text: string };

/**
 * Pipeline de entrega que se "ejecuta" con el scroll: la barra se llena
 * y cada etapa se enciende al alcanzarla. Vertical en móvil.
 */
export default function Pipeline({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const small = isSmallScreen();
    const set = (p: number) => {
      if (bar.current) bar.current.style.transform = `${small ? 'scaleY' : 'scaleX'}(${p})`;
      let n = -1;
      steps.forEach((_, i) => {
        if (p >= i / (steps.length - 1) - 0.001) n = i;
      });
      setActive(n);
    };

    if (prefersReducedMotion()) {
      set(1);
      return;
    }
    const { ScrollTrigger } = ensureGsap();
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 80%',
      end: 'top 30%',
      scrub: true,
      onUpdate: (s) => set(s.progress),
    });
    return () => st.kill();
  }, [steps]);

  return (
    <div className="pipe" id="pipe" ref={root} aria-label="Pipeline de entrega">
      <div className="track">
        <b id="pipeBar" ref={bar} />
      </div>
      <ol>
        {steps.map((s, i) => (
          <li key={s.title} className={i <= active ? 'on' : undefined}>
            <strong>{s.title}</strong>
            {s.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

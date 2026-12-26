/**
 * Capas de la Tierra y su sección. El orden sigue al de la página: cada
 * sección empieza donde empieza su capa, y la profundidad en kilómetros se
 * interpola entre el borde superior de una sección y el de la siguiente.
 * Lo usan el medidor, la atmósfera y las escenas de cada concepto.
 */
import type { Lang } from './i18n';

export interface Layer {
  /** id de la sección (o "top" para la portada). */
  id: string;
  name: Record<Lang, string>;
  /** Profundidad real a la que empieza la capa (km). */
  km: number;
  /** Temperatura aproximada al empezar (°C). */
  tempC: number;
  /** Presión aproximada al empezar (GPa). */
  gpa: number;
  /** Color dominante de la roca (para escenas y UI). */
  rock: string;
  /** Color de calor/acento propio de la capa. */
  glow: string;
}

export const LAYERS: Layer[] = [
  { id: 'top', name: { es: 'Superficie', en: 'Surface' }, km: 0, tempC: 15, gpa: 0, rock: '#d8ccb6', glow: '#ff5a1f' },
  { id: 'muestras', name: { es: 'Corteza', en: 'Crust' }, km: 1, tempC: 40, gpa: 0.03, rock: '#b7a588', glow: '#ff7a3a' },
  { id: 'sobre-mi', name: { es: 'Manto superior', en: 'Upper mantle' }, km: 35, tempC: 500, gpa: 1, rock: '#8a5a3c', glow: '#ff6a24' },
  { id: 'habilidades', name: { es: 'Manto inferior', en: 'Lower mantle' }, km: 670, tempC: 1900, gpa: 24, rock: '#5e3424', glow: '#ff5a1f' },
  { id: 'agente', name: { es: 'Núcleo externo', en: 'Outer core' }, km: 2890, tempC: 4000, gpa: 136, rock: '#3a1d14', glow: '#ffb070' },
  { id: 'contacto', name: { es: 'Centro', en: 'Center' }, km: 6371, tempC: 6000, gpa: 360, rock: '#1b0f0a', glow: '#fff1dc' },
];

export const EARTH_KM = 6371;

export interface DepthInfo {
  km: number;
  tempC: number;
  gpa: number;
  /** Índice de la capa actual en LAYERS. */
  index: number;
  /** Progreso dentro de la capa actual (0..1). */
  t: number;
  layer: Layer;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Modelo de profundidad: mide dónde empieza cada sección y convierte scroll en
 * kilómetros. `measure()` se vuelve a llamar al cambiar el tamaño de la página.
 */
export function createDepthModel() {
  /** Scroll (px) en el que empieza cada capa: el borde superior de su sección en el centro de la pantalla. */
  let starts: number[] = LAYERS.map((_, i) => i * 1000);

  const measure = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    starts = LAYERS.map((l, i) => {
      if (i === 0) return 0;
      const el = document.getElementById(l.id);
      if (!el) return (i / (LAYERS.length - 1)) * max;
      return Math.max(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.5);
    });
    // El centro se alcanza al final de la página
    starts[starts.length - 1] = Math.min(starts[starts.length - 1], max);
    for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i], starts[i - 1] + 1);
  };

  const at = (scroll: number, out?: DepthInfo): DepthInfo => {
    let i = 0;
    while (i < starts.length - 2 && scroll >= starts[i + 1]) i++;
    const t = Math.min(1, Math.max(0, (scroll - starts[i]) / (starts[i + 1] - starts[i])));
    const a = LAYERS[i];
    const b = LAYERS[i + 1];
    const o = out ?? ({} as DepthInfo);
    o.km = lerp(a.km, b.km, t);
    o.tempC = lerp(a.tempC, b.tempC, t);
    o.gpa = lerp(a.gpa, b.gpa, t);
    o.index = t >= 1 && i === starts.length - 2 ? i + 1 : i;
    o.t = t;
    o.layer = LAYERS[o.index];
    return o;
  };

  /** Scroll (px) en el que empieza la capa i. */
  const startOf = (i: number) => starts[Math.min(starts.length - 1, Math.max(0, i))];

  return { measure, at, startOf, get starts() { return starts; } };
}

export type DepthModel = ReturnType<typeof createDepthModel>;

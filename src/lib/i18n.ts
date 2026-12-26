/**
 * Idiomas del sitio. El español es el predeterminado y vive en la raíz; el
 * inglés, en /en. Los textos sueltos de cada componente van en el mismo lugar
 * donde se usan, con t('español', 'english'); los de los datos, en data/*.en.ts.
 */
export type Lang = 'es' | 'en';

export const asLang = (l?: string): Lang => (l === 'en' ? 'en' : 'es');
export const tr = (lang: Lang) => (es: string, en: string) => (lang === 'en' ? en : es);

/** Idioma de la página abierta, para los scripts del navegador. */
export const pageLang = () => asLang(document.documentElement.lang);

/** Formato de números y fechas de cada idioma. */
export const LOCALE = { es: 'es-EC', en: 'en-US' };

export type PageId = 'inicio' | 'proyectos' | 'experiencia' | 'eventos';

/** Las páginas del sitio: su ruta y su nombre en cada idioma. */
export const PAGES: Record<PageId, Record<Lang, { href: string; label: string }>> = {
  inicio: { es: { href: '/', label: 'Inicio' }, en: { href: '/en', label: 'Home' } },
  proyectos: { es: { href: '/proyectos', label: 'Proyectos' }, en: { href: '/en/projects', label: 'Projects' } },
  experiencia: { es: { href: '/experiencia', label: 'Experiencia' }, en: { href: '/en/experience', label: 'Experience' } },
  eventos: { es: { href: '/eventos', label: 'Hackatones y eventos' }, en: { href: '/en/events', label: 'Hackathons and events' } },
};

/** Qué página es una ruta, en cualquiera de los dos idiomas. */
export function pageAt(pathname: string): PageId | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  return (Object.keys(PAGES) as PageId[]).find((id) => PAGES[id].es.href === path || PAGES[id].en.href === path);
}

/** Lo que se traduce de un dato: la misma forma, con solo los textos que cambian. */
export type Overlay<T> = T extends string ? string : T extends (infer U)[] ? Overlay<U>[] : { [K in keyof T]?: Overlay<T[K]> };

/**
 * Pone los textos en inglés encima de los datos en español. Si una lista tiene
 * distinto largo, la traducción quedó a medias: falla el build y dice dónde.
 */
export function overlay<T>(es: T, en?: Overlay<T>): T {
  if (en === undefined) return es;
  if (Array.isArray(es)) {
    const list = en as unknown[];
    if (es.length !== list.length) throw new Error(`Falta traducir al inglés: ${JSON.stringify(es).slice(0, 120)}`);
    return es.map((v, i) => overlay(v, list[i] as never)) as T;
  }
  if (es && typeof es === 'object') {
    return Object.fromEntries(Object.entries(es).map(([k, v]) => [k, overlay(v, (en as Record<string, never>)[k])])) as T;
  }
  return en as T;
}

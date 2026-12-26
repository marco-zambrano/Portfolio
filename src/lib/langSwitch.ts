/**
 * Cambio de idioma sin salir de la página: pide esta misma página en el otro
 * idioma y copia solo sus textos. La escena, el scroll y los filtros siguen
 * como estaban. Si algo no coincide, abre la otra página de la forma normal.
 */

/** Atributos con texto o rutas. Los demás (clases, estilos, filtros) son estado de la página abierta. */
const ATTRS = ['href', 'hreflang', 'title', 'alt', 'aria-label', 'aria-current', 'placeholder', 'data-alt', 'data-name'];

/** Las islas de React se traducen solas al recibir el idioma nuevo en sus props. */
function island(live: Element, next: Element) {
  const props = next.getAttribute('props')!;
  if (live.getAttribute('props') === props) return;
  // Con `ssr` todavía no arrancó: se traduce su HTML, sin reemplazarlo, porque
  // Astro vigila esos elementos para saber cuándo quedan a la vista
  if (live.hasAttribute('ssr')) [...next.children].forEach((n, i) => copy(live.children[i], n));
  // Astro solo vuelve a dibujar una isla ya montada si lleva `ssr`
  live.setAttribute('ssr', '');
  live.setAttribute('props', props);
}

/** `next` es el mismo nodo que `live`, en el otro idioma. */
function copy(live: Node | undefined, next: Node) {
  if (live?.nodeName !== next.nodeName) throw new Error(`Las dos versiones no coinciden en ${next.nodeName}`);
  if (live instanceof Text) {
    if (live.data !== next.textContent) live.data = next.textContent!;
    return;
  }
  if (!(live instanceof Element) || !(next instanceof Element)) return;
  if (live.localName === 'astro-island') return island(live, next);
  for (const name of ATTRS) {
    const value = next.getAttribute(name);
    if (value === null) live.removeAttribute(name);
    else if (value !== live.getAttribute(name)) live.setAttribute(name, value);
  }
  next.childNodes.forEach((n, i) => copy(live.childNodes[i], n));
}

/**
 * Los textos nuevos cambian de largo y correrían la página: lo que se está
 * leyendo se queda a la misma altura. Devuelve la función que lo acomoda.
 */
function holdPlace() {
  const root = document.documentElement;
  const top = (el: Element) => el.getBoundingClientRect().top;
  const el = [...document.querySelectorAll('main :is(h1,h2,h3,p,li)')].find((e) => e.getClientRects().length && top(e) >= 0);
  const before = el ? top(el) : 0;
  // El ajuste propio del navegador no cubre la línea de tiempo de Experiencia, y Safari no lo tiene
  root.style.overflowAnchor = 'none';
  return () => {
    if (el) scrollBy({ top: top(el) - before, behavior: 'instant' });
    root.style.overflowAnchor = '';
  };
}

export async function switchLang(href: string) {
  try {
    const res = await fetch(href);
    if (!res.ok) throw new Error(`${href}: ${res.status}`);
    const next = new DOMParser().parseFromString(await res.text(), 'text/html');
    const settle = holdPlace();
    document.documentElement.lang = next.documentElement.lang;
    copy(document.body, next.body);
    document.title = next.title;
    for (const sel of ['meta[name=description]', 'meta[property="og:title"]', 'meta[property="og:description"]']) {
      document.querySelector(sel)!.setAttribute('content', next.querySelector(sel)!.getAttribute('content')!);
    }
    history.replaceState(history.state, '', href + location.hash);
    dispatchEvent(new Event('lang:change'));
    // Los textos nuevos cambian de largo: se vuelve a medir la página
    dispatchEvent(new Event('resize'));
    // En el mismo cuadro, después de que Experiencia reacomode su línea de tiempo
    requestAnimationFrame(settle);
  } catch (err) {
    console.warn('[portafolio] Cambio de idioma con recarga:', err);
    location.assign(href);
  }
}

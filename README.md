# Portafolio de Marco Zambrano: "Perforación"

Portafolio de una sola página construido con **Astro** e islas de **React**. La portada es un mapa topográfico 3D con un cráter. Al hacer scroll la cámara gira hacia un costado, la superficie se corta como una rebanada y queda un corte lateral de la Tierra: la perforación baja desde el cráter atravesando un estrato por sección hasta llegar al núcleo. El fondo se oscurece poco a poco desde la mitad del recorrido.

**Superficie** → **Proyectos** → **Experiencia** → **Stack** → **Agentes** → **Sobre mí** → **Núcleo** (contacto)

## Vista previa

![Hero con mapa topográfico y cámara 3D](screenshots/hero.png)

![Sección de experiencia, a 240 m de profundidad](screenshots/experiencia.png)

## Stack

| Capa | Herramientas |
| --- | --- |
| Framework | Astro 7 (HTML estático, cero JS por defecto) |
| Islas interactivas | React 19 |
| 3D | Three.js 0.170 con shaders GLSL propios |
| Scroll y animación | Lenis + GSAP ScrollTrigger |
| Tipos | TypeScript estricto + `astro check` |

## Empezar

Requiere Node.js 22.23.4 o superior.

```bash
bun install
bun run dev       # http://localhost:4321
bun run build     # verifica tipos y genera dist/
bun run preview   # sirve el build
```

## Estructura

```text
src/
├── data/profile.ts            Todo el contenido: textos, stack, proyectos, contacto y respuestas del agente
├── layouts/Layout.astro       <head>, fuentes y fallback de movimiento reducido
├── pages/index.astro          Compone las secciones y monta las islas
├── styles/global.css          Tokens de diseño y estilos
├── components/
│   ├── sections/*.astro       Secciones estáticas (sin JavaScript)
│   └── react/*.tsx            Islas: Scene3D, Atmosphere, SmoothScroll, ScrollAnimations,
│                              AgentTerminal, CopyEmail, Loader, DepthGauge
├── lib/
│   ├── motion.ts              GSAP, Lenis compartido y media queries
│   ├── atmosphere.ts          Color del fondo según el scroll y tono del texto
│   └── sceneEvents.ts         Eventos entre la escena y otras islas (scene:ready, scene:depth)
└── scene/
    ├── world.ts               Renderer, recorrido de la cámara y bucle de animación
    ├── shaders.ts, palette.ts, textures.ts, types.ts
    └── layers/                surface (portada) y section (corte lateral: estratos, perforación y núcleo)
```

### Cómo se mueve la cámara y el color

Durante la primera pantalla de scroll la cámara gira de la vista desde arriba a la vista lateral, mientras la superficie se corta de atrás hacia adelante (`setCut`). Después baja en línea recta por el corte y la punta de la perforación avanza con ella hasta el núcleo. Cada `section[data-name]` dentro de `main` crea una frontera de estrato a la profundidad en la que empieza, así que agregar una sección agrega su capa. Los estratos toman el color de la misma escala que el fondo de la página. El color del fondo sale de `backgroundAt()` en `src/lib/atmosphere.ts` (paradas de color según el progreso de la página) y la isla `Atmosphere` cambia `<html data-tone>` entre `light` y `dark` para que el texto siempre contraste. Para cambiar cuándo se oscurece, edita las paradas `STOPS`.

Cada sección con `data-name` aparece con ese nombre en el medidor lateral.

## Accesibilidad y rendimiento

- La experiencia (3D, Lenis y GSAP) es la misma en cualquier equipo, sin depender de la preferencia de movimiento reducido del sistema.
- Si el navegador no puede crear un contexto WebGL (se reintenta con opciones más seguras), se oculta el lienzo y queda solo el fondo de color y el motivo queda en `<html data-fallback>` y en la consola.
- El corte lateral es un solo plano con shader; en pantallas pequeñas hay menos geometría y chispas.
- Las secciones son HTML estático; solo las islas cargan JavaScript.

## Pendiente

Datos marcados con borde punteado en la página (`class="ph"`): correo público, LinkedIn, CV, enlace o demo de CEISH y más proyectos. Se editan en `src/data/profile.ts`.

## Despliegue

`bun run build` genera `dist/`, que se puede subir tal cual a Vercel, Netlify, Cloudflare Pages o GitHub Pages.

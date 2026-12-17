# Portafolio de Marco Zambrano: "Perforación"

Portafolio de una sola página construido con **Astro** e islas de **React**. Al hacer scroll, la cámara 3D perfora los estratos del stack:

**Superficie** (mapa topográfico) → **Proyectos** (muestras extraídas) → **Interfaz** (frontend) → **Infraestructura** (DevOps) → **Núcleo** (agentes de IA) → **Contacto**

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
npm install
npm run dev       # http://localhost:4321
npm run build     # verifica tipos y genera dist/
npm run preview   # sirve el build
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
│   └── react/*.tsx            Islas: Scene3D, SmoothScroll, ScrollAnimations, Pipeline,
│                              AgentTerminal, CopyEmail, Loader, DepthGauge
├── lib/
│   ├── motion.ts              GSAP, Lenis compartido y media queries
│   └── sceneEvents.ts         Eventos entre la escena y otras islas (scene:ready, scene:depth)
└── scene/
    ├── world.ts               Renderer, luces, bucle de animación y capas
    ├── rig.ts                 Cámara guiada por el scroll
    ├── shaders.ts, palette.ts, textures.ts, types.ts
    └── layers/                surface, shaft, strata, panes, infra, core, samples
```

### Cómo se mueve la cámara

Cada sección declara su encuadre en `data-cam`:

```html
<section data-cam="camY,lookY,radio,ánguloEnGrados,colorDeFondo,densidadDeNiebla" data-name="Nombre en el medidor">
```

`rig.ts` mide en qué scroll queda centrada cada sección e interpola entre encuadres. Para agregar una sección con su propio plano basta con darle un `data-cam`.

### Agregar una capa 3D

Crea `src/scene/layers/mi-capa.ts` que exporte `createMiCapa(ctx): Layer` y agrégala a la lista `layers` de `world.ts`. Cada capa decide en su `update()` cuándo dibujarse según `frame.cy` (la altura de la cámara).

## Accesibilidad y rendimiento

- La experiencia (3D, Lenis y GSAP) es la misma en cualquier equipo, sin depender de la preferencia de movimiento reducido del sistema.
- Si el navegador no puede crear un contexto WebGL (se reintenta con opciones más seguras), se muestra un degradado estático y el motivo queda en `<html data-fallback>` y en la consola.
- Las capas fuera de cámara no se dibujan; en pantallas pequeñas hay menos geometría y partículas.
- Contenedores e iconos de nodos usan `InstancedMesh` (una draw call cada uno).
- Las secciones son HTML estático; solo las islas cargan JavaScript.

## Pendiente

Datos marcados con borde punteado en la página (`class="ph"`): correo público, LinkedIn, CV, enlace o demo de CEISH y más proyectos. Se editan en `src/data/profile.ts`.

## Despliegue

`npm run build` genera `dist/`, que se puede subir tal cual a Vercel, Netlify, Cloudflare Pages o GitHub Pages.

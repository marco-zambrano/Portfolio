# Portafolio de Marco Zambrano: "Perforación"

Portafolio en español e inglés, hecho con **Astro** e islas de **React**.

![Portada del sitio: el nombre sobre un mapa topográfico con un cráter](.github/portada.webp)

**Sitio:** [marco-zambrano-portfolio.vercel.app](https://marco-zambrano-portfolio.vercel.app)

La portada es un mapa topográfico en 3D con un cráter. Al hacer scroll, la cámara entra al cráter y baja por el pozo hasta el núcleo de la Tierra. Cada sección empieza en una capa, y un medidor lateral muestra la profundidad, la temperatura y el nombre de la capa.

| Sección | Capa | Profundidad |
| --- | --- | --- |
| Portada | Superficie | 0 km |
| Proyectos | Corteza | 1 km |
| Sobre mí | Manto superior | 35 km |
| Habilidades | Manto inferior | 670 km |
| Sala de máquinas (una terminal de juguete) | Núcleo externo | 2.890 km |
| Contacto | Centro | 6.371 km |

## Páginas

| Página | Español | Inglés |
| --- | --- | --- |
| Inicio | `/` | `/en` |
| Proyectos | `/proyectos` | `/en/projects` |
| Trayectoria | `/experiencia` | `/en/experience` |
| Hackatones y eventos | `/eventos` | `/en/events` |

## Stack

| Capa | Herramientas |
| --- | --- |
| Framework | Astro 7, sitio estático |
| Islas interactivas | React 19 |
| 3D | Three.js 0.170 con shaders GLSL propios |
| Scroll y animación | Lenis y GSAP ScrollTrigger |
| Tipos | TypeScript y `astro check` |
| Despliegue | GitHub Actions y Vercel |

## Empezar

Requiere [Bun](https://bun.sh) y Node.js 22.23.4 o superior.

```bash
bun install
bun run dev       # http://localhost:4321
bun run check     # verifica tipos
bun run build     # verifica tipos y genera dist/
bun run preview   # sirve el build
```

## Dónde se edita cada cosa

| Qué | Dónde |
| --- | --- |
| Textos, proyectos, experiencia, habilidades y contacto | `src/data/profile.ts` |
| Hackatones y eventos | `src/data/eventos.ts`, con las fotos en `public/eventos/` |
| Traducción al inglés de esos datos | `src/data/profile.en.ts` y `src/data/eventos.en.ts` |
| Textos sueltos de un componente | En el mismo componente, con `t('español', 'english')` |
| Rutas y nombres de las páginas | `PAGES`, en `src/lib/i18n.ts` |
| CV | Word en `cv/` y los PDF que se descargan en `public/` |
| Colores y estilos | `src/styles/global.css` |

## Estructura

```text
src/
├── data/                Contenido en español, su traducción (*.en.ts) y los logos
├── layouts/             Layout (<head>, fuentes y tema) y Page (páginas interiores)
├── pages/               Las cuatro páginas; en/ usa las mismas en inglés
├── styles/global.css    Tokens de diseño y estilos
├── components/
│   ├── sections/        Barra de navegación y secciones de la portada
│   ├── ui/              Tarjetas, diagramas, visor de fotos, menú del CV y transición entre páginas
│   └── react/           Islas: Scene3D, Atmosphere, DepthGauge, ProjectPortal, Shell (la terminal),
│                        SmoothScroll y ScrollAnimations
├── lib/
│   ├── i18n.ts          Idiomas, rutas y traducción de los datos
│   ├── langSwitch.ts    Cambio de idioma sin recargar la página
│   ├── theme.ts, themeSwitch.ts, ink.ts
│   │                    Tema claro u oscuro y la mancha de tinta de las transiciones
│   ├── geology.ts       Capas de la Tierra y su profundidad según el scroll
│   ├── atmosphere.ts    Color del fondo según el scroll y el tema
│   ├── motion.ts        GSAP y la instancia compartida de Lenis
│   └── sceneEvents.ts   Eventos entre la escena y las demás islas
└── scene/
    ├── world.ts         Recorrido de la cámara y bucle de animación
    ├── layers/          La superficie de la portada
    └── pozo/            Trayectoria, anillos del pozo, corte de la Tierra y núcleo
```

## Cómo funciona

### Escena 3D

La cámara entra al cráter y baja por dentro del pozo. En Habilidades sale para mostrar un corte de la Tierra con el nombre de cada capa, vuelve a entrar en la Sala de máquinas y llega al núcleo en Contacto. El recorrido está en `src/scene/world.ts`.

`LAYERS`, en `src/lib/geology.ts`, une el `id` de cada sección con su capa. Para agregar una sección a la portada, agrega también su capa ahí, en el mismo orden de la página.

### Idiomas

El español es el predeterminado y el inglés vive en `/en`. El botón ES / EN pide la misma página en el otro idioma y copia solo sus textos, sin recargar ni mover el scroll. Para eso las dos versiones deben tener el mismo HTML; si algo no coincide, se abre la otra página de forma normal.

Lo que no esté en los archivos `*.en.ts` sale igual en los dos idiomas. Si una lista tiene distinto largo en cada idioma, el build falla y muestra cuál es.

### Tema

El claro es el predeterminado. El oscuro se elige con el botón del sol y la luna, y se recuerda entre visitas. Los colores del fondo salen de `LIGHT` y `DARK`, en `src/lib/atmosphere.ts`.

## Accesibilidad y rendimiento

- Con la preferencia de movimiento reducido del sistema, la escena se simplifica y se quitan las transiciones entre páginas y de tema.
- Si el navegador no puede crear un contexto WebGL, la portada queda con el fondo de color. El motivo se guarda en `<html data-fallback>` y en la consola.
- En pantallas pequeñas la escena usa menos geometría y menos resolución.
- El contenido es HTML estático: se puede leer sin esperar a la escena 3D.

## Despliegue

Cada push a `main` publica en producción con [deploy.yml](.github/workflows/deploy.yml), y cada pull request genera una vista previa. El repositorio necesita los secretos `VERCEL_TOKEN`, `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`.

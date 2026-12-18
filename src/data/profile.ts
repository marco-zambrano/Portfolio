/**
 * Contenido del portafolio. Edita aquí textos, stack, proyectos y contacto:
 * las secciones (Astro) y las islas (React) leen todo desde este archivo.
 */

export const profile = {
  firstName: 'Marco',
  lastName: 'Zambrano',
  initials: 'MZ',
  status: 'Ecuador · remoto · tiempo completo, medio tiempo o freelance',
  intro:
    'Desarrollador frontend, DevOps y agentes de IA. Construyo productos completos: desde el píxel que ves hasta la infraestructura y los agentes que los mantienen vivos.',
  email: 'marcoadrianzambra@gmail.com',
  github: 'https://github.com/marco-zambrano',
  linkedin: 'https://www.linkedin.com/in/marco-zambrano-4a2b1523a/' as string | null,
  instagram: 'https://www.instagram.com/marcoadzm/' as string | null,
  cv: '/CV_Marco-Zambrano.pdf' as string | null,
};

/** Navegación: páginas propias y secciones de la portada. */
export const nav = {
  pages: [
    { href: '/proyectos', label: 'Proyectos' },
    { href: '/experiencia', label: 'Experiencia' },
    { href: '/habilidades', label: 'Habilidades' },
  ],
  home: [
    { id: 'agente', label: 'Agente' },
    { id: 'contacto', label: 'Contacto' },
  ],
  more: [
    { href: '/competencias', label: 'Competencias', note: 'Hackatones y podios' },
    { href: '/eventos', label: 'Eventos', note: 'Conferencias, meetups y talleres' },
  ],
};

/** Entrega: lo usa la página de habilidades. */
export const pipeline = [
  { title: 'Commit', text: 'Rama enfocada y revisión' },
  { title: 'Build', text: 'Lint, tipos y compilación' },
  { title: 'Test', text: 'Pruebas automáticas' },
  { title: 'Deploy', text: 'Imagen Docker detrás de Nginx' },
  { title: 'Observa', text: 'Logs, métricas y alertas' },
];

export const nucleo = {
  lede: 'El núcleo caliente del stack: agentes que usan herramientas, consultan datos y automatizan trabajo real. Diseño el flujo, las herramientas y los límites para que sean útiles y confiables.',
  chips: ['Claude y OpenAI APIs', 'Tool use', 'MCP', 'RAG con embeddings', 'Orquestación multiagente', 'Bots y automatización', 'Evaluación de agentes'],
};

/* ---------------------------------------------------------------- proyectos */

export type ProjectCat = 'ia' | 'fullstack' | 'frontend' | 'datos' | 'hackaton';

export const projectCats: { id: ProjectCat; label: string }[] = [
  { id: 'ia', label: 'IA y datos' },
  { id: 'fullstack', label: 'Full stack' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'hackaton', label: 'Hackatones' },
];

export type Project = {
  slug: string;
  name: string;
  /** Subtítulo corto: la idea del proyecto en una línea. */
  hook: string;
  /** Una o dos frases para la tarjeta. */
  summary: string;
  /** Dónde nació: cliente, institución, hackatón… */
  context: string;
  year?: string;
  role: string;
  cats: ProjectCat[];
  /** Los destacados salen en la portada (seis). */
  featured?: boolean;
  award?: string;
  /** Vista previa 16:10. Las actuales son de ejemplo: reemplázalas por capturas reales. */
  image?: string;
  /** Las tres primeras van en la tarjeta; todas en el detalle. */
  stats: { value: string; label: string }[];
  /** HTML confiable (contenido propio): se renderiza con set:html. */
  paragraphs: string[];
  architecture?: string[];
  /** Nombres de habilidades: se muestran con su logo. */
  stack: string[];
  links?: { repo?: string; demo?: string };
  /** Proyectos con más de un repositorio: cada uno con lo que contiene. */
  sources?: { label: string; url: string; note: string }[];
  pending?: string;
};

const GH = 'https://github.com/marco-zambrano/';

export const projects: Project[] = [
  {
    slug: 'ceish',
    name: 'CEISH Platform',
    hook: 'Ética de investigación, sin papeleo',
    summary: 'El comité de ética de la ULEAM recibe, estratifica y evalúa investigaciones en un solo flujo, y emite sus anexos oficiales solo.',
    context: 'ULEAM · institucional',
    year: '2026',
    role: 'Full stack + DevOps',
    cats: ['fullstack'],
    featured: true,
    image: '/projects/ceish.svg',
    stats: [
      { value: '4', label: 'roles con su propio flujo' },
      { value: '8', label: 'módulos de dominio' },
      { value: '6', label: 'servicios en Docker' },
      { value: '22', label: 'migraciones SQL' },
    ],
    paragraphs: [
      'Plataforma institucional para que el Comité de Ética de Investigación en Seres Humanos reciba, estratifique y evalúe investigaciones. Investigadores, evaluadores, representantes y administradores trabajan cada uno en su propio flujo, y el sistema emite los anexos oficiales en DOCX de forma automática.',
      'Monorepo con frontend React y una API NestJS como única puerta a los datos: el navegador solo habla con <code>/api</code>, la sesión viaja en una cookie firmada HttpOnly y cada petición revalida usuario, rol y asignación.',
    ],
    architecture: ['React 19 + Vite', 'Nginx', 'NestJS', 'Prisma', 'PostgreSQL 16', 'MinIO'],
    stack: ['React', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker', 'MinIO', 'Tailwind CSS'],
    links: { repo: GH + 'CEISH-PLATFORM' },
    pending: 'tu rol exacto en el equipo y una captura real.',
  },
  {
    slug: 'rqb',
    name: 'RQB Inmobiliaria',
    hook: 'Una vitrina inmobiliaria que el cliente maneja solo',
    summary: 'Terrenos, casas y departamentos con filtros, fichas en detalle y SEO; el cliente publica desde su propio panel.',
    context: 'Cliente · en producción',
    year: '2026',
    role: 'Frontend',
    cats: ['frontend'],
    featured: true,
    image: '/projects/rqb.svg',
    stats: [
      { value: '2', label: 'apps: sitio y panel' },
      { value: '3', label: 'tipos de propiedad' },
      { value: 'SEO', label: 'con datos estructurados' },
    ],
    paragraphs: [
      'Sitio público para una inmobiliaria de Ecuador: catálogo de terrenos, casas y departamentos con filtros, fichas en modal, metadatos y datos estructurados para que cada propiedad se vea bien en buscadores.',
      'Un panel de administración aparte, con Supabase Auth, permite subir fotos, editar propiedades y ver métricas sin pedir cambios al desarrollador.',
    ],
    architecture: ['Next.js 16', 'Supabase Auth', 'Supabase Postgres + Storage', 'Vercel'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Vercel'],
    links: { demo: 'https://rqb-593.com', repo: GH + 'RQB-Inmobiliaria' },
    pending: 'una captura real del sitio.',
  },
  {
    slug: 'hidrovista',
    name: 'HidroVista',
    hook: 'El río en datos, con su incertidumbre a la vista',
    summary: 'Une la generación y el caudal de seis hidroeléctricas de Ecuador con pronósticos que dicen cuánto pueden fallar.',
    context: 'Buildathon OpenAI · Codex',
    year: '2026',
    role: 'Frontend + datos',
    cats: ['ia', 'frontend', 'hackaton'],
    featured: true,
    image: '/projects/hidrovista.svg',
    stats: [
      { value: '6', label: 'centrales hidroeléctricas' },
      { value: '4', label: 'fuentes públicas' },
      { value: '1', label: 'modelo de caudal propio' },
    ],
    paragraphs: [
      'La información de generación hidroeléctrica en Ecuador está repartida en varios portales. HidroVista la junta en un tablero: energía, caudal, unidades activas y cota por central, en periodos diario, mensual, anual e histórico.',
      'El pronóstico de caudal se muestra separado de la telemetría y con su incertidumbre. Para Coca Codo Sinclair hay un modelo de corto plazo con niveles de ríos y lluvia del INAMHI. Los datos que no se publican quedan como vacíos, nunca como cero.',
    ],
    architecture: ['CELEC · CENACE · INAMHI · GEOGLOWS', 'Funciones serverless', 'React 19 + Vite', 'Supabase Auth'],
    stack: ['React', 'Vite', 'JavaScript', 'Supabase', 'Node.js', 'Vercel'],
    links: { repo: GH + 'HidroVista--buildathon-openai' },
    pending: 'tu rol en el equipo y una captura real del tablero.',
  },
  {
    slug: 'dinogame',
    name: 'Dino Game',
    hook: 'Un runner que se juega con el cuerpo',
    summary: 'Saltas y te agachas frente a la cámara y el dinosaurio hace lo mismo: detección de pose en tiempo real con MediaPipe y OpenCV.',
    context: 'Visión por computadora',
    role: 'Visión por computadora y juego',
    cats: ['ia'],
    featured: true,
    image: '/projects/dinogame.svg',
    stats: [
      { value: '3 s', label: 'de calibración por jugador' },
      { value: '4', label: 'tipos de obstáculo' },
      { value: 'SQLite', label: 'récord de cada jugador' },
    ],
    paragraphs: [
      'Un juego de correr infinito con estética cyberpunk que se controla con el cuerpo: saltas en la vida real para saltar y doblas el torso para agacharte. La cámara web hace de mando.',
      'MediaPipe detecta la pose en cada cuadro. Una calibración de tres segundos mide hombros, cadera y rodillas para tener una línea base; desde ahí el juego reconoce el salto por cuánto y qué tan rápido subes, y el agachado por cuánto se acorta el torso. Corre en Pygame y guarda el mejor puntaje de cada jugador en SQLite.',
    ],
    architecture: ['Cámara web', 'OpenCV', 'MediaPipe Pose', 'Pygame', 'SQLite'],
    stack: ['Python', 'OpenCV', 'MediaPipe', 'Pygame', 'SQLite'],
    links: { repo: GH + 'DinoGame-ComputerVision' },
    pending: 'el año y un GIF o captura real del juego.',
  },
  {
    slug: 'cinestream',
    name: 'CineStream',
    hook: 'Reservas de cine en tres lenguajes',
    summary: 'Microservicios en Python, Go y TypeScript, un bus de eventos con n8n y un servidor MCP para que agentes de IA reserven.',
    context: 'Proyecto universitario en equipo',
    year: '2026',
    role: 'Frontend y tiempo real',
    cats: ['fullstack', 'ia'],
    featured: true,
    image: '/projects/cinestream.svg',
    stats: [
      { value: '6', label: 'servicios' },
      { value: '3', label: 'lenguajes' },
      { value: '4', label: 'herramientas MCP' },
    ],
    paragraphs: [
      'Cartelera, funciones, selección de asientos, reservas y facturación, con un panel de administración que se actualiza en tiempo real por WebSocket.',
      'Hice el frontend en Next.js y el servicio de tiempo real en Go. El resto: autenticación y REST en FastAPI, consultas GraphQL en NestJS, n8n como bus de eventos y un servidor MCP con herramientas para buscar películas y crear reservas.',
    ],
    architecture: ['Next.js', 'FastAPI · NestJS GraphQL · Go WebSocket', 'n8n', 'Supabase'],
    stack: ['Next.js', 'FastAPI', 'NestJS', 'Go', 'GraphQL', 'n8n', 'MCP', 'Docker'],
    links: { repo: GH + 'cinestream-microservices' },
  },
  {
    slug: 'midas',
    name: 'Midas',
    hook: 'Un equipo de agentes que analiza el mercado',
    summary: 'Un supervisor reparte cada pregunta entre seis agentes especialistas y responde en streaming, con sus fuentes.',
    context: 'Hackatón TAWS · ESPOL',
    award: '3.er lugar',
    role: 'Full stack + agentes',
    cats: ['ia', 'fullstack', 'hackaton'],
    featured: true,
    image: '/projects/midas.svg',
    stats: [
      { value: '7', label: 'agentes: un supervisor y seis especialistas' },
      { value: 'SSE', label: 'respuestas en streaming' },
      { value: '2', label: 'repositorios: backend y frontend' },
    ],
    paragraphs: [
      'Asistente de análisis de mercado hecho en la hackatón TAWS de la ESPOL, donde quedamos en tercer lugar. Le preguntas por un activo o una noticia y un supervisor en LangGraph decide qué especialistas consultar: analista, cuantitativo, macro, sentimiento, consecuencias y asesor. Un sintetizador junta sus aportes en una sola respuesta con citas.',
      'El proyecto vive en dos repositorios que se hablan por HTTP y SSE: el backend razona y trae los datos; el frontend los muestra y conversa con el usuario.',
    ],
    sources: [
      {
        label: 'Backend',
        url: GH + 'Midas-backend--TAWS-hackathon',
        note: 'FastAPI con arquitectura hexagonal: dominio, casos de uso, adaptadores y API. Los agentes de LangGraph, el proveedor de LLM y los datos de mercado van detrás de puertos intercambiables, y el chat responde token a token por SSE.',
      },
      {
        label: 'Frontend',
        url: GH + 'Midas-frontend--TAWS-hackathon',
        note: 'Angular 21 con componentes standalone y Signals, sin NgRx. Tableros con ECharts, sesión con Supabase y vistas de chat, radar de señales, escenarios, watchlists y briefings.',
      },
    ],
    architecture: ['Angular 21 + ECharts', 'SSE', 'FastAPI', 'LangGraph: supervisor y 6 especialistas', 'Supabase'],
    stack: ['Angular', 'TypeScript', 'ECharts', 'Python', 'FastAPI', 'LangGraph', 'OpenAI API', 'Supabase'],
    pending: 'tu rol exacto en el equipo y una captura real.',
  },
  {
    slug: 'microcred',
    name: 'MicroCred',
    hook: 'Certificados que cualquiera puede verificar',
    summary: 'Emite certificados con hash y firma digital, y cualquier persona los valida con un código o un QR.',
    context: 'Hackatón Supabase × Cursor',
    award: '2.º lugar',
    year: '2026',
    role: 'Full stack',
    cats: ['fullstack', 'hackaton'],
    image: '/projects/microcred.svg',
    stats: [
      { value: '3', label: 'paneles por rol' },
      { value: '2', label: 'Edge Functions' },
      { value: 'QR', label: 'verificación pública' },
    ],
    paragraphs: [
      'Plataforma de microcredenciales académicas. Estudiantes, profesores y administradores tienen cada uno su panel, y una página pública dice si un certificado es válido, está revocado o no existe.',
      'La emisión y la verificación viven en Supabase Edge Functions; las rutas se protegen por rol y los formularios se validan con Zod.',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase', 'React Query', 'Zod'],
    links: { repo: GH + 'Microcred--Supabase-hackathon' },
  },
  {
    slug: 'financer',
    name: 'Financer',
    hook: 'Tus finanzas, también sin conexión',
    summary: 'Ledger personal instalable como PWA: cuentas, gastos, transferencias y metas de ahorro, con caché local.',
    context: 'Proyecto personal',
    role: 'Frontend + Supabase',
    cats: ['frontend', 'fullstack'],
    image: '/projects/financer.svg',
    stats: [
      { value: 'PWA', label: 'instalable y offline' },
      { value: 'RLS', label: 'datos aislados por usuario' },
      { value: '1', label: 'Edge Function para escribir' },
    ],
    paragraphs: [
      'Ledger financiero personal instalable como PWA: cuentas, ingresos, gastos, transferencias y metas de ahorro.',
      'Supabase Auth con Row Level Security, escrituras centralizadas en una Edge Function que valida la sesión y caché local para seguir viendo los datos sin conexión.',
    ],
    stack: ['React', 'Vite', 'React Query', 'Tailwind CSS', 'Supabase', 'Vercel'],
    pending: 'año, enlace a la demo y al repositorio.',
  },
  {
    slug: 'infocaudales',
    name: 'InfoCaudales',
    hook: 'Un bot que pronostica ríos y lo cuenta en X',
    summary: 'Monitorea seis hidroeléctricas, pronostica el caudal por horas y publica reportes en X tres veces al día.',
    context: 'Bot en producción',
    role: 'Bot + DevOps',
    cats: ['ia'],
    image: '/projects/infocaudales.svg',
    stats: [
      { value: '6', label: 'centrales vigiladas' },
      { value: '3×', label: 'reportes al día' },
      { value: '1', label: 'informe semanal de precisión' },
    ],
    paragraphs: [
      'Cruza datos de CELEC, CENACE, INAMHI y GEOGLOWS, pronostica el caudal por horas, genera tarjetas de reporte con Puppeteer y las publica en X, con un informe semanal de qué tan bien acertó.',
      'Cada push corre las pruebas en GitHub Actions y despliega por SSH a un VPS con PM2.',
    ],
    stack: ['Node.js', 'TypeScript', 'Puppeteer', 'SQLite', 'Vitest', 'GitHub Actions', 'PM2'],
    pending: 'año, tu rol y el enlace a la cuenta de X.',
  },
  {
    slug: 'dqn',
    name: 'Refrigeración con DQN',
    hook: 'Un agente que aprende a enfriar un servidor gastando menos',
    summary: 'Aprendizaje por refuerzo que controla la temperatura de un servidor y ahorra energía frente a un sistema convencional.',
    context: 'IA aplicada a negocios',
    role: 'Machine learning',
    cats: ['ia'],
    image: '/projects/dqn.svg',
    stats: [
      { value: '5', label: 'acciones de control' },
      { value: '1 año', label: 'de operación simulada' },
      { value: '18–24 °C', label: 'rango óptimo' },
    ],
    paragraphs: [
      'Un agente Deep Q-Network aprende a calentar o enfriar un servidor según la temperatura del mes, los usuarios conectados y el tráfico. Se compara en paralelo con un sistema sin IA que solo reacciona al salir del rango.',
      'Red de Keras (3 → 64 → 32 → 5), experience replay y exploración ε-greedy; la evaluación simula un año completo minuto a minuto.',
    ],
    stack: ['Python', 'TensorFlow', 'Keras', 'NumPy'],
    links: { repo: GH + 'datacenter-cooling-dqn' },
    pending: 'año y el porcentaje de ahorro que obtuviste.',
  },
];

/* -------------------------------------------------------------- habilidades */

export type SkillGroup = { id: string; title: string; lede: string; items: string[] };

/** Portada: lo más pedido de cada área. */
export const skillsHome: SkillGroup[] = [
  { id: 'ia', title: 'IA y LLM', lede: 'Agentes con herramientas, RAG y automatización.', items: ['OpenAI API', 'Claude API', 'LangChain', 'LangGraph', 'MCP', 'Hugging Face'] },
  { id: 'backend', title: 'Backend', lede: 'APIs, datos e infraestructura para producción.', items: ['Node.js', 'NestJS', 'FastAPI', 'PostgreSQL', 'Docker', 'Supabase'] },
  { id: 'frontend', title: 'Frontend', lede: 'Interfaces rápidas, accesibles y con movimiento.', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Angular', 'Three.js'] },
  { id: 'datos', title: 'Data science', lede: 'Modelos y análisis para decidir con datos.', items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'TensorFlow', 'OpenCV'] },
];

/** Página de habilidades: todo, por área. */
export const skillsAll: SkillGroup[] = [
  { id: 'ia', title: 'IA y LLM', lede: 'Diseño agentes que usan herramientas reales, buscan en tus datos y se pueden evaluar.', items: ['OpenAI API', 'Claude API', 'LangChain', 'LangGraph', 'MCP', 'Hugging Face', 'Ollama', 'n8n', 'RAG y embeddings', 'Tool use', 'Multiagente', 'Evaluación de agentes'] },
  { id: 'backend', title: 'Backend y APIs', lede: 'Servicios tipados, contratos claros y permisos aplicados en el servidor.', items: ['Node.js', 'NestJS', 'FastAPI', 'Express', 'Go', 'Laravel', 'GraphQL', 'Swagger', 'WebSockets', 'Prisma', 'Zod'] },
  { id: 'db', title: 'Datos y almacenamiento', lede: 'Esquemas versionados, migraciones y seguridad por fila.', items: ['PostgreSQL', 'Supabase', 'SQLite', 'MinIO'] },
  { id: 'frontend', title: 'Frontend', lede: 'La capa que la gente toca: rápida, accesible y con movimiento que explica.', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Angular', 'Vue', 'Astro', 'Vite', 'Tailwind CSS', 'React Query', 'Zustand', 'Three.js', 'GSAP', 'Expo'] },
  { id: 'datos', title: 'Data science y ML', lede: 'De los datos crudos a un modelo que se puede medir.', items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'TensorFlow', 'Keras', 'OpenCV', 'MediaPipe', 'Jupyter'] },
  { id: 'devops', title: 'DevOps y nube', lede: 'Contenedores reproducibles y pipelines que prueban y despliegan solos.', items: ['Docker', 'GitHub Actions', 'Linux', 'Nginx', 'Vercel', 'PM2', 'Git', 'GitHub'] },
  { id: 'tools', title: 'Herramientas y pruebas', lede: 'Lo que uso a diario para ir rápido sin romper nada.', items: ['Claude Code', 'Cursor', 'Figma', 'Postman', 'Vitest', 'Jest', 'Puppeteer'] },
];

/* --------------------------------------------------------------- experiencia */

export type ExperienceItem = {
  period: string;
  current?: boolean;
  org: string;
  role: string;
  /** Tipo de experiencia: cliente, institucional, comunidad… */
  kind: string;
  place: string;
  summary: string;
  points: string[];
  stack: string[];
  link?: { href: string; label: string };
  pending?: string;
};

// Datos de ejemplo armados con lo que se sabe de cada proyecto: fechas y detalles por confirmar
export const experiencia = {
  lede: 'Software en producción para clientes reales, una universidad y fines de semana de hackatón.',
  items: [
    {
      period: '2025 – hoy',
      current: true,
      org: 'Club de IA · ULEAM',
      role: 'Desarrollador, grupo de desarrolladores',
      kind: 'Comunidad',
      place: 'Manta',
      summary: 'Construimos agentes y automatizaciones para proyectos del club y de la universidad, y compartimos lo aprendido en talleres.',
      points: ['Prototipos de agentes LLM con tool use y RAG para casos de la universidad.', 'Talleres internos sobre agentes, MCP y automatización.'],
      stack: ['OpenAI API', 'LangChain', 'MCP', 'Python'],
      pending: 'fechas reales y proyectos concretos del club.',
    },
    {
      period: '2026',
      org: 'CEISH · ULEAM',
      role: 'Desarrollador full stack + DevOps',
      kind: 'Institucional',
      place: 'Manta',
      summary: 'Plataforma con la que el Comité de Ética de Investigación en Seres Humanos recibe, estratifica y evalúa investigaciones.',
      points: [
        'Flujos por rol para investigadores, evaluadores, representantes y administradores.',
        'Anexos oficiales en DOCX generados automáticamente.',
        'Despliegue reproducible con Docker Compose: API, frontend, PostgreSQL y MinIO.',
      ],
      stack: ['React', 'NestJS', 'PostgreSQL', 'Docker'],
      pending: 'fechas reales y tu rol exacto en el equipo.',
    },
    {
      period: '2025 – 2026',
      org: 'RQB-593 Inmobiliaria',
      role: 'Desarrollador frontend · freelance',
      kind: 'Cliente',
      place: 'Remoto',
      summary: 'Sitio de bienes raíces para terrenos, casas y departamentos, con un panel donde el cliente gestiona todo el contenido.',
      points: ['Catálogo con filtros, fichas en detalle y SEO con datos estructurados.', 'Panel de administración con Supabase Auth, carga de fotos y métricas.'],
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
      link: { href: 'https://rqb-593.com', label: 'rqb-593.com' },
      pending: 'fechas reales.',
    },
    {
      period: '2025',
      org: 'Club Entre Panas',
      role: 'Desarrollador full stack · freelance',
      kind: 'Cliente',
      place: 'Remoto',
      summary: 'Plataforma de atención al cliente que reúne en una sola bandeja las conversaciones de Facebook, WhatsApp e Instagram.',
      points: ['Integré las APIs de Meta para responder los tres canales desde una sola interfaz.', 'Automaticé las respuestas con IA y bajó la atención manual del equipo.'],
      stack: ['Meta', 'WhatsApp', 'IA conversacional'],
      pending: 'fechas, stack exacto y cuántos mensajes o clientes atiende.',
    },
    {
      period: '2025 – 2026',
      org: 'Hackatones',
      role: 'Desarrollador en equipo',
      kind: 'Competencias',
      place: 'Ecuador · en línea',
      summary: 'Un producto que funciona al final del fin de semana, con equipos distintos cada vez.',
      points: [
        '2.º lugar en la hackatón de Supabase con Cursor: MicroCred, certificados verificables.',
        '3.er lugar en la hackatón TAWS de la ESPOL: asistente de análisis de mercado con agentes.',
        'Buildathon de OpenAI con Codex: HidroVista, tablero de hidroeléctricas con pronósticos.',
      ],
      stack: ['Supabase', 'Cursor', 'LangGraph', 'OpenAI API'],
      pending: 'fechas de cada evento.',
    },
  ] as ExperienceItem[],
};

/* ------------------------------------------------ competencias y eventos */

export type Competencia = {
  /** Resultado: "2.º", "3.º" o "Finalista", "Participante"… */
  result: string;
  podium?: boolean;
  event: string;
  org: string;
  when: string;
  place: string;
  project: string;
  summary: string;
  stack: string[];
  link?: string;
  pending?: string;
};

export type Evento = {
  name: string;
  kind: string;
  when: string;
  place: string;
  note: string;
  placeholder?: boolean;
};

export const eventos = {
  ledeCompetencias: 'Hackatones en los que competí con un equipo: qué construimos en pocas horas y cómo nos fue.',
  ledeEventos: 'Conferencias, meetups y talleres de la comunidad a los que voy a aprender.',
  competencias: [
    {
      result: '2.º',
      podium: true,
      event: 'Hackatón Supabase × Cursor',
      org: 'Supabase y Cursor',
      when: '2026',
      place: 'En línea',
      project: 'MicroCred',
      summary: 'Certificados académicos con hash y firma digital que cualquiera verifica con un código o un QR.',
      stack: ['React', 'TypeScript', 'Supabase', 'Cursor'],
      link: GH + 'Microcred--Supabase-hackathon',
      pending: 'fecha exacta y tu rol en el equipo.',
    },
    {
      result: '3.º',
      podium: true,
      event: 'Hackatón TAWS',
      org: 'ESPOL',
      when: '2026',
      place: 'Guayaquil',
      project: 'Midas',
      summary: 'Un supervisor y seis agentes especialistas que analizan el mercado y responden en un chat con streaming, sobre una arquitectura hexagonal.',
      stack: ['FastAPI', 'LangGraph', 'Python', 'Angular', 'Supabase'],
      link: GH + 'Midas-backend--TAWS-hackathon',
      pending: 'fecha exacta y tu rol en el equipo.',
    },
    {
      result: 'Builder',
      event: 'Buildathon de OpenAI',
      org: 'OpenAI · Codex',
      when: '2026',
      place: 'Ecuador',
      project: 'HidroVista',
      summary: 'Tablero de hidroeléctricas de Ecuador con pronósticos de caudal que muestran su incertidumbre.',
      stack: ['OpenAI API', 'React', 'Vite', 'Supabase'],
      link: GH + 'HidroVista--buildathon-openai',
      pending: 'fecha, ciudad y resultado.',
    },
  ] as Competencia[],
  // Pendiente: eventos reales a los que asististe
  asistidos: [
    { name: 'Nombre del evento', kind: 'Conferencia', when: 'Fecha', place: 'Ciudad', note: 'Qué viste o aprendiste, en una línea.', placeholder: true },
    { name: 'Nombre del evento', kind: 'Meetup', when: 'Fecha', place: 'Ciudad', note: 'Qué viste o aprendiste, en una línea.', placeholder: true },
    { name: 'Nombre del evento', kind: 'Taller', when: 'Fecha', place: 'Ciudad', note: 'Qué viste o aprendiste, en una línea.', placeholder: true },
  ] as Evento[],
};

/* ----------------------------------------------------------------- sobre mí */

export const sobreMi = {
  lead: 'Construyo agentes LLM, automatizo procesos y llevo machine learning y APIs a productos que la gente usa.',
  lines: [
    'Programo desde pequeño, desde que quise saber cómo funcionaban por dentro los juegos y las páginas que usaba. Hoy estoy en el <b>último semestre de Ingeniería de Software</b> en la ULEAM, en Manta.',
    'Soy parte del grupo de desarrolladores del <b>Club de IA de la ULEAM</b> e hice la plataforma con la que el <b>Comité de Ética de Investigación</b> de la universidad evalúa proyectos. Fuera de clases hago trabajo freelance: sitios en producción para clientes y bots que corren solos.',
    'Me muevo entre las tres capas de un producto: la interfaz en React o Angular, las APIs y los contenedores que la sostienen, y los agentes que usan herramientas reales. Lo que más disfruto es ver algo funcionando de punta a punta el mismo fin de semana en que nació.',
    'Voy a todos los eventos de tecnología que puedo. Ahí aprendo de gente que ya resolvió lo que yo estoy intentando, y conozco a la gente con la que después construyo en las hackatones.',
  ],
  /** Comunidades y eventos a los que va. */
  events: ['AWS', 'Google for Developers', 'DevFest', 'Cursor', 'Supabase', 'Codex'],
  location: {
    title: 'Ingeniero de IA y full stack',
    city: 'Manta, EC',
    zone: 'Ecuador (GMT−5)',
    coords: '0.97° S, 80.71° O',
    lat: -0.967,
    lon: -80.709,
  },
  education: { title: 'Ingeniería de Software', place: 'ULEAM, Manta', when: 'Último semestre' },
};

export const contacto = {
  lede: 'Busco un equipo donde construir producto de punta a punta: interfaz, infraestructura y agentes. Respondo rápido.',
};

/** Base de conocimiento del agente simulado de la terminal */
export type AgentEntry = { tool: string | null; a: string };

export const agentKB: Record<string, AgentEntry> = {
  quien: { tool: 'leer_perfil()', a: 'Soy Marco Zambrano, desarrollador en Ecuador. Trabajo en las tres capas: frontend con React y TypeScript, infraestructura con Docker y CI/CD, y agentes de IA que usan herramientas reales.' },
  stack: { tool: "consultar_stack('interfaz','infra')", a: 'Frontend: React 19, TypeScript, Next.js, Vite, Tailwind, Zustand, Three.js y GSAP. Backend e infra: NestJS, Prisma, PostgreSQL, Docker Compose, Nginx, GitHub Actions y Supabase.' },
  proyectos: { tool: 'buscar_proyectos()', a: 'Destacados: CEISH Platform, para el comité de ética de la ULEAM (React 19 + NestJS + PostgreSQL + MinIO); RQB Inmobiliaria, un sitio de bienes raíces en producción con su panel (Next.js + Supabase); y HidroVista, un tablero de hidroeléctricas con pronósticos de caudal hecho en el Buildathon de OpenAI. También están Dino Game, un runner que se juega con el cuerpo frente a la cámara (MediaPipe + OpenCV); CineStream, reservas de cine con microservicios en Python, Go y TypeScript; y Midas, un supervisor con seis agentes de LangGraph que analizan el mercado (3.er lugar en TAWS). Hay más en /proyectos: MicroCred, Financer, InfoCaudales y un agente DQN.' },
  bot: { tool: "abrir_proyecto('infocaudales')", a: 'InfoCaudales consulta CELEC, CENACE, INAMHI y GEOGLOWS, pronostica el caudal de seis centrales, genera tarjetas con Puppeteer y las publica en X por cron. Se prueba con Vitest y se despliega con GitHub Actions por SSH a un VPS con PM2.' },
  devops: { tool: 'inspeccionar_pipeline()', a: 'Cada servicio va en su contenedor. En CEISH, Docker Compose levanta PostgreSQL, MinIO, la API, el frontend servido por Nginx y un servidor de correo de pruebas. Lint, build y pruebas corren antes de cada revisión.' },
  agentes: { tool: "listar_capacidades('agentes')", a: 'Construyo agentes con tool use y MCP, búsqueda con RAG y flujos multiagente. Lo importante: herramientas bien definidas, límites claros y evaluación de resultados.' },
  experiencia: { tool: 'leer_experiencia()', a: 'Grupo de desarrolladores del Club de IA de la ULEAM, la plataforma del CEISH de la ULEAM y trabajo freelance: RQB-593 (rqb-593.com) y Club Entre Panas, una bandeja que une Facebook, WhatsApp e Instagram con respuestas con IA. En hackatones: 2.º lugar con Supabase y Cursor, 3.º en TAWS de la ESPOL. La línea de tiempo completa está en /experiencia.' },
  estudios: { tool: 'leer_estudios()', a: 'Estudio Ingeniería de Software en la ULEAM, en Manta. Estoy en el último semestre.' },
  contacto: { tool: "abrir_canal('contacto')", a: 'Escríbeme a marcoadrianzambra@gmail.com, o baja hasta el final de la página: ahí también están GitHub, LinkedIn e Instagram. Estoy disponible para trabajo remoto, tiempo completo, medio tiempo o freelance.' },
  ayuda: { tool: null, a: 'Prueba: quien, experiencia, estudios, stack, proyectos, devops, agentes, contacto o limpiar. También entiendo preguntas normales.' },
};

export const agentSuggestions = ['¿Quién eres?', 'Experiencia', '¿Qué stack usas?', 'Proyectos', '¿Cómo despliegas?', 'Agentes'];

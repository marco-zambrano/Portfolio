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
  // Pendiente: reemplazar por datos reales
  email: 'tu-correo@dominio.com',
  github: 'https://github.com/marco-zambrano',
  linkedin: 'https://www.linkedin.com/in/marco-zambrano-4a2b1523a/' as string | null,
  cv: '/CV_Marco-Zambrano.pdf' as string | null,
};

export const nav = [
  { href: '#muestras', label: 'Proyectos' },
  { href: '#experiencia', label: 'Experiencia' },
  { href: '#stack', label: 'Stack' },
  { href: '#agente', label: 'Agente' },
  { href: '#contacto', label: 'Contacto' },
];

export const interfaz = {
  lede: 'La capa que la gente toca. Interfaces rápidas, accesibles y con movimiento que explica, no que distrae: React y TypeScript como base, 3D y animación cuando suman.',
  chips: ['React 19', 'TypeScript', 'Next.js', 'Vite', 'Tailwind CSS', 'Zustand', 'Three.js / R3F', 'GSAP', 'React Native / Expo'],
  facts: [
    { title: 'Rendimiento medible', text: 'Core Web Vitals, carga diferida y bundles pequeños.' },
    { title: 'Accesible por defecto', text: 'Semántica, teclado, contraste y movimiento reducido.' },
    { title: 'Diseño a código', text: 'Sistemas visuales con tokens y componentes reutilizables.' },
  ],
};

export const infra = {
  lede: 'Lo que no se ve pero sostiene todo. Contenedores reproducibles, pipelines que prueban y despliegan solos, y servicios observables en producción.',
  chips: ['Docker', 'Docker Compose', 'GitHub Actions', 'Linux', 'Nginx', 'NestJS', 'PostgreSQL', 'Prisma', 'Supabase', 'MinIO / S3'],
  pipeline: [
    { title: 'Commit', text: 'Rama enfocada y revisión' },
    { title: 'Build', text: 'Lint, tipos y compilación' },
    { title: 'Test', text: 'Pruebas automáticas' },
    { title: 'Deploy', text: 'Imagen Docker detrás de Nginx' },
    { title: 'Observa', text: 'Logs, métricas y alertas' },
  ],
};

export const nucleo = {
  lede: 'El núcleo caliente del stack: agentes que usan herramientas, consultan datos y automatizan trabajo real. Diseño el flujo, las herramientas y los límites para que sean útiles y confiables.',
  chips: ['Claude y OpenAI APIs', 'Tool use', 'MCP', 'RAG con embeddings', 'Orquestación multiagente', 'Bots y automatización', 'Evaluación de agentes'],
};

export const featuredProject = {
  label: 'Muestra 001 · proyecto destacado',
  name: 'CEISH Platform',
  kind: 'full stack + DevOps',
  summary: 'Plataforma para que el comité de ética reciba, estratifique y evalúe investigaciones.',
  // Vista previa de ejemplo: reemplazar por una captura real en /public/projects
  image: '/projects/ceish.svg',
  // HTML confiable (contenido propio): se renderiza con set:html
  paragraphs: [
    'Plataforma institucional para que el Comité de Ética de Investigación en Seres Humanos reciba, estratifique y evalúe investigaciones. Investigadores, evaluadores y administradores trabajan cada uno en su propio flujo, y el sistema emite los anexos oficiales en DOCX de forma automática.',
    'Monorepo con frontend React y una API NestJS como única puerta a los datos: el navegador solo habla con <code>/api</code>, la sesión viaja en una cookie firmada HttpOnly y cada petición revalida usuario, rol y asignación.',
  ],
  architecture: { flow: ['React 19 + Vite', 'Nginx', 'NestJS', 'Prisma', 'PostgreSQL 16'], storage: 'MinIO' },
  stack: ['TypeScript', 'Tailwind CSS 4', 'Zustand', 'React Router', 'Docker Compose', 'Swagger', 'Jest'],
  stats: [
    { value: '3', label: 'roles con flujos propios' },
    { value: '8', label: 'módulos de dominio en NestJS' },
    { value: '22', label: 'migraciones SQL incrementales' },
    { value: '6', label: 'servicios en Docker Compose' },
  ],
  pending: 'enlace al repositorio o demo, capturas y tu rol exacto en el equipo.',
};

/** Proyectos secundarios. Con placeholder: true se muestran como espacio libre. */
export type MoreProject = {
  label: string;
  name: string;
  kind?: string;
  summary: string;
  /** Vista previa (16:10). Las actuales son de ejemplo: reemplázalas por capturas reales. */
  image?: string;
  stack?: string[];
  pending?: string;
  placeholder?: boolean;
};

export const moreProjects: MoreProject[] = [
  {
    label: 'Muestra 002',
    kind: 'frontend + Supabase',
    name: 'Financer',
    image: '/projects/financer.svg',
    summary:
      'Ledger financiero personal instalable como PWA: cuentas, ingresos, gastos, transferencias y metas de ahorro. Supabase Auth con Row Level Security, escrituras centralizadas en una Edge Function que valida la sesión y caché local para seguir viendo los datos sin conexión.',
    stack: ['React 19', 'Vite', 'React Query', 'Zustand', 'Tailwind CSS 4', 'Supabase', 'Recharts', 'Vercel'],
    pending: 'enlace a la demo y al repositorio.',
  },
  {
    label: 'Muestra 003',
    kind: 'bot + DevOps',
    name: 'InfoCaudales',
    image: '/projects/infocaudales.svg',
    summary:
      'Bot que monitorea los caudales de seis centrales hidroeléctricas de Ecuador. Cruza datos de CELEC, CENACE, INAMHI y GEOGLOWS, pronostica el caudal por horas, genera tarjetas de reporte con Puppeteer y las publica en X tres veces al día, con un informe semanal de la precisión de sus pronósticos. Cada push corre las pruebas en GitHub Actions y despliega por SSH a un VPS con PM2.',
    stack: ['Node.js', 'TypeScript', 'Puppeteer', 'SQLite', 'Vitest', 'GitHub Actions', 'PM2', 'API de X'],
    pending: 'tu rol en el proyecto y el enlace a la cuenta de X.',
  },
];

/** Experiencia: trabajo con clientes reales y hackatones. */
export type ExperienceItem = {
  when: string;
  role: string;
  org: string;
  summary: string;
  points?: string[];
  stack?: string[];
  link?: { href: string; label: string };
  pending?: string;
  placeholder?: boolean;
};

export const experiencia = {
  lede: 'Software en producción para clientes reales: lo que pidieron, lo que construí y lo que cambió para ellos.',
  items: [
    {
      when: 'Freelance',
      role: 'Desarrollador full stack',
      org: 'Club Entre Panas',
      summary: 'Plataforma de atención al cliente que reúne en una sola bandeja las conversaciones de Facebook, WhatsApp e Instagram.',
      points: [
        'Integré las APIs de Meta para recibir y responder los tres canales desde una sola interfaz.',
        'Automaticé las respuestas con IA, lo que redujo la atención manual del equipo.',
      ],
      stack: ['APIs de Meta', 'WhatsApp', 'IA conversacional'],
      pending: 'fechas, stack exacto y, si lo tienes, cuántos mensajes o clientes atiende.',
    },
    {
      when: 'Freelance',
      role: 'Desarrollador full stack',
      org: 'RQB-593',
      summary: 'Sitio de bienes raíces para mostrar y vender terrenos, casas y apartamentos.',
      points: ['Construí el sitio público y un panel de administración con el que el cliente gestiona todo el contenido sin depender de mí.'],
      link: { href: 'https://rqb-593.com', label: 'rqb-593.com' },
      pending: 'fechas y stack del proyecto.',
    },
    {
      when: 'Hackatones',
      role: 'Participaciones',
      org: 'Próximamente',
      summary: 'Espacio para las hackatones: evento, qué construimos en el equipo, mi rol y el resultado.',
      placeholder: true,
    },
  ] as ExperienceItem[],
};

/** Sobre mí y estudios. */
export const sobreMi = {
  paragraphs: [
    'Soy Marco, ingeniero de software de Manta, Ecuador. Empecé a programar construyendo cosas que otras personas necesitaban usar, y sigo trabajando así: entender el problema, entregar algo que funcione en producción y mejorarlo con lo que enseña el uso real.',
    'Me muevo cómodo entre capas: diseño la interfaz, levanto la API y la base de datos, empaqueto todo en contenedores y conecto agentes de IA donde ahorran trabajo de verdad. Uso Claude, Codex y Cursor a diario para ir más rápido, pero reviso y entiendo cada línea que se entrega.',
  ],
  facts: [
    { k: 'Base', v: 'Manta, Ecuador (UTC−5)' },
    { k: 'Modalidad', v: 'Remoto, tiempo completo, medio tiempo o freelance' },
    { k: 'Idiomas', v: 'Español nativo · inglés avanzado' },
  ],
  education: [
    { when: 'Graduación: ago. 2027', title: 'Ingeniería de Software', place: 'Universidad Laica Eloy Alfaro de Manabí (ULEAM), Manta', note: 'Último semestre' },
  ],
};

export const contacto = {
  lede: 'Busco un equipo donde construir producto de punta a punta: interfaz, infraestructura y agentes. Respondo rápido.',
  pending: 'Pendiente: correo público.',
};

/** Base de conocimiento del agente simulado de la terminal */
export type AgentEntry = { tool: string | null; a: string };

export const agentKB: Record<string, AgentEntry> = {
  quien: { tool: 'leer_perfil()', a: 'Soy Marco Zambrano, desarrollador en Ecuador. Trabajo en las tres capas: frontend con React y TypeScript, infraestructura con Docker y CI/CD, y agentes de IA que usan herramientas reales.' },
  stack: { tool: "consultar_stack('interfaz','infra')", a: 'Frontend: React 19, TypeScript, Next.js, Vite, Tailwind, Zustand, Three.js y GSAP. Backend e infra: NestJS, Prisma, PostgreSQL, Docker Compose, Nginx, GitHub Actions y Supabase.' },
  proyectos: { tool: 'buscar_proyectos()', a: 'Destacado: CEISH Platform, plataforma para el comité de ética que recibe, estratifica y evalúa investigaciones (React 19 + NestJS + PostgreSQL + MinIO). También: Financer, un ledger financiero PWA con Supabase, e InfoCaudales, un bot que pronostica caudales de hidroeléctricas de Ecuador y publica reportes en X.' },
  bot: { tool: "abrir_proyecto('infocaudales')", a: 'InfoCaudales consulta CELEC, CENACE, INAMHI y GEOGLOWS, pronostica el caudal de seis centrales, genera tarjetas con Puppeteer y las publica en X por cron. Se prueba con Vitest y se despliega con GitHub Actions por SSH a un VPS con PM2.' },
  devops: { tool: 'inspeccionar_pipeline()', a: 'Cada servicio va en su contenedor. En CEISH, Docker Compose levanta PostgreSQL, MinIO, la API, el frontend servido por Nginx y un servidor de correo de pruebas. Lint, build y pruebas corren antes de cada revisión.' },
  agentes: { tool: "listar_capacidades('agentes')", a: 'Construyo agentes con tool use y MCP, búsqueda con RAG y flujos multiagente. Lo importante: herramientas bien definidas, límites claros y evaluación de resultados.' },
  experiencia: { tool: 'leer_experiencia()', a: 'Trabajo freelance para clientes reales: para Club Entre Panas hice una plataforma que une los chats de Facebook, WhatsApp e Instagram con respuestas automáticas con IA, y para RQB-593 un sitio de bienes raíces con panel de administración (rqb-593.com).' },
  estudios: { tool: 'leer_estudios()', a: 'Estudio Ingeniería de Software en la ULEAM, en Manta. Estoy en el último semestre y me gradúo en agosto de 2027.' },
  contacto: { tool: "abrir_canal('contacto')", a: 'Baja hasta el final de la página: ahí están GitHub y LinkedIn. Estoy disponible para trabajo remoto, tiempo completo, medio tiempo o freelance.' },
  ayuda: { tool: null, a: 'Prueba: quien, experiencia, estudios, stack, proyectos, devops, agentes, contacto o limpiar. También entiendo preguntas normales.' },
};

export const agentSuggestions = ['¿Quién eres?', 'Experiencia', '¿Qué stack usas?', 'Proyectos', '¿Cómo despliegas?', 'Agentes'];

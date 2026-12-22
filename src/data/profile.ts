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
    'Desarrollador FullStack, DevOps y agentes de IA. Construyo productos completos: desde el píxel que ves hasta la infraestructura y los agentes que los mantienen vivos.',
  email: 'marcoadrianzambra@gmail.com',
  github: 'https://github.com/marco-zambrano',
  linkedin: 'https://www.linkedin.com/in/marco-zambrano-4a2b1523a/' as string | null,
  instagram: 'https://www.instagram.com/marcoadzm/' as string | null,
  /** WhatsApp de Ecuador (0984973460) en formato internacional, sin el 0 inicial. */
  whatsapp: 'https://wa.me/593984973460' as string | null,
  cv: '/CV_Marco-Zambrano.pdf' as string | null,
};

/** Navegación: páginas propias. */
export const nav = {
  pages: [
    { href: '/proyectos', label: 'Proyectos' },
    { href: '/experiencia', label: 'Experiencia' },
    { href: '/competencias', label: 'Competencias' },
    { href: '/eventos', label: 'Eventos' },
  ],
};

export const nucleo = {
  /** Comandos que sugiere la guía junto a la terminal. */
  tryCmds: [
    ['help', 'todos los comandos'],
    ['cd proyectos', 'entra a una carpeta'],
    ['cat sobre-mi.txt', 'lee un archivo'],
    ['gato', 'tres en raya contra la máquina'],
  ],
  why: {
    title: 'Cada carpeta sale de este portafolio',
    lines: [
      'Proyectos, experiencia y habilidades son archivos que se generan de los mismos datos de la página: si algo cambia aquí, cambia allá.',
      'Los comandos solo leen y abren enlaces. Y hay un archivo oculto para quien sepa buscarlo.',
    ],
  },
};

/* ---------------------------------------------------------------- proyectos */

export type ProjectCat = 'ia' | 'fullstack' | 'datos' | 'hackaton';

export const projectCats: { id: ProjectCat; label: string }[] = [
  { id: 'ia', label: 'IA y datos' },
  { id: 'fullstack', label: 'Full stack' },
  { id: 'hackaton', label: 'Hackatones' },
];

/** Una pieza del diagrama: logo opcional (nombre de habilidad) y una nota corta. */
export type DiagramNode = { name: string; logo?: string; note?: string };
/** Una capa del diagrama; via es lo que viaja hacia la capa de abajo (both: en los dos sentidos). */
export type DiagramLane = { label: string; nodes: DiagramNode[]; via?: string; both?: boolean };
/** frame agrupa las capas from..to (índices) en un marco punteado, como un Docker Compose o una red. */
export type Diagram = { lanes: DiagramLane[]; frame?: { from: number; to: number; label: string } };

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
  cats: ProjectCat[];
  /** Los destacados salen en la portada (seis). */
  featured?: boolean;
  award?: string;
  /**
   * Tiene video promocional 16:10 en public/videos/: <slug>.mp4 (completo, con
   * música), <slug>-preview.mp4 (ligero y mudo, para la tarjeta) y <slug>.webp
   * (la portada). Hay tres imágenes sueltas más en <slug>-1.webp a <slug>-3.webp.
   */
  video?: boolean;
  /** Qué es y qué resuelve. HTML confiable (contenido propio): se renderiza con set:html. */
  paragraphs: string[];
  /** Cómo está construido: decisiones de arquitectura y técnicas, también en HTML. */
  build: string[];
  /** Cómo está construido, en capas: se dibuja en el detalle. */
  diagram: Diagram;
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
    video: true,
    name: 'CEISH Platform',
    hook: 'Ética de investigación, sin papeleo',
    summary: 'El comité de ética de la ULEAM recibe, estratifica y evalúa investigaciones en un solo flujo, y emite sus anexos oficiales solo.',
    context: 'ULEAM · institucional',
    year: '2026',
    cats: ['fullstack'],
    featured: true,
    paragraphs: [
      'Antes de que una investigación con personas arranque, el Comité de Ética de Investigación en Seres Humanos tiene que recibirla, decidir su nivel de riesgo, asignarle evaluadores y emitir anexos oficiales en cada etapa. CEISH Platform digitaliza ese recorrido completo, del registro del investigador al dictamen final.',
      'Investigadores, miembros evaluadores, representantes y administradores trabajan cada uno en su propio flujo: el investigador envía documentos y responde correcciones, el evaluador estratifica, revisa con un checklist y emite anexos, y el administrador aprueba registros y reparte asignaciones.',
    ],
    build: [
      'Es un monorepo con dos paquetes. El frontend en React 19 y Vite no toca datos: llama a servicios que solo hablan con <code>/api</code>, y en producción Nginx sirve el build y reenvía esas rutas. NestJS es la única puerta a PostgreSQL y a MinIO, donde viven los archivos; la base guarda solo sus metadatos.',
      'El dominio está partido en ocho módulos con límites claros: autenticación, usuarios, entregas, estratificación (con conflicto de interés y Anexo 27), calificación (checklist del Anexo 12 y ciclos de corrección), revisión académica por etapas, emisión de anexos en DOCX y administración. Swagger documenta cada contrato.',
      'La seguridad se resuelve en el servidor: contraseñas con scrypt, sesión en una cookie firmada HttpOnly y SameSite, y en cada petición se vuelve a consultar el usuario, su rol y su relación con la investigación antes de devolver un solo dato. El esquema crece con migraciones SQL numeradas que nunca se editan, y todo el stack se levanta con Docker Compose.',
    ],
    diagram: {
      lanes: [
        { label: 'Cliente', via: 'HTTPS · /api · cookie firmada', nodes: [
          { name: 'React 19 + Vite', logo: 'React', note: 'un flujo por rol: investigador, evaluador, representante, admin' },
        ] },
        { label: 'Borde', via: 'proxy /api', nodes: [
          { name: 'Nginx', logo: 'Nginx', note: 'sirve el build y reenvía la API' },
        ] },
        { label: 'API', via: 'Prisma · SDK de MinIO', nodes: [
          { name: 'NestJS', logo: 'NestJS', note: '8 módulos de dominio, guards por rol y asignación' },
          { name: 'Swagger', logo: 'Swagger', note: 'contratos de /api documentados' },
        ] },
        { label: 'Datos', nodes: [
          { name: 'PostgreSQL 16', logo: 'PostgreSQL', note: 'metadatos, migraciones SQL numeradas' },
          { name: 'MinIO', logo: 'MinIO', note: 'documentos y anexos en DOCX' },
        ] },
      ],
      frame: { from: 1, to: 3, label: 'Docker Compose' },
    },
    stack: ['React', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker', 'MinIO', 'Nginx', 'Tailwind CSS', 'Swagger'],
    links: { repo: GH + 'CEISH-PLATFORM' },
  },
  {
    slug: 'midas',
    video: true,
    name: 'Midas',
    hook: 'Un equipo de agentes que analiza el mercado',
    summary: 'Un supervisor reparte cada pregunta entre seis agentes especialistas y responde en streaming, con sus fuentes.',
    context: 'Hackatón TAWS · ESPOL',
    award: '3.er lugar',
    year: '2026',
    cats: ['ia', 'fullstack', 'hackaton'],
    featured: true,
    paragraphs: [
      'Asistente de análisis de mercado hecho en la hackatón TAWS de la ESPOL, donde quedó en tercer lugar. Le preguntas por un activo, una noticia o un escenario y no responde un solo modelo: responde un equipo, y cada afirmación llega con la fuente que la respalda.',
      'Además del chat tiene un radar de señales, simulación de escenarios, watchlists, notas y briefings que se exportan en PDF, y se puede usar por voz o desde un bot de Telegram.',
    ],
    build: [
      'El corazón es un grafo de LangGraph. Un supervisor lee la pregunta y elige qué especialistas consultar: analista, cuantitativo, macro, sentimiento, consecuencias y asesor. Cada uno trabaja con sus propias herramientas (precios, fundamentales, noticias, estudios de eventos, simulación de escenarios, gráficos) y un sintetizador junta sus aportes en una respuesta con citas, que viaja token a token por SSE.',
      'El backend en FastAPI sigue arquitectura hexagonal: las dependencias apuntan hacia el dominio, y el proveedor de LLM, los datos de mercado, la memoria de las conversaciones en Postgres y Redis o el bot de Telegram son adaptadores detrás de puertos intercambiables. Cada push pasa por Ruff y Pyright, y el despliegue construye una imagen Docker, la sube a ECR y la publica en AWS App Runner.',
      'El frontend en Angular 21 usa componentes standalone y Signals, sin NgRx, organizado por funcionalidad: chat, radar, escenarios, watchlists, briefings y audio. Los tableros se dibujan con ECharts y la sesión va con Supabase.',
    ],
    sources: [
      {
        label: 'Backend',
        url: GH + 'Midas-backend--TAWS-hackathon',
        note: 'FastAPI con arquitectura hexagonal, el grafo de agentes en LangGraph, sus herramientas de mercado, el bot de Telegram y el despliegue a AWS App Runner.',
      },
      {
        label: 'Frontend',
        url: GH + 'Midas-frontend--TAWS-hackathon',
        note: 'Angular 21 con standalone y Signals: chat en streaming, radar de señales, escenarios, watchlists y briefings con ECharts.',
      },
    ],
    diagram: {
      lanes: [
        { label: 'Clientes', via: 'SSE · WebSocket · REST', nodes: [
          { name: 'Angular 21', logo: 'Angular', note: 'chat, radar, escenarios, watchlists' },
          { name: 'Bot de Telegram', note: 'mismas preguntas desde el celular' },
          { name: 'Voz', note: 'transcripción y respuesta hablada' },
        ] },
        { label: 'API', via: 'casos de uso → puertos', nodes: [
          { name: 'FastAPI', logo: 'FastAPI', note: 'arquitectura hexagonal, respuestas token a token' },
        ] },
        { label: 'Agentes', via: 'adaptadores', nodes: [
          { name: 'Supervisor', logo: 'LangGraph', note: 'lee la pregunta y elige especialistas' },
          { name: '6 especialistas', logo: 'LangGraph', note: 'analista, quant, macro, sentimiento, consecuencias, asesor' },
          { name: 'Sintetizador', logo: 'LangGraph', note: 'une los aportes en una respuesta con citas' },
        ] },
        { label: 'Servicios', nodes: [
          { name: 'OpenAI', logo: 'OpenAI API', note: 'modelos de lenguaje' },
          { name: 'Mercado y noticias', note: 'precios, fundamentales, macro, RSS' },
          { name: 'Postgres · Redis', logo: 'PostgreSQL', note: 'memoria de las conversaciones' },
          { name: 'Supabase', logo: 'Supabase', note: 'sesión de usuario' },
        ] },
      ],
      frame: { from: 1, to: 2, label: 'Imagen Docker · AWS App Runner' },
    },
    stack: ['Angular', 'TypeScript', 'ECharts', 'Python', 'FastAPI', 'LangGraph', 'OpenAI API', 'Supabase', 'Docker', 'GitHub Actions'],
  },
  {
    slug: 'dinogame',
    video: true,
    name: 'Dino Game',
    hook: 'Un runner que se juega con el cuerpo',
    summary: 'Saltas y te agachas frente a la cámara y el dinosaurio hace lo mismo: detección de pose en tiempo real con MediaPipe y OpenCV.',
    context: 'Visión por computadora',
    cats: ['ia'],
    featured: true,
    paragraphs: [
      'Un juego de correr infinito con estética cyberpunk que no usa teclado: saltas en la vida real para saltar y doblas el torso para agacharte. La cámara web hace de mando.',
      'Hay cactus y computadoras que se saltan, drones bajos que también, y drones altos que obligan a agacharse. La velocidad sube con el tiempo, la meta está en 750 puntos y el mejor puntaje de cada jugador queda guardado.',
    ],
    build: [
      'OpenCV captura la cámara y MediaPipe Pose ubica hombros, cadera y rodillas en cada cuadro. El juego no trabaja con posiciones absolutas: arranca con una calibración de tres segundos en la que mide al jugador quieto, y desde esa línea base compara cada movimiento, así funciona igual para alguien alto o bajo, cerca o lejos de la cámara.',
      'El salto se reconoce por cuánto sube el cuerpo y a qué velocidad, con un tiempo de espera para que caminar no cuente como salto; el agachado, por cuánto se acorta el torso y bajan los hombros. Todos esos umbrales, la física y la velocidad viven en un solo archivo de configuración para ajustarlos sin tocar la detección.',
      'Pygame lleva el bucle principal como una máquina de estados (intro, calibración y juego), los obstáculos y las colisiones, y SQLite guarda el récord de cada jugador. Si faltan los sprites, el dinosaurio se dibuja con código.',
    ],
    diagram: {
      lanes: [
        { label: 'Entrada', via: 'un cuadro por frame', nodes: [
          { name: 'Cámara web', logo: 'OpenCV', note: 'captura con OpenCV' },
        ] },
        { label: 'Visión', via: 'salto · agachado', nodes: [
          { name: 'MediaPipe Pose', logo: 'MediaPipe', note: 'hombros, cadera y rodillas' },
          { name: 'Calibración', note: 'línea base de 3 s por jugador' },
          { name: 'Umbrales', note: 'altura, velocidad y torso, en config.py' },
        ] },
        { label: 'Juego', via: 'puntaje final', nodes: [
          { name: 'Máquina de estados', logo: 'Python', note: 'intro → calibración → juego' },
          { name: 'Obstáculos y colisiones', logo: 'Python', note: '4 tipos, velocidad creciente, meta en 750' },
        ] },
        { label: 'Datos', nodes: [
          { name: 'SQLite', logo: 'SQLite', note: 'récord de cada jugador' },
        ] },
      ],
      frame: { from: 1, to: 2, label: 'Pygame · bucle en tiempo real' },
    },
    stack: ['Python', 'OpenCV', 'MediaPipe', 'Pygame', 'SQLite'],
    links: { repo: GH + 'DinoGame-ComputerVision' },
  },
  {
    slug: 'dqn',
    video: true,
    name: 'Refrigeración con DQN',
    hook: 'Un agente que aprende a refrigerar un servidor simulado',
    summary: 'Aprendizaje por refuerzo que decide, minuto a minuto, cuándo enfriar o calentar un servidor simulado, y se compara con un sistema convencional.',
    context: 'IA aplicada a negocios',
    cats: ['ia'],
    featured: true,
    paragraphs: [
      'Enfriar un servidor cuesta energía, y un sistema tradicional solo reacciona cuando la temperatura ya salió del rango óptimo de 18 a 24 °C. Este proyecto entrena un agente que decide en cada minuto si calentar, enfriar o no hacer nada, y con qué intensidad, con el objetivo de gastar menos.',
      'Al final se simula un año completo de operación con los dos sistemas en paralelo y se compara cuánta energía consumió cada uno.',
    ],
    build: [
      'Todo está hecho desde cero. El entorno simula la temperatura del servidor a partir de la temperatura del mes, los usuarios conectados (10 a 100) y el tráfico de datos (20 a 300), que cambian al azar. La recompensa es la energía que gasta el sistema sin IA menos la que gasta el agente, y si la temperatura sale de los límites (de −20 a 80 °C) el episodio de entrenamiento termina.',
      'El agente es una Deep Q-Network en Keras: recibe tres variables, pasa por capas de 64 y 32 neuronas y elige entre cinco acciones, de enfriar fuerte a calentar fuerte en pasos de 1,5 °C. Aprende con experience replay y un factor de descuento de 0,9, y explora con una política ε-greedy partiendo de un mes al azar en cada época.',
      'La evaluación recorre 12 meses de 30 días, minuto a minuto, con el modelo entrenado, y suma la energía de cada sistema. También muestra el límite del diseño: la recompensa mide solo energía y no castiga los minutos fuera del rango óptimo, así que el agente aprende a intervenir muy poco. Gastar menos, así, todavía no significa enfriar mejor.',
    ],
    diagram: {
      lanes: [
        { label: 'Entorno', via: 'estado ↓ · recompensa ↑', both: true, nodes: [
          { name: 'Servidor simulado', logo: 'NumPy', note: 'temperatura del mes, usuarios, tráfico' },
          { name: 'Sistema sin IA', note: 'referencia: solo actúa fuera de 18–24 °C' },
        ] },
        { label: 'Agente', via: 'transiciones', both: true, nodes: [
          { name: 'Red Q', logo: 'Keras', note: '3 → 64 → 32 → 5 acciones' },
          { name: 'Política ε-greedy', note: 'explora con ε = 0,3' },
        ] },
        { label: 'Memoria', via: 'modelo entrenado', nodes: [
          { name: 'Experience replay', logo: 'NumPy', note: 'lotes al azar, γ = 0,9' },
        ] },
        { label: 'Evaluación', nodes: [
          { name: 'Un año simulado', logo: 'TensorFlow', note: '518.400 minutos, energía con y sin IA' },
        ] },
      ],
    },
    stack: ['Python', 'TensorFlow', 'Keras', 'NumPy'],
    links: { repo: GH + 'datacenter-cooling-dqn' },
  },
  {
    slug: 'hidrovista',
    video: true,
    name: 'HidroVista',
    hook: 'El río en datos, con su incertidumbre a la vista',
    summary: 'Une la generación y el caudal de seis hidroeléctricas de Ecuador con pronósticos que dicen cuánto pueden fallar.',
    context: 'Buildathon OpenAI · Codex',
    year: '2026',
    cats: ['ia', 'hackaton'],
    featured: true,
    paragraphs: [
      'Saber qué central está generando, con cuánto caudal y qué se espera para mañana obliga hoy a saltar entre varios portales públicos que no se hablan. HidroVista los junta en un tablero: energía, caudal, unidades activas y cota de Mazar, Paute-Molino, Sopladora, Minas San Francisco, Agoyán y Coca Codo Sinclair, por día, mes, año o todo el histórico.',
      'Suma la demanda nacional por distribuidora y por provincia, un laboratorio de escenarios y un asistente que ayuda a leer los datos. Los pronósticos siempre aparecen separados de lo medido y con su incertidumbre.',
    ],
    build: [
      'Hay un cliente por fuente: CELEC para la generación por central, CENACE para demanda y producción, GEOGLOWS para el pronóstico de caudal por tramo de río e INAMHI para niveles y lluvia. Cada dato conserva su origen, su unidad y su periodo, y lo que una fuente no publica queda vacío, nunca como cero, para que un hueco no parezca una central apagada.',
      'Las consultas que el navegador no puede hacer directo pasan por funciones serverless en Vercel, entre ellas el asistente, que usa la API de OpenAI. Para Coca Codo Sinclair hay un modelo de caudal de corto plazo construido con un pipeline en Python: descarga del histórico, búsqueda de los desfases con mejor correlación entre ríos y lluvia, combinación de variables y backtesting contra datos reales.',
      'La interfaz es React 19 con Vite, el acceso va con Supabase Auth y los clientes de datos tienen pruebas unitarias.',
    ],
    diagram: {
      lanes: [
        { label: 'Fuentes', via: 'HTTP', nodes: [
          { name: 'CELEC', note: 'generación y caudal por central' },
          { name: 'CENACE', note: 'demanda y producción nacional' },
          { name: 'GEOGLOWS', note: 'pronóstico por tramo de río' },
          { name: 'INAMHI', note: 'niveles de ríos y lluvia' },
        ] },
        { label: 'Servidor', via: 'series con unidad y origen · null, nunca 0', nodes: [
          { name: 'Funciones serverless', logo: 'Vercel', note: 'consultas que el navegador no puede hacer' },
          { name: 'Asistente', logo: 'OpenAI API', note: 'ayuda a leer los datos' },
          { name: 'Modelo de caudal', logo: 'Python', note: 'Coca Codo Sinclair: desfases y backtesting' },
        ] },
        { label: 'Cliente', nodes: [
          { name: 'React 19 + Vite', logo: 'React', note: 'tablero, demanda, escenarios' },
          { name: 'Supabase Auth', logo: 'Supabase', note: 'registro y acceso' },
        ] },
      ],
    },
    stack: ['React', 'Vite', 'JavaScript', 'Python', 'pandas', 'scikit-learn', 'OpenAI API', 'Supabase', 'Vercel'],
    links: { repo: GH + 'HidroVista--buildathon-openai' },
  },
  {
    slug: 'cinestream',
    video: true,
    name: 'CineStream',
    hook: 'Una plataforma de cine hecha de microservicios',
    summary: 'Arquitectura de microservicios en Python, Go y TypeScript, un bus de eventos con n8n y un servidor MCP para que agentes de IA reserven.',
    context: 'Arquitectura de microservicios',
    year: '2026',
    cats: ['fullstack', 'ia'],
    featured: true,
    paragraphs: [
      'Una plataforma de cine completa construida como un sistema de microservicios: cartelera, funciones, selección de asientos, reservas, facturación e incidencias, con un panel de administración que muestra en vivo las películas activas, las reservas, los clientes y las salas disponibles.',
      'También la pueden usar agentes de IA: un servidor MCP les da herramientas para buscar películas, validar disponibilidad, crear reservas y generar reportes.',
    ],
    build: [
      'Es una arquitectura de microservicios: cada responsabilidad es un servicio independiente, con su propio despliegue y en el lenguaje que mejor le queda, y los servicios se coordinan por eventos en lugar de depender unos de otros. La autenticación es un servicio en FastAPI con tokens JWT de acceso y de refresco, límite de intentos en el login y lista negra de tokens revocados. Otro servicio en FastAPI expone el CRUD de películas, salas, funciones, asientos, reservas y facturas con SQLAlchemy y migraciones de Alembic.',
      'Las consultas a medida van por GraphQL en NestJS con Apollo, y el panel de administración recibe sus estadísticas cada cinco segundos desde un servidor WebSocket en Go con reconexión automática. El frontend en Next.js consume los tres estilos de API.',
      'n8n hace de bus de eventos: flujos para pagos, partners, comandos que llegan por Telegram o correo hacia el servidor MCP, y tareas programadas. Los datos y la autenticación base viven en Supabase.',
    ],
    diagram: {
      lanes: [
        { label: 'Clientes', via: 'REST · GraphQL · WebSocket · MCP', nodes: [
          { name: 'Next.js', logo: 'Next.js', note: 'cartelera, asientos, panel admin' },
          { name: 'Agentes de IA', logo: 'MCP', note: 'reservan mediante herramientas' },
        ] },
        { label: 'Microservicios', via: 'eventos', both: true, nodes: [
          { name: 'Auth', logo: 'FastAPI', note: 'JWT con refresco, límite de intentos' },
          { name: 'API REST', logo: 'FastAPI', note: 'CRUD con SQLAlchemy y Alembic' },
          { name: 'GraphQL', logo: 'NestJS', note: 'consultas a medida con Apollo' },
          { name: 'Tiempo real', logo: 'Go', note: 'estadísticas cada 5 s por WebSocket' },
          { name: 'Servidor MCP', logo: 'NestJS', note: '4 herramientas para agentes' },
        ] },
        { label: 'Eventos', via: 'SQL', nodes: [
          { name: 'n8n', logo: 'n8n', note: 'pagos, partners, Telegram y correo, tareas programadas' },
        ] },
        { label: 'Datos', nodes: [
          { name: 'Supabase', logo: 'Supabase', note: 'PostgreSQL y autenticación' },
        ] },
      ],
    },
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'Python', 'NestJS', 'Go', 'GraphQL', 'WebSockets', 'n8n', 'MCP', 'Docker'],
    links: { repo: GH + 'cinestream-microservices' },
  },
  {
    slug: 'pulso',
    video: true,
    name: 'Pulso',
    hook: 'Lo que pasa en tu ciudad, reportado por la gente',
    summary: 'Reportas un incidente con una foto, la IA arma el reporte, el mapa lo comparte en vivo y un agente de voz te cuenta qué pasa cerca.',
    context: 'Buildathon OpenAI',
    year: '2026',
    cats: ['ia', 'fullstack', 'hackaton'],
    paragraphs: [
      'Plataforma ciudadana para Ecuador. Un cierre de vía, un accidente, una inundación o un incendio se reportan con una foto: la IA propone categoría, gravedad, título y descripción, la persona revisa y publica, y el incidente aparece en el mapa de todos al instante.',
      'Cerca, un agente de voz, responde qué está pasando alrededor con datos reales. Las cuentas se ligan a una cédula validada para que cada reporte tenga respaldo, y por WhatsApp la misma asistente atiende por chat y avisa a los contactos de emergencia cercanos.',
    ],
    build: [
      'Es una PWA mobile-first en Next.js que se abre desde el celular, sin instalar nada: usa cámara, micrófono y geolocalización desde el navegador. El mapa va con MapLibre y agrupa los marcadores con supercluster, y Supabase Realtime empuja cada incidente nuevo a todos los clientes.',
      'No hay un servidor aparte: Supabase es el backend completo, con Auth, Postgres con PostGIS para las consultas por cercanía, Storage para las fotos y cinco Edge Functions (verificar identidad, analizar el reporte, crear la sesión de voz, herramientas del agente y despacho por proximidad). La lógica de negocio está en un núcleo de TypeScript sin dependencias que comparten el frontend y las funciones, con adaptadores para OpenAI, Supabase y WhatsApp.',
      'La foto se analiza con la Responses API de OpenAI y salidas estructuradas; la voz usa la Realtime API por WebRTC, y el agente llama herramientas que leen incidentes reales en PostGIS. La IA nunca decide quién puede leer o escribir: eso lo aplican las políticas de seguridad por fila de la base.',
      'WhatsApp lo atiende Hermes, un agente autónomo de Nous Research que corre como servicio en una máquina virtual de Azure. Cuando alguien escribe, Hermes usa un servidor MCP propio que firma un JWT de corta vida para esa persona y consulta los incidentes reales; cuando se publica un incidente o alguien pide ayuda, una Edge Function llama al webhook de Hermes con firma HMAC-SHA256 y la alerta sale por WhatsApp.',
    ],
    diagram: {
      lanes: [
        { label: 'Cliente', via: 'HTTPS · WebRTC · Realtime', both: true, nodes: [
          { name: 'PWA en Next.js', logo: 'Next.js', note: 'cámara, micrófono y GPS desde el navegador' },
          { name: 'Mapa en vivo', note: 'MapLibre con marcadores agrupados' },
        ] },
        { label: 'Backend', via: 'adaptadores', nodes: [
          { name: '5 Edge Functions', logo: 'Supabase', note: 'identidad, análisis, voz, herramientas, proximidad' },
          { name: 'Núcleo de dominio', logo: 'TypeScript', note: 'reglas sin dependencias, compartidas con el cliente' },
        ] },
        { label: 'Servicios', nodes: [
          { name: 'Postgres + PostGIS', logo: 'PostgreSQL', note: 'consultas por cercanía, seguridad por fila' },
          { name: 'Realtime y Storage', logo: 'Supabase', note: 'difusión de incidentes y fotos' },
          { name: 'OpenAI', logo: 'OpenAI API', note: 'visión del reporte y voz en tiempo real' },
          { name: 'Hermes en Azure', logo: 'WhatsApp', note: 'agente de WhatsApp en una VM, con MCP y webhook firmado' },
        ] },
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'OpenAI API', 'Hermes Agent', 'Azure', 'Vercel'],
    links: { repo: GH + 'Pulso--buildathon-OpenAI', demo: 'https://buildathon-openai-frontend.vercel.app' },
  },
  {
    slug: 'microcred',
    video: true,
    name: 'MicroCred',
    hook: 'Certificados que cualquiera puede verificar',
    summary: 'Certificados con hash criptográfico y firma digital, inspirados en blockchain, que cualquiera valida con un código o un QR.',
    context: 'Hackatón Supabase × Cursor',
    award: '2.º lugar',
    year: '2026',
    cats: ['fullstack', 'hackaton'],
    paragraphs: [
      'Un certificado en PDF se falsifica fácil. MicroCred emite microcredenciales de cursos y talleres que se pueden comprobar: cualquier persona, sin cuenta, entra a una página pública con el código o el QR y ve si el certificado es válido, fue revocado o no existe.',
      'Estudiantes, profesores y administradores tienen cada uno su panel: el estudiante se inscribe a cursos y reúne sus certificados, el profesor aprueba inscripciones y emite certificados, y el administrador ve métricas y puede revocar un certificado dejando el motivo.',
    ],
    build: [
      'La idea sale de blockchain: en lugar de confiar en el documento, se confía en la criptografía. Al emitir, el contenido del certificado se resume en un hash y ese hash se firma digitalmente; si alguien cambia una sola letra, el hash ya no coincide y la firma deja de ser válida. Cada certificado queda sellado sin necesitar una cadena de bloques.',
      'La emisión y la verificación no corren en el navegador: son dos Supabase Edge Functions. La de emisión calcula el hash y la firma; la de verificación lo busca por código, código legible o enlace del QR, recalcula y compara, y devuelve si es válido, fue revocado o no existe.',
      'Los datos viven en Supabase Postgres (perfiles, cursos, inscripciones y certificados) y la sesión en Supabase Auth. En el frontend, un contexto global expone usuario, perfil y rol, y cada ruta está protegida según sea estudiante, profesor o administrador. Las consultas van con React Query y los formularios se validan con react-hook-form y Zod.',
      'La interfaz es React 19 con TypeScript, Vite, Tailwind CSS 4 y componentes Radix al estilo shadcn/ui, desplegada en Vercel.',
    ],
    diagram: {
      lanes: [
        { label: 'Cliente', via: 'supabase-js · React Query', nodes: [
          { name: 'React 19 + Vite', logo: 'React', note: 'paneles de estudiante, profesor y admin' },
          { name: 'Verificación pública', note: 'por código o QR, sin cuenta' },
        ] },
        { label: 'Edge', via: 'SQL', nodes: [
          { name: 'Certificate-Issuance', logo: 'Supabase', note: 'hash del contenido y firma digital' },
          { name: 'Verify-Certificate', logo: 'Supabase', note: 'recalcula el hash y comprueba la firma' },
        ] },
        { label: 'Datos', nodes: [
          { name: 'Supabase Auth', logo: 'Supabase', note: 'sesión y rol' },
          { name: 'PostgreSQL', logo: 'PostgreSQL', note: 'perfiles, cursos, inscripciones, certificados' },
        ] },
      ],
    },
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase', 'React Query', 'Zod', 'Vercel'],
    links: { repo: GH + 'Microcred--Supabase-hackathon' },
  },
  {
    slug: 'finsegur',
    video: true,
    name: 'FinSegur',
    hook: 'Una base financiera repartida en tres nodos',
    summary: 'Tres nodos PostgreSQL replicados con SymmetricDS, acceso restringido por IP y una API que separa escrituras y lecturas.',
    context: 'Bases de Datos Distribuidas',
    year: '2025',
    cats: ['fullstack'],
    paragraphs: [
      'Una base de datos financiera (sucursales, clientes, cuentas, movimientos y auditorías) repartida en tres nodos que se mantienen sincronizados, para que las lecturas no carguen al nodo que escribe y un nodo transaccional pueda operar a la par del principal.',
      'Todo el entorno se levanta con un solo comando y se puede comprobar: lo que se inserta en un nodo aparece en los demás, la réplica rechaza escrituras y desde fuera no hay forma de conectarse a ninguna base.',
    ],
    build: [
      'Tres nodos PostgreSQL con replicación lógica: un maestro, un nodo transaccional que se sincroniza con él en ambos sentidos y una réplica de solo lectura. SymmetricDS orquesta la replicación tabla por tabla: los clientes solo bajan del maestro, cuentas y movimientos van y vuelven con el nodo transaccional, y las auditorías suben al maestro y de ahí a la réplica.',
      'La seguridad está en varias capas: una red Docker privada con IPs fijas, puertos de PostgreSQL sin publicar, un <code>pg_hba.conf</code> por nodo que solo acepta las IPs que le corresponden, y usuarios con privilegios mínimos, uno para escribir y otro que solo puede leer.',
      'La API en Node.js y Express es el único puerto abierto. Tiene dos conexiones: los movimientos se escriben en el maestro y las consultas de clientes y auditorías se leen de la réplica, y cada petición registra qué nodo la atendió. Las claves usan UUID para no chocar entre nodos.',
    ],
    diagram: {
      lanes: [
        { label: 'Cliente', via: ':3000 · único puerto publicado', nodes: [
          { name: 'Peticiones REST', note: 'POST /movimientos · GET /clientes/:id · GET /auditorias' },
        ] },
        { label: 'API', via: 'escribe en master · lee de readonly', nodes: [
          { name: 'Express', logo: 'Express', note: 'dos conexiones: escritura y lectura' },
        ] },
        { label: 'Nodos', via: 'replicación lógica', both: true, nodes: [
          { name: 'pg-master', logo: 'PostgreSQL', note: 'escritura y origen de la réplica' },
          { name: 'pg-trans', logo: 'PostgreSQL', note: 'sincroniza en ambos sentidos con master' },
          { name: 'pg-readonly', logo: 'PostgreSQL', note: 'solo lectura, rechaza escrituras' },
        ] },
        { label: 'Réplica', nodes: [
          { name: 'SymmetricDS', note: 'canales, triggers y routers por tabla' },
        ] },
      ],
      frame: { from: 1, to: 3, label: 'Red Docker privada · 172.25.0.0/16' },
    },
    stack: ['PostgreSQL', 'Docker', 'Node.js', 'Express', 'JavaScript'],
    links: { repo: GH + 'finsegur-distributed-postgres' },
  },
  {
    slug: 'siap',
    video: true,
    name: 'SIAP Autofill',
    hook: 'Un formulario que se llena con un solo número',
    summary: 'Userscript que, con el peso total, calcula y rellena el formulario de producción de harina y aceite de pescado del SIAP.',
    context: 'Automatización de captura de datos',
    year: '2026',
    cats: [],
    paragraphs: [
      'Registrar la producción de harina y aceite de pescado en el sistema SIAP significaba calcular en una hoja de Excel y luego copiar a mano cantidades y pesos, producto por producto. Con este script basta escribir el peso total: el formulario se llena solo.',
      'Nunca envía nada por su cuenta. La persona revisa los valores y confirma.',
    ],
    build: [
      'Es un userscript para Tampermonkey o Violentmonkey que se inyecta en la página del SIAP y agrega un panel flotante con guía, lote, fecha y peso total. Calcula la harina y el aceite con el rendimiento del periodo, replicando el redondeo de la hoja de Excel original para que los resultados coincidan exactos.',
      'Lo difícil es la página: el formulario vive dentro de varios iframes y crea tarjetas nuevas sobre la marcha. El script elige el frame correcto para mostrar un solo panel, llena campos y listas disparando los mismos eventos que dispararía una persona, para que la página reaccione, y lanza la búsqueda de productos procesados. Los valores se guardan entre recargas con la API de almacenamiento del userscript.',
    ],
    diagram: {
      lanes: [
        { label: 'Persona', via: 'peso total', nodes: [
          { name: 'Un solo dato', note: 'el peso total de la producción' },
        ] },
        { label: 'Userscript', via: 'eventos sintéticos', nodes: [
          { name: 'Panel flotante', logo: 'JavaScript', note: 'guía, lote, fecha y peso' },
          { name: 'Cálculo', logo: 'JavaScript', note: 'rendimiento con el redondeo del Excel' },
          { name: 'Estado', note: 'se conserva entre recargas' },
        ] },
        { label: 'Página SIAP', via: 'revisión', nodes: [
          { name: 'Formulario en iframes', note: 'campos, listas y tarjetas que aparecen después' },
        ] },
        { label: 'Envío', nodes: [
          { name: 'Confirmación humana', note: 'el script nunca envía solo' },
        ] },
      ],
    },
    stack: ['JavaScript'],
    links: { repo: GH + 'SIAP--autocomplete-script' },
  },
  {
    slug: 'school-grades',
    video: true,
    name: 'Libreta Docente',
    hook: 'El libro de notas en Excel, ahora en la web',
    summary: 'Notas por trimestre con las fórmulas oficiales, asistencia, libretas listas para imprimir y exportación a Excel.',
    context: 'Educación básica · docentes',
    year: '2026',
    cats: ['fullstack'],
    paragraphs: [
      'Los docentes de educación básica llevan las calificaciones en un libro de Excel enorme, con fórmulas que se rompen al copiar una fila. Libreta Docente lo reemplaza: notas por materia y trimestre, asistencia, acompañamiento integral, libretas de cada estudiante listas para imprimir y exportación del curso completo a Excel.',
      'Cubre siete materias en tres trimestres, con actividades individuales y grupales, proyecto, evaluación sumativa y refuerzo académico, y avisa cuando una nota está fuera de rango o faltan aportes.',
    ],
    build: [
      'El motor de cálculo es el centro del proyecto: cada función reproduce una celda del libro original y lo cita en el código, y está cubierta por pruebas, así que los resultados se pueden auditar contra la hoja del docente. Maneja dos subniveles con fórmulas distintas: en básica elemental un promedio simple que se informa con letras, y en básica media aportes al 70 % y evaluación al 30 %, con números.',
      'Está hecho con Next.js 16 usando el App Router y Server Actions, sin una API aparte. Auth.js maneja las cuentas, con contraseñas en bcrypt, y cada docente solo ve sus propios cursos. Prisma trabaja sobre SQLite para una instalación individual y se puede migrar a una base gestionada. ExcelJS arma la exportación y los informes salen listos para imprimir o guardar en PDF.',
    ],
    diagram: {
      lanes: [
        { label: 'Cliente', via: 'Server Actions', nodes: [
          { name: 'Navegador', logo: 'React', note: 'libretas, asistencia e informes' },
        ] },
        { label: 'Servidor', via: 'Prisma', nodes: [
          { name: 'Next.js 16', logo: 'Next.js', note: 'App Router, sin API aparte' },
          { name: 'Auth.js', note: 'bcrypt, cada docente ve solo lo suyo' },
          { name: 'Motor de cálculo', logo: 'TypeScript', note: 'cada fórmula = una celda del Excel, con pruebas' },
        ] },
        { label: 'Datos y salidas', nodes: [
          { name: 'SQLite', logo: 'SQLite', note: 'cursos, estudiantes y notas' },
          { name: 'ExcelJS', note: 'exportación del curso completo' },
          { name: 'Informes', note: 'listos para imprimir o guardar en PDF' },
        ] },
      ],
    },
    stack: ['Next.js', 'React', 'TypeScript', 'Prisma', 'SQLite', 'Tailwind CSS'],
    links: { repo: GH + 'School-Grades-Platform' },
  },
];

/* -------------------------------------------------------------- habilidades */

export type SkillGroup = { id: string; title: string; lede: string; items: string[] };

/** Portada: lo más pedido de cada área. */
/** Habilidades: todo el stack por área, en la portada. */
export const skillsAll: SkillGroup[] = [
  { id: 'ia', title: 'IA y LLM', lede: 'Diseño agentes que usan herramientas reales, buscan en tus datos y se pueden evaluar.', items: ['OpenAI API', 'Claude API', 'LangChain', 'LangGraph', 'MCP', 'Ollama', 'n8n', 'RAG', 'Embeddings', 'Tool use', 'Multiagente', 'Evaluaciones'] },
  { id: 'backend', title: 'Backend y APIs', lede: 'Servicios tipados, contratos claros y permisos aplicados en el servidor.', items: ['Node.js', 'NestJS', 'FastAPI', 'Express', 'Go', 'Rust', 'GraphQL', 'Swagger', 'WebSockets', 'Prisma'] },
  { id: 'db', title: 'Datos y almacenamiento', lede: 'Esquemas versionados, migraciones y seguridad por fila.', items: ['PostgreSQL', 'Supabase', 'Redis', 'SQLite', 'MinIO'] },
  { id: 'frontend', title: 'Frontend', lede: 'La capa que la gente toca: rápida, accesible y con movimiento que explica.', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Angular', 'Astro', 'Vite', 'Tailwind CSS', 'Three.js', 'GSAP', 'Expo'] },
  { id: 'datos', title: 'Data science y ML', lede: 'De los datos crudos a un modelo que se puede medir.', items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'TensorFlow', 'Keras', 'OpenCV', 'MediaPipe', 'Jupyter', 'Power BI'] },
  { id: 'devops', title: 'DevOps y nube', lede: 'Contenedores reproducibles y pipelines que prueban y despliegan solos.', items: ['Docker', 'GitHub Actions', 'CI/CD', 'Linux (arch btw)', 'Nginx', 'Vercel', 'PM2', 'Git', 'GitHub'] },
  { id: 'tools', title: 'Herramientas y pruebas', lede: 'Lo que uso a diario para ir rápido sin romper nada.', items: ['Claude Code', 'Codex', 'OpenCode', 'Cursor', 'Antigravity', 'Figma', 'Postman', 'Jest', 'Puppeteer'] },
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
    'Empecé a los <b>13 años</b> en la consola del navegador, con Inspeccionar elemento, lanzando alerts solo para ver qué pasaba. Esa curiosidad por saber cómo funcionan las cosas por dentro no se fue: la convertí en <b>Ingeniería de Software</b> en la ULEAM, en Manta.',
    'Soy parte del grupo de desarrolladores del <a href="https://iauleam.club/" target="_blank" rel="noopener">Club de IA de la ULEAM</a>, la comunidad universitaria de inteligencia artificial, y de <a href="https://thbuild.ai" target="_blank" rel="noopener">The Builders</a>, la comunidad local de constructores de Manta. Como freelance he construido productos para clientes reales, y de ahí aprendí a entregar cosas que alguien más va a usar.',
    'Me muevo entre las tres capas de un producto: la interfaz, las APIs y los contenedores que la sostienen, y los agentes que usan herramientas reales. La industria cambia cada mes y me adapto rápido. Ahora mismo estoy metido de lleno en <b>la construcción de agentes</b>: cómo planifican, cómo usan herramientas, cómo se evalúan y cómo se llevan a producción sin que se descontrolen.',
    'Voy a todos los eventos y hackatones que puedo. De una me quedó la mejor lección: seis horas seguidas programando, llega el momento de que los jueces califiquen… y no pueden, porque el repositorio seguía privado y nadie del equipo se había dado cuenta. Desde entonces, antes de entregar, lo primero que reviso es que se pueda ver.',
    'Mi máquina corre <b>Omarchy</b>, el Linux de Arch con Hyprland: todo se maneja con el teclado y la configuración vive en archivos de texto, igual que esta terminal.',
    'Fuera del teclado entreno pesas, juego <b>básquet</b> y, cuando puedo, hago <b>BJJ</b>.',
  ],
  /** Versión corta para la portada: la sección no debe pedir leer de más. */
  short:
    'Empecé a los <b>13 años</b> haciendo alerts en la consola del navegador. Hoy construyo productos completos: la <b>interfaz</b>, las <b>APIs</b> que la sostienen y <b>agentes de IA</b> que usan herramientas reales. He trabajado como freelance con clientes reales, y me adapto rápido a una industria que cambia cada mes.',
  facts: [
    { k: 'Formación', v: 'Ingeniería de Software', d: 'ULEAM · Manta' },
    {
      k: 'Comunidad',
      v: '<a href="https://iauleam.club/" target="_blank" rel="noopener">Club de IA ULEAM</a> y <a href="https://thbuild.ai" target="_blank" rel="noopener">The Builders</a>',
      d: 'Comunidad universitaria y comunidad local de Manta',
    },
    { k: 'Freelance', v: 'Proyectos con clientes', d: 'Productos reales, entregados y en uso' },
  ],
  /** Foto en public/ (retrato 4:5). Sin ella se muestran las iniciales. */
  photo: undefined as string | undefined,
  /** Comunidades y eventos a los que va. */
  events: ['AWS Community Day', 'DevFest · Google for Developers', 'Grok meetups', 'Supabase meetups', 'Codex meetups'],
  location: {
    title: 'Ingeniero de IA y full stack',
    city: 'Manta, EC',
    zone: 'Ecuador (GMT−5)',
    coords: '0.97° S, 80.71° O',
  },
  education: { title: 'Ingeniería de Software', place: 'ULEAM, Manta' },
};

export const contacto = {
  lede: 'Busco un equipo donde construir producto de punta a punta: interfaz, infraestructura y agentes. Respondo rápido.',
};

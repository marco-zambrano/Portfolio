import type { Overlay } from '../lib/i18n';
import type { ExperienceItem, Project, SkillGroup } from './profile';

/**
 * Textos en inglés de profile.ts, con la misma forma. Solo va lo que cambia:
 * lo que no está aquí (logos, enlaces, nombres propios) sale en los dos idiomas igual.
 * Si agregas un párrafo, un punto o una pieza de diagrama en español, agrégalo también aquí.
 */

type ProjectEn = Overlay<Project> & Required<Pick<Overlay<Project>, 'hook' | 'summary' | 'context' | 'paragraphs' | 'build' | 'diagram'>>;
type ExperienceEn = Overlay<ExperienceItem> & Required<Pick<Overlay<ExperienceItem>, 'period' | 'org' | 'role' | 'kind' | 'summary' | 'points'>>;

export const profileEn = {
  intro:
    'FullStack developer working on DevOps and AI agents. I build complete products: from the pixel you see to the infrastructure and the agents that keep them running.',
};

export const nucleoEn = {
  tryCmds: [
    ['help', 'every command'],
    ['cd projects', 'go into a folder'],
    ['cat about-me.txt', 'read a file'],
    ['tictactoe', 'play against the machine'],
  ],
  why: {
    title: 'Every folder comes from this portfolio',
    lines: [
      'Projects, experience and skills are files generated from the same data as the page: change something here and it changes there.',
      'The commands only read and open links. And there is a hidden file for anyone who knows where to look.',
    ],
  },
};

export const projectCatsEn = { ia: 'AI and data', fullstack: 'Full stack', datos: 'Data', hackaton: 'Hackathons' };

/* ---------------------------------------------------------------- proyectos */

/** Por slug. */
export const projectsEn: Record<string, ProjectEn> = {
  ceish: {
    hook: 'Research ethics without the paperwork',
    summary: 'The ULEAM ethics committee receives, stratifies and evaluates research in a single flow, and its official annexes are issued automatically.',
    context: 'ULEAM · institutional',
    paragraphs: [
      'Before any study involving people can start, the Human Research Ethics Committee has to receive it, decide its risk level, assign evaluators and issue official annexes at every stage. CEISH Platform takes that whole process online, from the researcher signing up to the final ruling.',
      'Researchers, evaluators, representatives and administrators each work in their own flow: the researcher submits documents and answers corrections, the evaluator stratifies, reviews with a checklist and issues annexes, and the administrator approves sign-ups and hands out assignments.',
    ],
    build: [
      'It is a monorepo with two packages. The React 19 and Vite frontend never touches data: it calls services that only talk to <code>/api</code>, and in production Nginx serves the build and forwards those routes. NestJS is the only way into PostgreSQL and MinIO, where the files live; the database stores only their metadata.',
      'The domain is split into eight modules with clear boundaries: authentication, users, submissions, stratification (with conflict of interest and Annex 27), grading (the Annex 12 checklist and correction cycles), staged academic review, annexes issued as DOCX, and administration. Swagger documents every contract.',
      'Security is handled on the server: passwords hashed with scrypt, the session in a signed HttpOnly, SameSite cookie, and on every request the user, their role and their relationship to the study are looked up again before a single piece of data is returned. The schema grows through numbered SQL migrations that are never edited, and the whole stack starts with Docker Compose.',
    ],
    diagram: {
      lanes: [
        { label: 'Client', via: 'HTTPS · /api · signed cookie', nodes: [{ note: 'one flow per role: researcher, evaluator, representative, admin' }] },
        { label: 'Edge', via: '/api proxy', nodes: [{ note: 'serves the build and forwards the API' }] },
        { label: 'API', via: 'Prisma · MinIO SDK', nodes: [{ note: '8 domain modules, guards by role and assignment' }, { note: 'documented /api contracts' }] },
        { label: 'Data', nodes: [{ note: 'metadata, numbered SQL migrations' }, { note: 'documents and DOCX annexes' }] },
      ],
    },
  },
  midas: {
    hook: 'A team of agents that analyzes the market',
    summary: 'A supervisor splits each question among six specialist agents and streams back an answer with its sources.',
    context: 'TAWS hackathon · ESPOL',
    award: '3rd',
    paragraphs: [
      'A market analysis assistant built at the TAWS hackathon at ESPOL, where it placed 3rd. Ask it about an asset, a news story or a scenario and it is not a single model that answers but a team, and every claim comes with the source behind it.',
      'Besides the chat it has a signal radar, scenario simulation, watchlists, notes and briefings you can export as PDF, and you can use it by voice or from a Telegram bot.',
    ],
    build: [
      'At its core is a LangGraph graph. A supervisor reads the question and picks which specialists to consult: analyst, quant, macro, sentiment, consequences and advisor. Each one works with its own tools (prices, fundamentals, news, event studies, scenario simulation, charts), and a synthesizer merges their input into one answer with citations, sent token by token over SSE.',
      'The FastAPI backend follows a hexagonal architecture: dependencies point toward the domain, and the LLM provider, the market data, the conversation memory in Postgres and Redis, and the Telegram bot are all adapters behind interchangeable ports. Every push goes through Ruff and Pyright, and deployment builds a Docker image, pushes it to ECR and publishes it on AWS App Runner.',
      'The Angular 21 frontend uses standalone components and Signals, without NgRx, organized by feature: chat, radar, scenarios, watchlists, briefings and audio. Dashboards are drawn with ECharts and sessions run on Supabase.',
    ],
    sources: [
      { note: 'FastAPI with a hexagonal architecture, the LangGraph agent graph, its market tools, the Telegram bot and the AWS App Runner deployment.' },
      { note: 'Angular 21 with standalone components and Signals: streaming chat, signal radar, scenarios, watchlists and briefings with ECharts.' },
    ],
    diagram: {
      lanes: [
        { label: 'Clients', nodes: [{ note: 'chat, radar, scenarios, watchlists' }, { name: 'Telegram bot', note: 'same questions from your phone' }, { name: 'Voice', note: 'transcription and spoken answers' }] },
        { label: 'API', via: 'use cases → ports', nodes: [{ note: 'hexagonal architecture, answers token by token' }] },
        {
          label: 'Agents',
          via: 'adapters',
          nodes: [
            { note: 'reads the question and picks specialists' },
            { name: '6 specialists', note: 'analyst, quant, macro, sentiment, consequences, advisor' },
            { name: 'Synthesizer', note: 'merges their input into one answer with citations' },
          ],
        },
        {
          label: 'Services',
          nodes: [{ note: 'language models' }, { name: 'Market and news', note: 'prices, fundamentals, macro, RSS' }, { note: 'conversation memory' }, { note: 'user session' }],
        },
      ],
      frame: { label: 'Docker image · AWS App Runner' },
    },
  },
  rqb: {
    name: 'RQB-593 Real Estate',
    hook: 'A catalog the agent runs without help',
    summary: 'A catalog of houses, land and apartments in Manabí, with a panel where the agent publishes each property with photos, videos and a map.',
    context: 'Client · freelance',
    paragraphs: [
      'RQB-593 buys and sells houses, land and apartments in Manabí, Ecuador. The project is two applications: the site where people search and the panel the agent publishes from, without depending on anyone to update the catalog.',
      'On the site you filter by type, price, bedrooms, province and canton. Each listing brings together a gallery, videos, measurements, features and its location on the map, and the WhatsApp button opens the chat with the property name already written.',
    ],
    build: [
      'The site and the panel are two Next.js 16 projects with React 19 and TypeScript, each in its own repository, sharing one Supabase database. The site queries the catalog on the server on every visit and leaves out what has been sold, so a change saved in the panel shows up without redeploying.',
      'In the panel, sign-in runs on Supabase Auth and the form is validated with React Hook Form and Zod. Photos and videos upload in parallel to a private Supabase Storage bucket and are served through signed links; deleting a property deletes its files too. For the location you just paste the Google Maps link: a server route turns it into the map shown on the listing.',
      'For search engines, the site publishes its details as a real estate agency with schema.org and generates the sitemap from the database. The panel asks not to be indexed. Both use Tailwind CSS and Radix components.',
    ],
    sources: [
      { label: 'Site', note: 'Next.js 16: catalog with filters, listings with gallery, videos and map, WhatsApp contact and SEO.' },
      { label: 'Panel', note: 'Next.js 16: sign-in with Supabase Auth, creating and editing properties, and photo and video uploads.' },
    ],
    diagram: {
      lanes: [
        { label: 'People', nodes: [{ name: 'Home seeker', note: 'filters, looks at photos and writes on WhatsApp' }, { name: 'Agent', note: 'publishes, edits and marks what is sold' }] },
        { label: 'Applications', nodes: [{ name: 'Public site', note: 'catalog read on the server on every visit' }, { name: 'Panel', note: 'Zod forms, Maps link to map' }] },
        { label: 'Supabase', nodes: [{ note: 'properties, photos and videos' }, { note: 'panel sign-in' }, { note: 'private bucket with signed links' }] },
      ],
      frame: { label: 'Two projects · one database' },
    },
  },
  dinogame: {
    hook: 'A runner you play with your body',
    summary: 'You jump and duck in front of the camera and the dinosaur does the same: real-time pose detection with MediaPipe and OpenCV.',
    context: 'Computer vision',
    paragraphs: [
      'A cyberpunk endless runner with no keyboard: you jump in real life to jump and bend your torso to duck. The webcam is the controller.',
      'There are cacti and computers to jump over, low drones to jump too, and high drones that force you to duck. Speed goes up over time, the goal is 750 points, and each player’s best score is saved.',
    ],
    build: [
      'OpenCV captures the camera and MediaPipe Pose locates shoulders, hips and knees in every frame. The game does not rely on absolute positions: it starts with a three-second calibration that measures the player standing still, and compares every movement against that baseline, so it works the same for someone tall or short, near the camera or far from it.',
      'A jump is recognized by how far the body rises and how fast, with a cooldown so walking does not count as jumping; a duck, by how much the torso shortens and the shoulders drop. All of those thresholds, the physics and the speed live in a single configuration file, so they can be tuned without touching the detection.',
      'Pygame runs the main loop as a state machine (intro, calibration and game), along with obstacles and collisions, and SQLite stores each player’s record. If the sprites are missing, the dinosaur is drawn in code.',
    ],
    diagram: {
      lanes: [
        { label: 'Input', via: 'one image per frame', nodes: [{ name: 'Webcam', note: 'captured with OpenCV' }] },
        {
          label: 'Vision',
          via: 'jump · duck',
          nodes: [{ note: 'shoulders, hips and knees' }, { name: 'Calibration', note: '3 s baseline per player' }, { name: 'Thresholds', note: 'height, speed and torso, in config.py' }],
        },
        {
          label: 'Game',
          via: 'final score',
          nodes: [{ name: 'State machine', note: 'intro → calibration → game' }, { name: 'Obstacles and collisions', note: '4 types, rising speed, goal at 750' }],
        },
        { label: 'Data', nodes: [{ note: 'each player’s record' }] },
      ],
      frame: { label: 'Pygame · real-time loop' },
    },
  },
  microcred: {
    hook: 'Certificates anyone can verify',
    summary: 'Certificates with a cryptographic hash and a digital signature, inspired by blockchain, that anyone can check with a code or a QR.',
    context: 'Supabase × Cursor hackathon',
    award: '2nd',
    paragraphs: [
      'A PDF certificate is easy to forge. MicroCred issues microcredentials for courses and workshops that can be checked: anyone, without an account, opens a public page with the code or the QR and sees whether the certificate is valid, was revoked or does not exist.',
      'Students, teachers and administrators each have their own dashboard: students enroll in courses and collect their certificates, teachers approve enrollments and issue certificates, and administrators see metrics and can revoke a certificate, leaving the reason on record.',
    ],
    build: [
      'The idea comes from blockchain: instead of trusting the document, you trust the cryptography. When a certificate is issued, its content is reduced to a hash and that hash is digitally signed; if anyone changes a single letter, the hash no longer matches and the signature stops being valid. Each certificate is sealed without needing a chain of blocks.',
      'Issuing and verifying do not run in the browser: they are two Supabase Edge Functions. The issuing one computes the hash and the signature; the verifying one finds the certificate by code, readable code or QR link, recomputes and compares, and returns whether it is valid, was revoked or does not exist.',
      'The data lives in Supabase Postgres (profiles, courses, enrollments and certificates) and the session in Supabase Auth. On the frontend, a global context exposes user, profile and role, and every route is protected for students, teachers or administrators. Queries go through React Query, and forms are validated with react-hook-form and Zod.',
      'The interface is React 19 with TypeScript, Vite, Tailwind CSS 4 and Radix components in the shadcn/ui style, deployed on Vercel.',
    ],
    diagram: {
      lanes: [
        { label: 'Client', nodes: [{ note: 'student, teacher and admin dashboards' }, { name: 'Public verification', note: 'by code or QR, no account' }] },
        { label: 'Edge', nodes: [{ note: 'content hash and digital signature' }, { note: 'recomputes the hash and checks the signature' }] },
        { label: 'Data', nodes: [{ note: 'session and role' }, { note: 'profiles, courses, enrollments, certificates' }] },
      ],
    },
  },
  dqn: {
    name: 'Cooling with DQN',
    hook: 'An agent that learns to cool a simulated server',
    summary: 'Reinforcement learning that decides, minute by minute, when to cool or heat a simulated server, compared against a conventional system.',
    context: 'AI applied to business',
    paragraphs: [
      'Cooling a server costs energy, and a traditional system only reacts once the temperature has left the optimal range of 18 to 24 °C. This project trains an agent that decides every minute whether to heat, cool or do nothing, and how hard, with the goal of using less energy.',
      'At the end, a full year of operation is simulated with both systems in parallel, and the energy each one used is compared.',
    ],
    build: [
      'Everything is built from scratch. The environment simulates the server temperature from the monthly temperature, the connected users (10 to 100) and the data traffic (20 to 300), which change at random. The reward is the energy used by the system without AI minus the energy used by the agent, and if the temperature goes past the limits (−20 to 80 °C) the training episode ends.',
      'The agent is a Deep Q-Network in Keras: it takes three variables, passes them through layers of 64 and 32 neurons, and chooses among five actions, from strong cooling to strong heating in steps of 1.5 °C. It learns with experience replay and a discount factor of 0.9, and explores with an ε-greedy policy starting from a random month in each epoch.',
      'The evaluation runs through 12 months of 30 days, minute by minute, with the trained model, and adds up the energy of each system. It also shows the limit of the design: the reward measures only energy and does not penalize minutes outside the optimal range, so the agent learns to step in very little. Spending less, this way, does not yet mean cooling better.',
    ],
    diagram: {
      lanes: [
        { label: 'Environment', via: 'state ↓ · reward ↑', nodes: [{ name: 'Simulated server', note: 'monthly temperature, users, traffic' }, { name: 'System without AI', note: 'baseline: only acts outside 18–24 °C' }] },
        { label: 'Agent', via: 'transitions', nodes: [{ name: 'Q-network', note: '3 → 64 → 32 → 5 actions' }, { name: 'ε-greedy policy', note: 'explores with ε = 0.3' }] },
        { label: 'Memory', via: 'trained model', nodes: [{ note: 'random batches, γ = 0.9' }] },
        { label: 'Evaluation', nodes: [{ name: 'One simulated year', note: '518,400 minutes, energy with and without AI' }] },
      ],
    },
  },
  hidrovista: {
    hook: 'The river as data, with its uncertainty in plain sight',
    summary: 'Brings together the generation and flow of six hydroelectric plants in Ecuador, with forecasts that say how far off they can be.',
    context: 'OpenAI buildathon · Codex',
    paragraphs: [
      'Finding out which plant is generating, at what flow and what to expect tomorrow means jumping between several public portals that do not talk to each other. HidroVista puts them on one dashboard: energy, flow, active units and water level for Mazar, Paute-Molino, Sopladora, Minas San Francisco, Agoyán and Coca Codo Sinclair, by day, month, year or the full history.',
      'It adds national demand by distributor and by province, a scenario lab and an assistant that helps read the data. Forecasts are always shown apart from measured values, with their uncertainty.',
    ],
    build: [
      'There is one client per source: CELEC for generation by plant, CENACE for demand and production, GEOGLOWS for the flow forecast by river reach, and INAMHI for levels and rainfall. Every value keeps its source, its unit and its period, and whatever a source does not publish stays empty, never zero, so a gap does not look like a plant that is switched off.',
      'Requests the browser cannot make directly go through serverless functions on Vercel, including the assistant, which uses the OpenAI API. For Coca Codo Sinclair there is a short-term flow model built with a Python pipeline: downloading the history, finding the lags with the best correlation between rivers and rainfall, combining variables and backtesting against real data.',
      'The interface is React 19 with Vite, sign-in runs on Supabase Auth, and the data clients have unit tests.',
    ],
    diagram: {
      lanes: [
        { label: 'Sources', nodes: [{ note: 'generation and flow by plant' }, { note: 'national demand and production' }, { note: 'forecast by river reach' }, { note: 'river levels and rainfall' }] },
        {
          label: 'Server',
          via: 'series with unit and source · null, never 0',
          nodes: [
            { name: 'Serverless functions', note: 'requests the browser cannot make' },
            { name: 'Assistant', note: 'helps read the data' },
            { name: 'Flow model', note: 'Coca Codo Sinclair: lags and backtesting' },
          ],
        },
        { label: 'Client', nodes: [{ note: 'dashboard, demand, scenarios' }, { note: 'sign-up and sign-in' }] },
      ],
    },
  },
  cinestream: {
    hook: 'A cinema platform made of microservices',
    summary: 'A microservice architecture in Python, Go and TypeScript, an event bus on n8n and an MCP server so AI agents can book seats.',
    context: 'Microservice architecture',
    paragraphs: [
      'A complete cinema platform built as a system of microservices: listings, showtimes, seat selection, bookings, invoicing and incidents, with an admin panel that shows active movies, bookings, customers and available rooms live.',
      'AI agents can use it too: an MCP server gives them tools to search movies, check availability, create bookings and generate reports.',
    ],
    build: [
      'It is a microservice architecture: each responsibility is an independent service, deployed on its own and written in the language that suits it best, and services coordinate through events instead of depending on each other. Authentication is a FastAPI service with access and refresh JWTs, a login attempt limit and a blacklist of revoked tokens. Another FastAPI service exposes the CRUD for movies, rooms, showtimes, seats, bookings and invoices with SQLAlchemy and Alembic migrations.',
      'Custom queries go through GraphQL on NestJS with Apollo, and the admin panel gets its statistics every five seconds from a Go WebSocket server with automatic reconnection. The Next.js frontend consumes all three API styles.',
      'n8n acts as the event bus: flows for payments, partners, commands that arrive by Telegram or email on their way to the MCP server, and scheduled tasks. The data and the base authentication live in Supabase.',
    ],
    diagram: {
      lanes: [
        { label: 'Clients', nodes: [{ note: 'listings, seats, admin panel' }, { name: 'AI agents', note: 'book through tools' }] },
        {
          label: 'Microservices',
          via: 'events',
          nodes: [
            { note: 'JWT with refresh, attempt limit' },
            { name: 'REST API', note: 'CRUD with SQLAlchemy and Alembic' },
            { note: 'custom queries with Apollo' },
            { name: 'Real time', note: 'statistics every 5 s over WebSocket' },
            { name: 'MCP server', note: '4 tools for agents' },
          ],
        },
        { label: 'Events', nodes: [{ note: 'payments, partners, Telegram and email, scheduled tasks' }] },
        { label: 'Data', nodes: [{ note: 'PostgreSQL and authentication' }] },
      ],
    },
  },
  pulso: {
    hook: 'What is happening in your city, reported by its people',
    summary: 'You report an incident with a photo, AI drafts the report, the map shares it live and a voice agent tells you what is going on nearby.',
    context: 'OpenAI buildathon',
    paragraphs: [
      'A citizen platform for Ecuador. A road closure, a crash, a flood or a fire is reported with a photo: AI suggests the category, severity, title and description, the person reviews and publishes, and the incident shows up on everyone’s map right away.',
      'Cerca, a voice agent, answers what is happening around you with real data. Accounts are tied to a validated national ID so every report has someone behind it, and on WhatsApp the same assistant replies by chat and alerts nearby emergency contacts.',
    ],
    build: [
      'It is a mobile-first PWA in Next.js that opens on your phone with nothing to install: it uses the camera, microphone and geolocation from the browser. The map runs on MapLibre and groups markers with supercluster, and Supabase Realtime pushes every new incident to all clients.',
      'There is no separate server: Supabase is the whole backend, with Auth, Postgres with PostGIS for proximity queries, Storage for photos and five Edge Functions (verify identity, analyze the report, create the voice session, agent tools and proximity dispatch). The business logic sits in a dependency-free TypeScript core shared by the frontend and the functions, with adapters for OpenAI, Supabase and WhatsApp.',
      'The photo is analyzed with the OpenAI Responses API and structured outputs; voice uses the Realtime API over WebRTC, and the agent calls tools that read real incidents from PostGIS. AI never decides who can read or write: the database enforces that with row-level security policies.',
      'WhatsApp is handled by Hermes, an autonomous agent by Nous Research that runs as a service on an Azure virtual machine. When someone writes, Hermes uses its own MCP server, which signs a short-lived JWT for that person and queries the real incidents; when an incident is published or someone asks for help, an Edge Function calls the Hermes webhook with an HMAC-SHA256 signature and the alert goes out over WhatsApp.',
    ],
    diagram: {
      lanes: [
        { label: 'Client', nodes: [{ name: 'Next.js PWA', note: 'camera, microphone and GPS from the browser' }, { name: 'Live map', note: 'MapLibre with grouped markers' }] },
        { label: 'Backend', via: 'adapters', nodes: [{ note: 'identity, analysis, voice, tools, proximity' }, { name: 'Domain core', note: 'dependency-free rules, shared with the client' }] },
        {
          label: 'Services',
          nodes: [
            { note: 'proximity queries, row-level security' },
            { name: 'Realtime and Storage', note: 'incident broadcast and photos' },
            { note: 'report vision and real-time voice' },
            { name: 'Hermes on Azure', note: 'WhatsApp agent on a VM, with MCP and a signed webhook' },
          ],
        },
      ],
    },
  },
  finsegur: {
    hook: 'A financial database spread across three nodes',
    summary: 'Three PostgreSQL nodes with replication configured in SymmetricDS, a private Docker network and an API that separates writes from reads.',
    context: 'Distributed Databases course',
    paragraphs: [
      'A financial database (branches, customers, accounts, transactions and audits) spread across three nodes, designed so that reads do not load the node that writes and a transactional node can operate alongside the main one.',
      'The containers start with Docker Compose, and the only published port is the API’s: the ports of the three databases stay inside the private network.',
    ],
    build: [
      'Three PostgreSQL nodes: a master, a transactional node that exchanges changes with it in both directions, and a replica for queries. Replication is defined in SymmetricDS with triggers and routes per table: customers only flow down from the master, accounts and transactions go back and forth with the transactional node, and audits go up to the master and from there to the replica.',
      'Security comes in several layers: a private Docker network with fixed IPs, unpublished PostgreSQL ports and two separate users for the API, one that writes and another that can only read.',
      'The Node.js and Express API is the only open port. It has two connections: transactions are written to the master, customer and audit queries are read from the replica, and each request logs which node served it. Keys use UUIDs so they do not collide between nodes.',
    ],
    diagram: {
      lanes: [
        { label: 'Client', via: ':3000 · only published port', nodes: [{ name: 'REST requests' }] },
        { label: 'API', via: 'writes to master · reads from readonly', nodes: [{ note: 'two connections: write and read' }] },
        { label: 'Nodes', via: 'trigger-based replication', nodes: [{ note: 'writes, and the source of the replica' }, { note: 'routes in both directions with master' }, { note: 'serves the API queries' }] },
        { label: 'Replica', nodes: [{ note: 'channels, triggers and routers per table' }] },
      ],
      frame: { label: 'Private Docker network · 172.25.0.0/16' },
    },
  },
};

/* -------------------------------------------------------------- habilidades */

/** Por id. Las que se llaman distinto en inglés repiten su lista completa. */
export const skillsEn: Record<string, Overlay<SkillGroup>> = {
  ia: {
    title: 'AI and LLMs',
    lede: 'I design agents that use real tools, search your data and can be evaluated.',
    items: ['OpenAI API', 'Claude API', 'LangChain', 'LangGraph', 'MCP', 'Ollama', 'n8n', 'RAG', 'Embeddings', 'Tool use', 'Multi-agent', 'Evaluations'],
  },
  backend: { title: 'Backend and APIs', lede: 'Typed services, clear contracts and permissions enforced on the server.' },
  db: { title: 'Data and storage', lede: 'Versioned schemas, migrations and row-level security.' },
  frontend: { lede: 'The layer people touch: fast, accessible and with motion that explains.' },
  datos: { title: 'Data science and ML', lede: 'From raw data to a model you can measure.' },
  devops: { title: 'DevOps and cloud', lede: 'Reproducible containers and pipelines that test and deploy on their own.' },
  tools: { title: 'Tools and testing', lede: 'What I use every day to move fast without breaking things.' },
};

/* --------------------------------------------------------------- experiencia */

/** Por el nombre (org) en español. */
export const experienciaEn: Record<string, ExperienceEn> = {
  'Manabita de Comercio': {
    period: 'Aug 2026 – today',
    org: 'Manabita de Comercio',
    role: 'Developer · internal systems and automation',
    kind: 'Company · fishing industry',
    summary: 'I work with the development team on the internal systems of the company, a producer of fishmeal and fish oil. My work connects software development with daily operations: code, automation and production data.',
    points: [
      'Automation of SIAP, the system where production is recorded: in-house tools that calculate fishmeal and fish oil yields, fill in the forms and prepare raw material reservations.',
      'Management of production data.',
    ],
  },
  'CEISH · ULEAM': {
    period: 'Jun 2026 – today',
    org: 'CEISH · ULEAM',
    role: 'Full stack developer + DevOps',
    kind: 'Human Research Ethics Committee',
    summary: 'I am building the platform ULEAM’s committee uses to receive, stratify and evaluate research.',
    points: ['Role-based flows for researchers, evaluators, representatives and administrators.', 'Official annexes generated automatically.'],
    link: { label: 'View the code' },
  },
  'Ingeniería de Software': {
    period: '2023 – today',
    org: 'Software Engineering',
    role: 'Universidad Laica Eloy Alfaro de Manabí · ULEAM',
    kind: 'Education',
    summary: 'Training across the whole software cycle: analysis, architecture, development, testing and deployment.',
    points: [],
  },
  'Club de IA · ULEAM': {
    period: '2024 – today',
    org: 'AI Club · ULEAM',
    role: 'Developer, projects and development group',
    kind: 'University community',
    summary: 'The club brings together ULEAM students who learn artificial intelligence, machine learning and programming by building. I am part of the AI project development section.',
    points: [],
  },
  'RQB-593 Inmobiliaria': {
    period: 'Feb – Mar 2026',
    org: 'RQB-593 Inmobiliaria',
    role: 'Full stack developer · freelance',
    kind: 'Client',
    place: 'Remote',
    summary: 'A site for a real estate agent who buys and sells land, houses and apartments, with a panel where they manage all the content.',
    points: ['Catalog with filters, detailed listings and SEO with structured data.', 'Admin panel with Supabase Auth, photo uploads and metrics.'],
  },
  Hackatones: {
    period: 'Nov 2025 – Jul 2026',
    org: 'Hackathons',
    role: 'Team developer',
    kind: 'Competitions',
    summary: 'From idea to demo, against the clock: every project was working by the time we presented it.',
    points: [
      'Agentic Scale by TAWS, at ESPOL (3rd): Midas, a team of agents that analyzes the market.',
      'OpenAI Build Week in Manta: HidroVista, a hydroelectric dashboard with forecasts.',
      'OpenAI Build Week in Portoviejo: Pulso, citizen reports with photo, map and voice.',
      'Supabase × Cursor (2nd): MicroCred, certificates anyone can verify.',
    ],
    link: { href: '/en/events#hackaton', label: 'See the hackathons' },
  },
  'Club Entre Panas': {
    period: 'Apr – Sep 2025',
    org: 'Club Entre Panas',
    role: 'Full stack developer · freelance',
    kind: 'Client',
    place: 'Remote',
    summary: 'A single inbox for an accessories store: messages from WhatsApp, Facebook and Instagram arrived in one place, and an AI with context about the business answered them.',
    points: [
      'Integration with Meta’s APIs to handle all three channels from one interface.',
      'An independent bot per conversation, switched on or off depending on who should reply.',
      'Contact search and quick replies for the team.',
    ],
  },
};

/* ----------------------------------------------------------------- sobre mí */

export const sobreMiEn = {
  lead: 'I build LLM agents, automate processes and bring machine learning and APIs to products people use.',
  lines: [
    'I started at <b>13</b> in the browser console, with Inspect Element, firing alerts just to see what happened. That curiosity about how things work on the inside never left: I turned it into <b>Software Engineering</b> at ULEAM, in Manta.',
    'I am one of the developers in the <a href="https://iauleam.club/" target="_blank" rel="noopener">ULEAM AI Club</a>, the university’s artificial intelligence community, and in <a href="https://thbuild.ai" target="_blank" rel="noopener">The Builders</a>, Manta’s local community of builders. As a freelancer I have built products for real clients, and that is where I learned to deliver things someone else is going to use.',
    'I move across the three layers of a product: the interface, the APIs and containers that hold it up, and the agents that use real tools. The industry changes every month and I adapt fast. Right now I am deep into <b>building agents</b>: how they plan, how they use tools, how they are evaluated and how they reach production without getting out of control.',
    'I go to every event and hackathon I can. One of them left me the best lesson: six hours of coding straight, the time comes for the judges to score… and they cannot, because the repository was still private and nobody on the team had noticed. Since then, before handing anything in, the first thing I check is that people can see it.',
    'My machine runs <b>Omarchy</b>, Arch Linux with Hyprland: everything is driven from the keyboard and the configuration lives in text files, just like this terminal.',
    'Away from the keyboard I lift weights, play <b>basketball</b> and, when I can, train <b>BJJ</b>.',
  ],
  short:
    'I started at <b>13</b> making alerts in the browser console. Today I build complete products: the <b>interface</b>, the <b>APIs</b> behind it and <b>AI agents</b> that use real tools. I have worked as a freelancer with real clients, and I adapt fast to an industry that changes every month.',
  facts: [
    { k: 'Education', v: 'Software Engineering' },
    {
      k: 'Community',
      v: '<a href="https://iauleam.club/" target="_blank" rel="noopener">ULEAM AI Club</a> and <a href="https://thbuild.ai" target="_blank" rel="noopener">The Builders</a>',
      d: 'University community and Manta’s local community',
    },
    { v: 'Client projects', d: 'Real products, delivered to clients' },
  ],
  location: { title: 'Software engineer · full\u00a0stack\u00a0and\u00a0AI', coords: '0.97° S, 80.71° W' },
  education: { title: 'Software Engineering' },
};

export const contactoEn = {
  lede: 'I am looking for a team where I can build products end to end: interface, infrastructure and agents. I reply quickly.',
};

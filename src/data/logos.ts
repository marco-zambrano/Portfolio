/**
 * Logo de cada habilidad. Las marcas vienen de simple-icons (CC0) y las que no
 * están ahí, de Remix Icon. Lo que no es una marca (RAG, tool use…) se dibuja
 * con un glifo propio de dos letras. Solo se importa lo que se usa: el SVG
 * queda en el HTML y no llega JavaScript al navegador.
 */
import {
  siAngular, siApacheecharts, siAstro, siClaude, siCursor, siDocker, siExpo, siExpress, siFastapi, siFigma, siGit, siGithub,
  siGithubactions, siGo, siGraphql, siGsap, siHuggingface, siJavascript, siJest, siJupyter, siKeras, siLangchain,
  siLanggraph, siLaravel, siLinux, siMediapipe, siMeta, siMinio, siModelcontextprotocol, siN8n, siNestjs,
  siNextdotjs, siNginx, siNodedotjs, siNumpy, siOllama, siOpencv, siPandas, siPm2, siPostgresql, siPostman, siPrisma,
  siPuppeteer, siPython, siReact, siReactquery, siScikitlearn, siSqlite, siSupabase, siSwagger, siTailwindcss,
  siTensorflow, siThreedotjs, siTypescript, siVercel, siVite, siVitest, siVuedotjs, siWhatsapp, siZod, siRedis, siRust, siOpencode,
} from 'simple-icons';
import { glyphs } from './glyphs';

type SimpleIcon = { path: string; hex: string };
export type Logo =
  | { kind: 'path'; d: string; hex: string }
  | { kind: 'body'; body: string; hex: string }
  | { kind: 'mono'; text: string };

const si = (i: SimpleIcon): Logo => ({ kind: 'path', d: i.path, hex: '#' + i.hex });

const LOGOS: Record<string, Logo> = {
  'OpenAI API': { kind: 'body', body: glyphs.openai, hex: '#10a37f' },
  'Claude API': si(siClaude),
  'Claude Code': si(siClaude),
  LangChain: si(siLangchain),
  LangGraph: si(siLanggraph),
  MCP: si(siModelcontextprotocol),
  'Hugging Face': si(siHuggingface),
  Ollama: si(siOllama),
  n8n: si(siN8n),
  'Node.js': si(siNodedotjs),
  NestJS: si(siNestjs),
  FastAPI: si(siFastapi),
  Express: si(siExpress),
  Go: si(siGo),
  Laravel: si(siLaravel),
  GraphQL: si(siGraphql),
  Swagger: si(siSwagger),
  Prisma: si(siPrisma),
  Zod: si(siZod),
  PostgreSQL: si(siPostgresql),
  Supabase: si(siSupabase),
  SQLite: si(siSqlite),
  MinIO: si(siMinio),
  React: si(siReact),
  'Next.js': si(siNextdotjs),
  TypeScript: si(siTypescript),
  JavaScript: si(siJavascript),
  Angular: si(siAngular),
  ECharts: si(siApacheecharts),
  Vue: si(siVuedotjs),
  Astro: si(siAstro),
  Vite: si(siVite),
  'Tailwind CSS': si(siTailwindcss),
  'React Query': si(siReactquery),
  'Three.js': si(siThreedotjs),
  GSAP: si(siGsap),
  Expo: si(siExpo),
  Python: si(siPython),
  pandas: si(siPandas),
  NumPy: si(siNumpy),
  'scikit-learn': si(siScikitlearn),
  TensorFlow: si(siTensorflow),
  Keras: si(siKeras),
  OpenCV: si(siOpencv),
  MediaPipe: si(siMediapipe),
  Jupyter: si(siJupyter),
  Docker: si(siDocker),
  'GitHub Actions': si(siGithubactions),
  Linux: si(siLinux),
  Nginx: si(siNginx),
  Vercel: si(siVercel),
  PM2: si(siPm2),
  Git: si(siGit),
  GitHub: si(siGithub),
  Cursor: si(siCursor),
  Figma: si(siFigma),
  Postman: si(siPostman),
  Vitest: si(siVitest),
  Jest: si(siJest),
  Puppeteer: si(siPuppeteer),
  Meta: si(siMeta),
  WhatsApp: si(siWhatsapp),
  Redis: si(siRedis),
  Rust: si(siRust),
  OpenCode: si(siOpencode),
  Codex: { kind: 'body', body: glyphs.openai, hex: '#10a37f' },
  Antigravity: { kind: 'body', body: glyphs.antigravity, hex: '#3186ff' },
  'Power BI': { kind: 'body', body: glyphs.powerbi, hex: '#f2c811' },
  'Linux (arch btw)': { kind: 'body', body: glyphs.tux, hex: '#fcc624' },
};

/** Glifo de dos letras para lo que no tiene logo: "RAG y embeddings" → "RA". */
const mono = (name: string): Logo => {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter((w) => w.length > 1);
  const text = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
  return { kind: 'mono', text: text.toUpperCase() };
};

export const logoFor = (name: string): Logo => LOGOS[name] ?? mono(name);

/** Luminancia relativa aproximada (0 negro, 1 blanco). */
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const CARD_DARK = lum('#26201b');
/** Aclara un color hasta que contraste 3:1 con una tarjeta oscura. */
const lift = (hex: string) => {
  let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const str = () => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  while ((lum(str()) + 0.05) / (CARD_DARK + 0.05) < 3) c = c.map((v) => Math.min(255, Math.ceil(v + (255 - v) * 0.08)));
  return str();
};
/**
 * Variables CSS con el color de la marca: --brand sobre fondo claro y
 * --brand-d sobre fondo oscuro (las marcas casi negras pasan a hueso ahí, y las
 * muy apagadas se aclaran).
 */
export const brandVars = (name: string) => {
  const l = LOGOS[name];
  if (!l || l.kind === 'mono') return '';
  const dark = lum(l.hex) < 0.04 ? '#efe7da' : lift(l.hex);
  return `--brand:${l.hex};--brand-d:${dark}`;
};

/**
 * Hackatones (en el orden en que se muestran) y eventos. Las fechas salen de los metadatos
 * de las fotos y de los commits; los datos de cada evento, de su página oficial.
 * Las fotos viven en public/eventos/<id del evento>/, numeradas en el orden en que se muestran, y ya no llevan metadatos (GPS incluido).
 * Los textos en inglés están en eventos.en.ts.
 */
import { overlay, type Lang } from '../lib/i18n';
import { eventosEn } from './eventos.en';

export type Foto = { src: string; alt: string; w: number; h: number; /** Punto que no debe salirse al recortar. */ pos?: string };
const foto = (src: string, alt: string, pos?: string, w = 825, h = 1100): Foto => ({ src: `/eventos/${src}.webp`, alt, w, h, pos });

type Base = {
  id: string;
  name: string;
  org: string;
  /** Fecha para leer y fecha ISO para <time> y para ordenar. */
  when: string;
  date: string;
  city: string;
  venue?: string;
  /** Página oficial del evento. */
  site?: string;
  /** Programa oficial del que forma parte el evento. */
  official?: { label: string; href: string };
  fotos: Foto[];
};

export type Hackaton = Base & {
  /** Puesto, solo si hubo podio. */
  place?: string;
  /** slug del proyecto en profile.ts: de ahí salen nombre, resumen, stack y repositorio. */
  project: string;
};

export type Evento = Base & { kind: 'Meetup' | 'Conferencia' };

const buildWeek = { label: 'OpenAI Build Week oficial', href: 'https://openai.com/build-week/' };

export const hackatones: Hackaton[] = [
  {
    id: 'supabase-cursor',
    name: 'Hackatón Supabase × Cursor',
    org: 'Supabase y Cursor',
    when: '6 y 7 nov 2025',
    date: '2025-11-06',
    city: 'Manta',
    place: '2.º',
    project: 'microcred',
    fotos: [
      foto('supabase-cursor/1', 'Público sentado frente a una pantalla con el logo de Cursor Ambassadors', '66% 70%', 1080, 1037),
      foto('supabase-cursor/2', 'Dos laptops con código sobre una mesa, de noche', '85% 50%', 1100, 802),
    ],
  },
  {
    id: 'taws',
    name: 'Agentic Scale by TAWS',
    org: 'Club TAWS de la ESPOL y Startup Grind, en la Ecuador Tech Week',
    when: '11 al 18 jul 2026',
    date: '2026-07-18',
    city: 'Guayaquil',
    venue: 'ESPOL, Facultad de Ingeniería en Electricidad y Computación',
    site: 'https://luma.com/32cle49q',
    place: '3.º',
    project: 'midas',
    fotos: [
      foto('taws/1', 'Credencial de participante de Agentic Scale con el nombre Marco', '50% 55%'),
      foto('taws/2', 'Banner de la ESPOL en el vestíbulo de la sede', '60% 50%'),
      foto('taws/3', 'Charla sobre cómo estructurar un pitch en el auditorio'),
      foto('taws/4', 'Lista de doce equipos de Agentic Scale en la pantalla del auditorio'),
    ],
  },
  {
    id: 'buildathon-manta',
    name: 'OpenAI Build Week, Manta',
    org: 'OpenAI Codex Community, The Builders y Club de IA ULEAM',
    official: buildWeek,
    when: '15 jul 2026',
    date: '2026-07-15',
    city: 'Manta',
    venue: 'PUCE Manabí, campus Manta',
    site: 'https://luma.com/buildathon.manta',
    project: 'hidrovista',
    fotos: [
      foto('buildathon-manta/1', 'Dos laptops con código en las butacas del auditorio, frente al escenario', '60% 75%'),
      foto('buildathon-manta/2', 'Diapositiva Codex Updates en la pantalla del auditorio', '55% 50%'),
    ],
  },
  {
    id: 'buildathon-portoviejo',
    name: 'OpenAI Build Week, Portoviejo',
    org: 'OpenAI Codex Community, The Builders y Club de IA ULEAM',
    official: buildWeek,
    when: '21 jul 2026',
    date: '2026-07-21',
    city: 'Portoviejo',
    venue: 'PUCE Manabí, campus Portoviejo',
    site: 'https://luma.com/buildathon.porto',
    project: 'pulso',
    fotos: [
      foto('buildathon-portoviejo/1', 'Foto grupal de los participantes al cierre del buildathon', '52% 60%', 1100, 1036),
      foto('buildathon-portoviejo/2', 'Público en el auditorio durante una charla del buildathon', '60% 50%'),
      foto('buildathon-portoviejo/3', 'Laptop con código, una bebida energética y el almuerzo del evento'),
    ],
  },
];

export const asistidos: Evento[] = [
  {
    id: 'cursor-manta',
    name: 'Cursor Meetup Manta',
    kind: 'Meetup',
    org: 'Cursor y The Builders',
    when: '2 jul 2026',
    date: '2026-07-02',
    city: 'Manta',
    fotos: [
      foto('cursor-manta/1', 'Stickers de Cursor y OpenAI sobre la mesa, junto a un café', '50% 60%'),
      foto('cursor-manta/2', 'Laptop con stickers frente al público y el banner de Cursor', undefined, 619, 1100),
      foto('cursor-manta/3', 'Agenda de los próximos eventos en la pantalla del meetup'),
    ],
  },
  {
    id: 'clerk-manta',
    name: 'Clerk Manta Meetup',
    kind: 'Meetup',
    org: 'Clerk y The Builders',
    when: '10 jul 2026',
    date: '2026-07-10',
    city: 'Manta',
    fotos: [
      foto('clerk-manta/1', 'Asistente frente a una pantalla con la presentación de Clerk', '50% 35%'),
      foto('clerk-manta/2', 'Mesa larga llena de laptops durante el taller'),
      foto('clerk-manta/3', 'Camisetas de Clerk enrolladas sobre la mesa'),
    ],
  },
  {
    id: 'aws-community-day',
    name: 'AWS Community Day Ecuador',
    kind: 'Conferencia',
    org: 'AWS User Group Ecuador',
    when: '5 sep 2026',
    date: '2026-09-05',
    city: 'Cuenca',
    venue: 'Universidad Politécnica Salesiana',
    site: 'https://day.awscommunity.ec/',
    fotos: [
      foto('aws-community-day/1', 'Marco con la bolsa del evento frente al fondo de AWS Community Day', '50% 100%'),
      foto('aws-community-day/2', 'Tablero y cartas de AWS BuilderCards sobre la mesa', '45% 50%'),
      foto('aws-community-day/3', 'Marco detrás de las letras gigantes de AWS Community Day Ecuador', '70% 50%', 1100, 825),
      foto('aws-community-day/4', 'Credencial de asistente de Marco sobre la bolsa del evento'),
      foto('aws-community-day/5', 'Letras gigantes de AWS Community Day Ecuador en el patio'),
    ],
  },
  {
    id: 'devfest-quito',
    name: 'DevFest Quito',
    kind: 'Conferencia',
    org: 'Google Developer Group Quito',
    when: '26 sep 2026',
    date: '2026-09-26',
    city: 'Quito',
    venue: 'Universidad San Francisco de Quito',
    site: 'https://gdg.community.dev/events/details/google-gdg-quito-presents-devfest-2026-innovating-together/',
    fotos: [
      foto('devfest-quito/1', 'Marco junto al logo de Google Developer Groups en el escenario del DevFest', '70% 62%'),
      foto('devfest-quito/2', 'Vaso del DevFest Quito 2026 frente al escenario'),
      foto('devfest-quito/3', 'Público en un aula durante una charla del DevFest'),
      foto('devfest-quito/4', 'Pulsera de GDG Quito para el DevFest 2026'),
    ],
  },
  {
    id: 'astra-meetup',
    name: 'Astra Commons: Manta',
    kind: 'Meetup',
    org: 'OpenAI Codex Community, The Builders y Club de IA ULEAM',
    when: '30 sep 2026',
    date: '2026-09-30',
    city: 'Manta',
    site: 'https://luma.com/emb3r6m0',
    fotos: [
      foto('astra-meetup/1', 'Marco junto al banner de bienvenida con el logo de OpenAI', '50% 45%'),
      foto('astra-meetup/2', 'Ponente con micrófono frente al público, bajo una pantalla', '40% 50%'),
      foto('astra-meetup/3', 'Asistentes en el local durante el encuentro'),
    ],
  },
];

/** Lo que muestra /eventos, en este orden. */
const orden = ['supabase-cursor', 'devfest-quito', 'aws-community-day', 'taws', 'astra-meetup', 'buildathon-manta', 'clerk-manta', 'buildathon-portoviejo', 'cursor-manta'];
const es = [
  ...hackatones.map((h) => ({ ...h, kind: 'Hackatón' as const })),
  ...asistidos.map((e) => ({ ...e, place: undefined, project: undefined })),
].sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
const en = es.map((e) => {
  const t = eventosEn[e.id];
  if (!t) return e;
  const { alts, official, ...textos } = t;
  return overlay(e, { ...textos, official: official ? { label: official } : undefined, fotos: alts.map((alt) => ({ alt })) });
});
export const eventos = (lang: Lang) => (lang === 'en' ? en : es);

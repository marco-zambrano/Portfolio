import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { agentKB, agentSuggestions, type AgentEntry } from '../../data/profile';

type Line = { id: number; kind: 'u' | 't' | 'a'; text: string };

/** Enruta una pregunta libre a una entrada de la base de conocimiento. */
function route(q: string): string | null {
  q = q.toLowerCase();
  if (/limpia|clear/.test(q)) return 'limpiar';
  if (/ayuda|help|comando/.test(q)) return 'ayuda';
  if (/experien|freelance|cliente|entre panas|rqb|hackat/.test(q)) return 'experiencia';
  if (/estudi|universidad|uleam|carrera|gradu|título|titulo/.test(q)) return 'estudios';
  if (/quien|quién|eres|marco|sobre/.test(q)) return 'quien';
  if (/caudal|hidro|infocaudales|bot de x|twitter/.test(q)) return 'bot';
  if (/proyect|ceish|financer|portafolio|trabajos/.test(q)) return 'proyectos';
  if (/docker|devops|ci|cd|deploy|infra|nginx|pipeline/.test(q)) return 'devops';
  if (/agente|ia|ai|llm|mcp|rag|bot|claude|openai/.test(q)) return 'agentes';
  if (/contact|correo|mail|contrat|trabajo|disponib|linkedin|cv/.test(q)) return 'contacto';
  if (/stack|react|front|tecnolog|typescript|herramient|usas/.test(q)) return 'stack';
  return null;
}

let nextId = 1;

/**
 * Terminal de un agente simulado: muestra "pensando…", la herramienta que
 * invoca y escribe la respuesta carácter a carácter. Sin conexión a un modelo.
 */
export default function AgentTerminal() {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, kind: 'a', text: 'Agente de Marco en línea. Escribe "ayuda" o elige una pregunta.' },
  ]);
  const [value, setValue] = useState('');
  const busy = useRef(false);
  const log = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);

  const push = (kind: Line['kind'], text: string) => {
    const id = nextId++;
    setLines((ls) => [...ls, { id, kind, text }]);
    return id;
  };
  const update = (id: number, text: string) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, text } : l)));
  const remove = (id: number) => setLines((ls) => ls.filter((l) => l.id !== id));

  const ask = useCallback(async (q: string) => {
    if (busy.current || !q.trim()) return;
    busy.current = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

    push('u', '› ' + q);
    const key = route(q);
    if (key === 'limpiar') {
      setLines([]);
      busy.current = false;
      return;
    }
    const r: AgentEntry = (key && agentKB[key]) || {
      tool: `buscar_en_memoria('${q.slice(0, 24)}')`,
      a: 'No tengo eso en memoria. Pregúntame por mi stack, proyectos, DevOps, agentes o contacto.',
    };

    const thinking = push('t', 'pensando…');
    await wait(450);
    if (r.tool) {
      update(thinking, 'herramienta → ' + r.tool);
      await wait(380);
    } else remove(thinking);

    const out = push('a', '');
    for (let i = 0; i < r.a.length; i += 2) {
      update(out, r.a.slice(0, i + 2));
      await wait(12);
    }
    busy.current = false;
  }, []);

  const onSubmit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const v = value;
    setValue('');
    ask(v);
  };

  return (
    <div className="term">
      <header>
        <i />
        <span>agente de Marco</span>
        <span className="term-tag">demo</span>
      </header>
      <div id="log" ref={log} aria-live="polite">
        {lines.map((l) => (
          <p key={l.id} className={l.kind}>
            {l.text}
          </p>
        ))}
      </div>
      <div className="sugs" id="sugs">
        {agentSuggestions.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form id="tf" autoComplete="off" onSubmit={onSubmit}>
        <label htmlFor="ti">›</label>
        <input
          id="ti"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Pregúntale algo, por ejemplo: ¿qué stack usas?"
          aria-label="Mensaje para el agente"
        />
      </form>
    </div>
  );
}

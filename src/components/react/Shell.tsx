import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { experiencia, profile, projects, skillsAll, sobreMi } from '../../data/profile';

/**
 * Una terminal de Linux de juguete, en el navegador. Tiene un sistema de
 * archivos armado con el contenido del portafolio (proyectos, experiencia,
 * habilidades) y los comandos de siempre: ls, cd, cat, tree, más unos
 * propios (socials, email, cv, gato). No ejecuta nada fuera de esta página.
 */

/* ------------------------------------------------------------ archivos */

type File = { kind: 'file'; body: string; href?: string };
type Dir = { kind: 'dir'; kids: Record<string, Node> };
type Node = File | Dir;

const file = (body: string, href?: string): File => ({ kind: 'file', body, href });
const dir = (kids: Record<string, Node>): Dir => ({ kind: 'dir', kids });
const plain = (html: string) => html.replace(/<[^>]+>/g, '');
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const socials = [
  ['github', profile.github],
  ['linkedin', profile.linkedin],
  ['instagram', profile.instagram],
  ['whatsapp', profile.whatsapp],
].filter((s): s is [string, string] => !!s[1]);

const ROOT = dir({
  'sobre-mi.txt': file([sobreMi.lead, '', ...sobreMi.lines.map(plain)].join('\n\n')),
  proyectos: dir(
    Object.fromEntries(
      projects.map((p) => [
        `${p.slug}.md`,
        file(
          [
            `# ${p.name}`,
            p.hook,
            '',
            `contexto  ${p.context}${p.award ? ` · ${p.award}` : ''}`,
            p.year ? `año       ${p.year}` : null,
            `rol       ${p.role}`,
            `stack     ${p.stack.join(', ')}`,
            '',
            p.summary,
            p.links?.repo ? `\nrepo      ${p.links.repo}` : null,
            p.links?.demo ? `sitio     ${p.links.demo}` : null,
          ]
            .filter((l) => l !== null)
            .join('\n'),
          p.links?.demo ?? p.links?.repo,
        ),
      ]),
    ),
  ),
  experiencia: dir(
    Object.fromEntries(
      experiencia.items.map((e) => [
        `${slug(e.org)}.txt`,
        file([`${e.org}`, `${e.role} · ${e.period}`, '', e.summary, '', ...e.points.map((x) => `· ${x}`)].join('\n')),
      ]),
    ),
  ),
  habilidades: dir(
    Object.fromEntries(skillsAll.map((g) => [`${g.id}.txt`, file([g.title, g.lede, '', g.items.join(' · ')].join('\n'))])),
  ),
  'contacto.txt': file([`correo     ${profile.email}`, ...socials.map(([n, u]) => `${n.padEnd(10)} ${u}`)].join('\n')),
  ...(profile.cv ? { 'cv.pdf': file('', profile.cv) } : {}),
  '.secreto': file('Bien visto: los archivos que empiezan con punto no salen en un ls normal.\nComo premio, un reto: escribe gato y gánale a la máquina. (Spoiler: no se puede.)'),
});

const HOME = ['home', 'visitante'];

function resolve(cwd: string[], arg = ''): string[] | null {
  let parts = arg.startsWith('/') ? [] : arg.startsWith('~') ? [...HOME] : [...cwd];
  for (const seg of arg.replace(/^~/, '').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts;
}
function nodeAt(path: string[]): Node | null {
  if (path.length < 2) return path.length === 0 || (path[0] === 'home' && path.length === 1) ? dir({ visitante: ROOT }) : null;
  if (path[0] !== 'home' || path[1] !== 'visitante') return null;
  let n: Node = ROOT;
  for (const seg of path.slice(2)) {
    if (n.kind !== 'dir' || !n.kids[seg]) return null;
    n = n.kids[seg];
  }
  return n;
}
const pretty = (path: string[]) => {
  const s = '/' + path.join('/');
  return s.startsWith('/home/visitante') ? '~' + s.slice('/home/visitante'.length) : s;
};

/* ---------------------------------------------------------------- gato */

type Cell = 'X' | 'O' | null;
const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = (b: Cell[]) => {
  for (const [a, c, d] of WINS) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a]!, line: [a, c, d] };
  return null;
};
/** Minimax completo: la máquina nunca pierde. */
function best(b: Cell[]): number {
  let bestScore = -Infinity;
  let move = -1;
  const score = (bb: Cell[], turn: 'X' | 'O', depth: number): number => {
    const w = winner(bb);
    if (w) return w.who === 'O' ? 10 - depth : depth - 10;
    if (bb.every(Boolean)) return 0;
    let s = turn === 'O' ? -Infinity : Infinity;
    bb.forEach((c, i) => {
      if (c) return;
      bb[i] = turn;
      const v = score(bb, turn === 'O' ? 'X' : 'O', depth + 1);
      bb[i] = null;
      s = turn === 'O' ? Math.max(s, v) : Math.min(s, v);
    });
    return s;
  };
  b.forEach((c, i) => {
    if (c) return;
    b[i] = 'O';
    const v = score(b, 'X', 1);
    b[i] = null;
    if (v > bestScore) [bestScore, move] = [v, i];
  });
  return move;
}

/* ------------------------------------------------------------ terminal */

type Entry = { id: number; node: ReactNode };
let uid = 1;

const COMMANDS: [string, string][] = [
  ['help', 'esta lista'],
  ['ls', 'lista archivos (ls -a muestra los ocultos)'],
  ['cd', 'cambia de carpeta: cd proyectos, cd ..'],
  ['cat', 'lee un archivo: cat sobre-mi.txt'],
  ['tree', 'todo el árbol de carpetas'],
  ['open', 'abre el enlace de un archivo: open cv.pdf'],
  ['socials', 'dónde encontrarme'],
  ['email', 'copia mi correo'],
  ['cv', 'descarga mi CV'],
  ['neofetch', 'la ficha del sistema'],
  ['gato', 'tres en raya contra la máquina'],
  ['clear', 'limpia la pantalla'],
];
const EXTRA = ['pwd', 'whoami', 'echo', 'date', 'history', 'uname', 'sudo', 'rm', 'exit', 'salir'];

export default function Shell() {
  const [log, setLog] = useState<Entry[]>([]);
  const [cwd, setCwd] = useState<string[]>([...HOME]);
  const [value, setValue] = useState('');
  const [board, setBoard] = useState<Cell[] | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const hist = useRef<string[]>([]);
  const hi = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  const print = useCallback((...nodes: ReactNode[]) => {
    setLog((l) => [...l, ...nodes.map((node) => ({ id: uid++, node }))]);
  }, []);

  useLayoutEffect(() => {
    const s = screen.current;
    if (s) s.scrollTop = s.scrollHeight;
  }, [log, board]);

  const Run = ({ c, children }: { c: string; children?: ReactNode }) => (
    <button type="button" className="sh-cmd" onClick={() => run(c)}>
      {children ?? c}
    </button>
  );

  const prompt = (path: string[]) => (
    <span className="sh-ps">
      <b>visitante@mz</b>:<i>{pretty(path)}</i>$
    </span>
  );

  const ls = (path: string[], all: boolean) => {
    const n = nodeAt(path);
    if (!n) return print(<span className="sh-err">ls: no existe {pretty(path)}</span>);
    if (n.kind === 'file') return print(path[path.length - 1]);
    const names = Object.keys(n.kids).filter((k) => all || !k.startsWith('.'));
    print(
      <span className="sh-ls">
        {names.map((k) =>
          n.kids[k].kind === 'dir' ? (
            <Run key={k} c={`cd ${pretty([...path, k])}`}>
              <span className="sh-dir">{k}/</span>
            </Run>
          ) : (
            <Run key={k} c={`cat ${pretty([...path, k])}`}>
              {k}
            </Run>
          ),
        )}
      </span>,
    );
  };

  const tree = () => {
    const lines: string[] = ['~'];
    const walk = (d: Dir, pad: string) => {
      const ks = Object.keys(d.kids).filter((k) => !k.startsWith('.'));
      ks.forEach((k, i) => {
        const last = i === ks.length - 1;
        const n = d.kids[k];
        lines.push(`${pad}${last ? '└── ' : '├── '}${k}${n.kind === 'dir' ? '/' : ''}`);
        if (n.kind === 'dir') walk(n, pad + (last ? '    ' : '│   '));
      });
    };
    walk(ROOT, '');
    print(<span className="sh-pre">{lines.join('\n')}</span>);
  };

  const copyEmail = async () => {
    print(
      <a href={`mailto:${profile.email}`} className="sh-link">
        {profile.email}
      </a>,
    );
    try {
      await navigator.clipboard.writeText(profile.email);
      print(<span className="sh-ok">copiado al portapapeles.</span>);
    } catch {
      print(<span className="sh-dim">no pude copiarlo: usa el enlace de arriba.</span>);
    }
  };

  const drawBoard = (b: Cell[]) => {
    busyRef.current = false;
    setBusy(false);
    setBoard([...b]);
  };

  /** Pausa entre tu jugada y la de la máquina, y antes del resultado. */
  const THINK = 750;
  const SETTLE = 650;

  const end = (nb: Cell[]) => {
    // Si la partida se canceló mientras tanto, no hay nada que anunciar
    if (boardRef.current !== nb) return;
    const w = winner(nb);
    const msg = w?.who === 'O' ? 'gana la máquina.' : w ? 'ganaste. Esto no debería pasar.' : 'empate. Es lo mejor que se puede hacer.';
    print(
      <span className="sh-pre">
        <Board b={nb} line={w?.line} still />
        <span className={w?.who === 'O' ? 'sh-err' : 'sh-ok'}>{msg}</span>
        {'\n'}
        <span className="sh-dim">escribe </span>
        <Run c="gato" />
        <span className="sh-dim"> para otra ronda.</span>
      </span>,
    );
    setBoard(null);
  };

  const over = (b: Cell[]) => !!winner(b) || b.every(Boolean);

  const play = (i: number) => {
    const b = boardRef.current;
    if (!b || busyRef.current || b[i] || over(b)) return;
    const nb = [...b];
    nb[i] = 'X';
    boardRef.current = nb;
    setBoard(nb);
    if (over(nb)) return void setTimeout(() => end(nb), SETTLE);
    // Turno de la máquina: piensa un momento y después escribe su O
    busyRef.current = true;
    setBusy(true);
    setTimeout(() => {
      busyRef.current = false;
      setBusy(false);
      if (boardRef.current !== nb) return;
      const mb = [...nb];
      mb[best(mb)] = 'O';
      boardRef.current = mb;
      setBoard(mb);
      if (over(mb)) setTimeout(() => end(mb), SETTLE);
    }, THINK);
  };

  const run = useCallback(
    (raw: string) => {
      const line = raw.trim();
      setValue('');
      print(
        <span>
          {prompt(cwdRef.current)} <span className="sh-in">{line}</span>
        </span>,
      );
      if (!line) return;
      hist.current.push(line);
      hi.current = -1;

      // Mientras hay partida, los números juegan
      if (boardRef.current) {
        if (/^[1-9]$/.test(line)) return play(Number(line) - 1);
        setBoard(null);
        if (/^(quit|salir|q)$/.test(line)) return print(<span className="sh-dim">partida cancelada.</span>);
        // Cualquier otro comando deja la partida y se ejecuta igual
        if (line !== 'clear') print(<span className="sh-dim">partida cancelada.</span>);
      }

      const [cmd, ...args] = line.split(/\s+/);
      const flags = args.filter((a) => a.startsWith('-'));
      const rest = args.filter((a) => !a.startsWith('-'));
      const here = cwdRef.current;

      switch (cmd.toLowerCase()) {
        case 'help':
        case 'ayuda':
          return print(
            <span className="sh-help">
              {COMMANDS.map(([c, d]) => (
                <span key={c}>
                  <Run c={c} />
                  <span className="sh-dim">{d}</span>
                </span>
              ))}
            </span>,
            <span className="sh-dim">hay más. siempre hay más.</span>,
          );
        case 'ls':
          return ls(resolve(here, rest[0])!, flags.some((f) => f.includes('a')));
        case 'cd': {
          const p = resolve(here, rest[0] ?? '~')!;
          const n = nodeAt(p);
          if (!n) return print(<span className="sh-err">cd: no existe: {rest[0]}</span>);
          if (n.kind !== 'dir') return print(<span className="sh-err">cd: no es una carpeta: {rest[0]}</span>);
          return setCwd(p);
        }
        case 'pwd':
          return print('/' + here.join('/'));
        case 'cat':
        case 'less':
        case 'more': {
          if (!rest[0]) return print(<span className="sh-err">cat: falta el nombre del archivo</span>);
          const n = nodeAt(resolve(here, rest[0])!);
          if (!n) return print(<span className="sh-err">cat: no existe: {rest[0]}</span>);
          if (n.kind === 'dir') return print(<span className="sh-err">cat: {rest[0]} es una carpeta. Prueba ls {rest[0]}</span>);
          if (!n.body)
            return print(
              <span className="sh-dim">
                archivo binario. Prueba <Run c={`open ${rest[0]}`} />
              </span>,
            );
          return print(
            <span className="sh-pre">{n.body}</span>,
            ...(n.href ? [<span className="sh-dim">tiene enlace: <Run c={`open ${rest[0]}`} /></span>] : []),
          );
        }
        case 'open':
        case 'xdg-open': {
          const n = rest[0] ? nodeAt(resolve(here, rest[0])!) : null;
          if (!n || n.kind !== 'file' || !n.href) return print(<span className="sh-err">open: no hay enlace para {rest[0] ?? '(nada)'}</span>);
          window.open(n.href, '_blank', 'noopener');
          return print(<span className="sh-ok">abriendo {n.href}</span>);
        }
        case 'tree':
          return tree();
        case 'socials':
        case 'redes':
          return print(
            <span className="sh-ls sh-col">
              {socials.map(([n, u]) => (
                <a key={n} className="sh-link" href={u} target="_blank" rel="noopener">
                  {n}
                </a>
              ))}
            </span>,
          );
        case 'email':
        case 'correo':
          copyEmail();
          return;
        case 'cv':
          if (!profile.cv) return print(<span className="sh-dim">el CV todavía no está publicado.</span>);
          return print(
            <a className="sh-link" href={profile.cv} download>
              descargar {profile.cv.slice(1)}
            </a>,
          );
        case 'whoami':
          return print('visitante. El dueño de esta máquina es Marco Zambrano: frontend, DevOps y agentes de IA.');
        case 'neofetch':
        case 'fastfetch':
          return print(
            <span className="sh-fetch">
              <span className="sh-pre sh-logo">{'█▀▄▀█ ▀▀█\n█ ▀ █ ▄▀ \n▀   ▀ ▀▀▀'}</span>
              <span className="sh-pre">
                <b className="sh-acc">visitante@mz</b>
                {'\n'}
                {[
                  ['os', 'MZ Linux, núcleo 6.371'],
                  ['host', `${profile.firstName} ${profile.lastName}`],
                  ['ubicación', sobreMi.location.city],
                  ['estudios', `${sobreMi.education.title}, ${sobreMi.education.when.toLowerCase()}`],
                  ['shell', 'msh 1.0'],
                  ['proyectos', String(projects.length)],
                  ['stack', `${skillsAll.reduce((n, g) => n + g.items.length, 0)} tecnologías`],
                ]
                  .map(([k, v]) => `${k.padEnd(10)} ${v}`)
                  .join('\n')}
              </span>
            </span>,
          );
        case 'gato':
        case 'tictactoe': {
          const b: Cell[] = Array(9).fill(null);
          print(<span className="sh-dim">eres X y empiezas tú. toca una casilla. salir para dejarlo.</span>);
          return drawBoard(b);
        }
        case 'clear':
          setLog([]);
          setBoard(null);
          return;
        case 'history':
          return print(<span className="sh-pre">{hist.current.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join('\n')}</span>);
        case 'echo':
          return print(args.join(' '));
        case 'date':
          return print(new Date().toLocaleString('es-EC', { dateStyle: 'full', timeStyle: 'short' }));
        case 'uname':
          return print(flags.length ? 'MZ-Linux mz 6.371.0-nucleo #1 SMP x86_64 GNU/Linux' : 'MZ-Linux');
        case 'sudo':
          return print(<span className="sh-err">visitante no está en el archivo sudoers. Este incidente será reportado (a nadie).</span>);
        case 'rm':
        case 'mv':
        case 'touch':
        case 'mkdir':
          return print(<span className="sh-err">{cmd}: sistema de solo lectura. Aquí solo se mira.</span>);
        case 'exit':
        case 'salir':
          return print(<span className="sh-dim">no hay salida. Solo más profundidad.</span>);
        default:
          return print(
            <span>
              <span className="sh-err">{cmd}: comando no encontrado. </span>
              <span className="sh-dim">Escribe </span>
              <Run c="help" />
            </span>,
          );
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // run se crea una sola vez: lee cwd y el tablero por referencia
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;
  const boardRef = useRef(board);
  boardRef.current = board;

  useEffect(() => {
    print(
      <span className="sh-dim">
        Hola, esta es la terminal de Marco. Escribe un comando y presiona Enter, o usa los botones de abajo.
      </span>,
    );
  }, [print]);

  const complete = () => {
    const parts = value.split(/\s+/);
    const last = parts[parts.length - 1];
    let options: string[];
    if (parts.length === 1) options = [...COMMANDS.map((c) => c[0]), ...EXTRA].filter((c) => c.startsWith(last));
    else {
      const slash = last.lastIndexOf('/');
      const base = slash >= 0 ? last.slice(0, slash + 1) : '';
      const n = nodeAt(resolve(cwd, base || '.')!);
      if (!n || n.kind !== 'dir') return;
      options = Object.keys(n.kids)
        .filter((k) => k.startsWith(last.slice(slash + 1)) && (last.slice(slash + 1).startsWith('.') || !k.startsWith('.')))
        .map((k) => base + k + (n.kids[k].kind === 'dir' ? '/' : ''));
    }
    if (options.length === 1) setValue([...parts.slice(0, -1), options[0]].join(' ') + (options[0].endsWith('/') ? '' : ' '));
    else if (options.length > 1) print(<span className="sh-dim">{options.join('   ')}</span>);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = hist.current;
    if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      hi.current = hi.current < 0 ? h.length - 1 : Math.max(0, hi.current - 1);
      setValue(h[hi.current]);
    } else if (e.key === 'ArrowDown' && hi.current >= 0) {
      e.preventDefault();
      hi.current = hi.current + 1 >= h.length ? -1 : hi.current + 1;
      setValue(hi.current < 0 ? '' : h[hi.current]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLog([]);
    }
  };

  const focus = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('a,button') || getSelection()?.toString()) return;
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div className="sh">
      <header className="sh-bar">
        <span className="sh-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>visitante@mz: {pretty(cwd)}</span>
        <span className="sh-tag">msh</span>
      </header>
      <div className="sh-screen" ref={screen} onClick={focus} data-lenis-prevent role="log" aria-live="polite" aria-label="Salida de la terminal">
        {log.map((l) => (
          <div className="sh-line" key={l.id}>
            {l.node}
          </div>
        ))}
        {board && (
          <div className="sh-line">
            <Board b={board} onPick={busy ? undefined : play} />
            <span className={`sh-turn${busy ? ' is-busy' : ''}`}>{busy ? 'la máquina piensa' : 'tu turno'}</span>
          </div>
        )}
        <form
          className="sh-row"
          onSubmit={(e) => {
            e.preventDefault();
            run(value);
          }}
        >
          <label htmlFor="sh-in">{prompt(cwd)}</label>
          <input
            id="sh-in"
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            placeholder={board ? 'toca una casilla' : 'escribe un comando'}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </form>
      </div>
      <footer className="sh-keys">
        {['help', 'ls', 'socials', 'email', 'gato'].map((c) => (
          <button key={c} type="button" onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </footer>
    </div>
  );
}

/** La marca se dibuja trazo a trazo, como escrita a mano. still: sin animación. */
function Mark({ c }: { c: 'X' | 'O' }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {c === 'X' ? (
        <>
          <path d="M4 4 16 16" pathLength={1} />
          <path d="M16 4 4 16" pathLength={1} style={{ animationDelay: '.14s' }} />
        </>
      ) : (
        <circle cx="10" cy="10" r="6.5" pathLength={1} transform="rotate(-90 10 10)" />
      )}
    </svg>
  );
}

function Board({ b, line, onPick, still }: { b: Cell[]; line?: number[]; onPick?: (i: number) => void; still?: boolean }) {
  return (
    <span className={`sh-board${still ? ' is-still' : ''}`} role="group" aria-label="Tablero de tres en raya">
      {b.map((c, i) => (
        <button
          key={i}
          type="button"
          className={`${c === 'O' ? 'o' : ''} ${line?.includes(i) ? 'w' : ''}`}
          disabled={!onPick || !!c}
          onClick={() => onPick?.(i)}
          aria-label={c ? `Casilla ${i + 1}: ${c}` : `Casilla ${i + 1}, libre`}
        >
          {c ? <Mark c={c} /> : <span className="dot" aria-hidden="true" />}
        </button>
      ))}
    </span>
  );
}

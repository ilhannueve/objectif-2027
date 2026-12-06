/** Petits constructeurs pour rédiger les cours en TypeScript (compilés en JSON). */
import type { Block, Exercise, Page, Session } from '../src/core/schema';

type In<T> = T extends { type: infer K } ? Omit<T, 'type'> & { type?: K } : never;

export const h = (text: string): Block => ({ type: 'heading', text });
export const p = (text: string): Block => ({ type: 'paragraph', text });
export const ul = (...items: string[]): Block => ({ type: 'list', ordered: false, items });
export const ol = (...items: string[]): Block => ({ type: 'list', ordered: true, items });
export const def = (term: string, text: string, notion?: string): Block => ({ type: 'definition', term, text, ...(notion ? { notion } : {}) });
export const info = (text: string, title?: string): Block => ({ type: 'callout', variant: 'info', text, ...(title ? { title } : {}) });
export const tip = (text: string, title?: string): Block => ({ type: 'callout', variant: 'tip', text, ...(title ? { title } : {}) });
export const warn = (text: string, title?: string): Block => ({ type: 'callout', variant: 'warning', text, ...(title ? { title } : {}) });
export const exam = (text: string, title?: string): Block => ({ type: 'callout', variant: 'exam', text, ...(title ? { title } : {}) });
export const pro = (text: string, title?: string): Block => ({ type: 'callout', variant: 'pro', text, ...(title ? { title } : {}) });
export const method = (text: string, title?: string): Block => ({ type: 'callout', variant: 'method', text, ...(title ? { title } : {}) });
export const ex = (text: string, title?: string): Block => ({ type: 'example', text, ...(title ? { title } : {}) });
export const formula = (expr: string, explanation?: string): Block => ({ type: 'formula', expr, ...(explanation ? { explanation } : {}) });
export const table = (headers: string[], rows: string[][], caption?: string): Block => ({ type: 'table', headers, rows, ...(caption ? { caption } : {}) });
export const timeline = (events: { date: string; label: string; text?: string }[], title?: string): Block => ({ type: 'timeline', events, ...(title ? { title } : {}) });
export const mindmap = (center: string, branches: { label: string; children: string[] }[]): Block => ({ type: 'mindmap', center, branches });
export const flow = (steps: { label: string; text?: string }[], title?: string): Block => ({ type: 'flow', steps, ...(title ? { title } : {}) });
export const pyramid = (levels: { label: string; text?: string }[], title?: string): Block => ({ type: 'pyramid', levels, ...(title ? { title } : {}) });
export const chart = (c: Omit<Extract<Block, { type: 'chart' }>, 'type'>): Block => ({ type: 'chart', ...c });
export const author = (name: string, idea: string, o: { dates?: string; work?: string; subjects?: string[] } = {}): Block => ({ type: 'author', name, idea, subjects: o.subjects ?? [], ...(o.dates ? { dates: o.dates } : {}), ...(o.work ? { work: o.work } : {}) });
export const juris = (name: string, principle: string, verified = true): Block => ({ type: 'case', name, principle, verified });
export const figure = (label: string, value: string, source: string, year?: string, verified = false): Block => ({ type: 'keyfigure', label, value, source, verified, ...(year ? { year } : {}) });
export const arg = (thesis: string, args: string[], examples: string[] = []): Block => ({ type: 'argument', thesis, arguments: args, examples });
export const gpt = (prompt: string): Block => ({ type: 'chatgpt', prompt });
export const dialogue = (lines: { speaker?: string; ar?: string; latin: string; fr: string }[], title?: string): Block => ({ type: 'dialogue', lang: 'ar-MA', lines, ...(title ? { title } : {}) });

const base = { notions: [] as string[], difficulty: 2, points: 1 };
export const X = {
  mcq: (id: string, notions: string[], question: string, options: string[], correct: number | number[], explanation: string, difficulty = 2): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty, type: 'mcq', question, options, correct: Array.isArray(correct) ? correct : [correct], multiple: Array.isArray(correct), explanation },
  }),
  tf: (id: string, notions: string[], statement: string, answer: boolean, explanation: string, difficulty = 1): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty, type: 'truefalse', statement, answer, explanation },
  }),
  fill: (id: string, notions: string[], text: string, explanation: string, instructions?: string, difficulty = 2): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty, type: 'fill', text, explanation, ...(instructions ? { instructions } : {}) },
  }),
  match: (id: string, notions: string[], pairs: [string, string][], explanation: string, instructions?: string, difficulty = 2): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty, type: 'match', pairs: pairs.map(([left, right]) => ({ left, right })), explanation, ...(instructions ? { instructions } : {}) },
  }),
  order: (id: string, notions: string[], instructions: string, items: string[], explanation: string, difficulty = 2): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty, type: 'order', instructions, items, explanation },
  }),
  num: (id: string, notions: string[], question: string, answer: number, explanation: string, o: { tolerance?: number; unit?: string; difficulty?: number } = {}): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty: o.difficulty ?? 2, type: 'numeric', question, answer, tolerance: o.tolerance ?? 0, explanation, ...(o.unit ? { unit: o.unit } : {}) },
  }),
  open: (id: string, notions: string[], prompt: string, o: { kind?: Extract<Exercise, { type: 'open' }>['kind']; guidance?: string; modelAnswer?: string; document?: string; minutes?: number; difficulty?: number } = {}): Block => ({
    type: 'exercise',
    exercise: {
      ...base,
      id,
      notions,
      difficulty: o.difficulty ?? 2,
      type: 'open',
      kind: o.kind ?? 'question',
      prompt,
      ...(o.guidance ? { guidance: o.guidance } : {}),
      ...(o.modelAnswer ? { modelAnswer: o.modelAnswer } : {}),
      ...(o.document ? { document: o.document } : {}),
      ...(o.minutes ? { expectedMinutes: o.minutes } : {}),
    },
  }),
  card: (id: string, notions: string[], front: string, back: string): Block => ({
    type: 'exercise',
    exercise: { ...base, id, notions, difficulty: 1, type: 'flashcard', front, back },
  }),
};

export const page = (id: string, title: string, kind: Page['kind'], durationMin: number, blocks: Block[], timedExam = false): Page => ({ id, title, kind, durationMin, timedExam, blocks });

export type SessionIn = Omit<Session, 'order' | 'optional' | 'prerequisites' | 'status' | 'version' | 'sources' | 'exams' | 'notions'> &
  Partial<Pick<Session, 'order' | 'optional' | 'prerequisites' | 'status' | 'version' | 'sources' | 'exams' | 'notions'>>;

export function session(s: SessionIn): Session {
  return { order: 1, optional: false, prerequisites: [], status: 'provisoire', version: 1, sources: [], exams: [], notions: [], ...s };
}

export type _In<T> = In<T>;

/**
 * Rattache chaque exercice au chapitre de révision de sa page : par défaut le titre de la page
 * pour les pages dont l'identifiant commence par « ch », sinon le chapitre indiqué dans `extra`.
 */
export function withPageChapters(s: Session, extra: Record<string, string> = {}): Session {
  return {
    ...s,
    pages: s.pages.map((pg) => {
      const chapter = extra[pg.id] ?? (pg.id.startsWith('ch') ? pg.title : undefined);
      if (!chapter) return pg;
      return { ...pg, blocks: pg.blocks.map((b) => (b.type === 'exercise' && !b.exercise.chapter ? { ...b, exercise: { ...b.exercise, chapter } } : b)) };
    }),
  };
}

/**
 * Complète un cours par un autre cours de la même matière, sans rien perdre :
 * les pages « chN » communes sont fusionnées (le contenu complémentaire est ajouté sous un intertitre),
 * les pages propres au cours complémentaire sont insérées (`before` en tête, les autres après le dernier chapitre ou en fin).
 */
export function completeCourse(main: Session, extra: Session, o: { before?: string[]; heading?: string } = {}): Session {
  const heading = o.heading ?? 'Pour compléter : synthèse, exemple et QRC type';
  const mainIds = new Set(main.pages.map((pg) => pg.id));
  const byId = new Map(extra.pages.map((pg) => [pg.id, pg]));
  const merged = main.pages.map((pg) => {
    const add = byId.get(pg.id);
    return add ? { ...pg, durationMin: pg.durationMin + add.durationMin, blocks: [...pg.blocks, h(heading), ...add.blocks] } : pg;
  });
  const before = extra.pages.filter((pg) => !mainIds.has(pg.id) && (o.before ?? []).includes(pg.id));
  const newChapters = extra.pages.filter((pg) => !mainIds.has(pg.id) && pg.id.startsWith('ch'));
  const after = extra.pages.filter((pg) => !mainIds.has(pg.id) && !pg.id.startsWith('ch') && !(o.before ?? []).includes(pg.id));
  const lastCh = merged.reduce((k, pg, i) => (pg.id.startsWith('ch') ? i : k), merged.length - 1);
  const pages = [...before, ...merged.slice(0, lastCh + 1), ...newChapters, ...merged.slice(lastCh + 1), ...after];
  const seen = new Set<string>();
  const sources = [...main.sources, ...extra.sources].filter((s) => (seen.has(s.label) ? false : (seen.add(s.label), true)));
  return { ...main, pages, sources, durationMin: pages.reduce((a, pg) => a + pg.durationMin, 0) };
}

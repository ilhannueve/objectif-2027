/** Correction automatique des exercices fermés. Les réponses ouvertes ne sont JAMAIS notées automatiquement. */
import type { Exercise } from './schema';

export interface GradeResult {
  correct: boolean | null;
  score: number | null;
  /** détail par élément (trous, paires, positions) */
  details?: boolean[];
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.;:!?]+$/g, '')
    .trim();
}

/** Extrait les trous d'un texte « [[a|b]] » */
export function parseFill(text: string): { parts: string[]; blanks: string[][] } {
  const parts: string[] = [];
  const blanks: string[][] = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    parts.push(text.slice(last, m.index));
    blanks.push(m[1].split('|').map((x) => x.trim()));
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return { parts, blanks };
}

export function parseNumber(input: string): number | null {
  const cleaned = input.replace(/\s/g, '').replace(',', '.').replace(/[%€]/g, '');
  if (cleaned === '' || cleaned === '-') return null;
  if (/^-?\d+\/\d+$/.test(cleaned)) {
    const [a, b] = cleaned.split('/').map(Number);
    return b === 0 ? null : a / b;
  }
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function grade(ex: Exercise, answer: unknown): GradeResult {
  switch (ex.type) {
    case 'mcq': {
      const chosen = new Set((answer as number[]) || []);
      const good = new Set(ex.correct);
      const ok = chosen.size === good.size && [...good].every((i) => chosen.has(i));
      if (!ex.multiple) return { correct: ok, score: ok ? 1 : 0 };
      // score partiel : bonnes cochées - mauvaises cochées
      let pts = 0;
      chosen.forEach((i) => (pts += good.has(i) ? 1 : -1));
      return { correct: ok, score: Math.max(0, pts / good.size) };
    }
    case 'truefalse': {
      const ok = answer === ex.answer;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'fill': {
      const { blanks } = parseFill(ex.text);
      const given = (answer as string[]) || [];
      const details = blanks.map((alts, i) => alts.some((a) => normalize(a) === normalize(given[i] || '')));
      const n = details.filter(Boolean).length;
      return { correct: n === blanks.length, score: blanks.length ? n / blanks.length : 0, details };
    }
    case 'match': {
      // answer: index de la colonne de droite choisi pour chaque élément de gauche
      const given = (answer as (number | null)[]) || [];
      const details = ex.pairs.map((_, i) => given[i] === i);
      const n = details.filter(Boolean).length;
      return { correct: n === ex.pairs.length, score: n / ex.pairs.length, details };
    }
    case 'order': {
      // answer: liste des éléments dans l'ordre proposé par l'utilisateur
      const given = (answer as string[]) || [];
      const details = ex.items.map((it, i) => given[i] === it);
      const n = details.filter(Boolean).length;
      return { correct: n === ex.items.length, score: n / ex.items.length, details };
    }
    case 'numeric': {
      const v = typeof answer === 'number' ? answer : parseNumber(String(answer ?? ''));
      if (v === null) return { correct: false, score: 0 };
      const tol = Math.max(ex.tolerance, 1e-9);
      const ok = Math.abs(v - ex.answer) <= tol;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'flashcard': {
      // auto-évaluation : answer = 'su' | 'hesitant' | 'pas-su'
      const map: Record<string, number> = { su: 1, hesitant: 0.5, 'pas-su': 0 };
      const s = map[String(answer)] ?? 0;
      return { correct: s === 1, score: s };
    }
    case 'open':
      return { correct: null, score: null };
  }
}

/** Mélange déterministe (seed) pour que l'ordre ne change pas à chaque rendu. */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  // éviter de présenter l'ordre correct tel quel
  if (out.length > 1 && out.every((x, i) => x === arr[i])) out.push(out.shift()!);
  return out;
}

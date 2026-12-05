/**
 * Banque d'exercices unifiée (séances + bibliothèque), sessions d'entraînement aléatoires,
 * flashcards à répétition espacée et identification des lacunes. Aucune IA : uniquement
 * des règles explicites sur les réponses enregistrées.
 */
import type { Attempt, CardState, Exercise, LibraryItems, Progress, Session } from './schema';
import { NOTION_INDEX, notionName, CURRICULUM } from '../content';
import { DAY_MS, dayKey, startOfDay } from './dates';

export interface BankItem {
  ex: Exercise;
  subject: string;
  chapter: string | null;
  keywords: string[];
  origin: string;
  sessionId: string | null;
}

const chapterName = (id: string | undefined | null) => {
  if (!id) return null;
  for (const s of CURRICULUM.subjects) for (const c of s.chapters) if (c.id === id) return c.name;
  return id;
};

export function buildBank(sessions: Session[], lib: LibraryItems): BankItem[] {
  const out: BankItem[] = [];
  for (const s of sessions)
    for (const p of s.pages)
      for (const b of p.blocks)
        if (b.type === 'exercise' && b.exercise.type !== 'open' && b.exercise.type !== 'flashcard') {
          const n0 = NOTION_INDEX.get(b.exercise.notions[0] || '');
          out.push({ ex: b.exercise, subject: s.subject, chapter: b.exercise.chapter || (chapterName(n0?.chapter) ?? null), keywords: b.exercise.notions.map(notionName), origin: s.title, sessionId: s.id });
        }
  for (const q of lib.questions) {
    if (q.type === 'open' || q.type === 'flashcard') continue;
    out.push({ ex: q as Exercise, subject: q.subject, chapter: q.chapter, keywords: q.keywords.length ? q.keywords : q.notions.map(notionName), origin: 'Bibliothèque', sessionId: null });
  }
  for (const d of lib.dossiers) for (const e of d.exercises) out.push({ ex: e, subject: d.subject, chapter: d.title, keywords: e.notions.map(notionName), origin: `Dossier : ${d.title}`, sessionId: null });
  return out;
}

export interface PracticeFilter {
  subject?: string;
  chapter?: string;
  keyword?: string;
  difficulty?: number;
  type?: Exercise['type'];
  onlyFailed?: boolean;
}

export function filterBank(bank: BankItem[], f: PracticeFilter, p: Progress): BankItem[] {
  const failed = failedIds(p);
  return bank.filter(
    (b) =>
      (!f.subject || b.subject === f.subject) &&
      (!f.chapter || b.chapter === f.chapter) &&
      (!f.keyword || b.keywords.includes(f.keyword)) &&
      (!f.difficulty || b.ex.difficulty === f.difficulty) &&
      (!f.type || b.ex.type === f.type) &&
      (!f.onlyFailed || failed.has(b.ex.id)),
  );
}

/** Tirage aléatoire différent à chaque session, en favorisant les questions ratées et jamais vues. */
export function drawSession(items: BankItem[], n: number, p: Progress, rnd: () => number = Math.random): BankItem[] {
  const last = lastAttempts(p);
  const weighted = items.map((it) => {
    const a = last.get(it.ex.id);
    let w = 1;
    if (!a) w = 1.6;
    else if (a.correct === false) w = 3;
    else if (Date.now() - a.at < 2 * DAY_MS) w = 0.4;
    return { it, key: Math.pow(rnd(), 1 / w) };
  });
  return weighted.sort((a, b) => b.key - a.key).slice(0, n).map((x) => x.it);
}

export function lastAttempts(p: Progress): Map<string, Attempt> {
  const m = new Map<string, Attempt>();
  for (const a of p.attempts) if (a.score !== null) m.set(a.exerciseId, a);
  return m;
}

function failedIds(p: Progress): Set<string> {
  const s = new Set<string>();
  for (const [id, a] of lastAttempts(p)) if (a.correct === false) s.add(id);
  return s;
}

/* ---------------- Statistiques et lacunes ---------------- */

export interface Stat { key: string; n: number; ok: number; errors: number; rate: number; days: number; recentErrors: number; points: number; maxPoints: number }
export interface Gap extends Stat { kind: 'notion' | 'chapitre' | 'matiere'; persistent: boolean; message: string }

function emptyStat(key: string): Stat {
  return { key, n: 0, ok: 0, errors: 0, rate: 0, days: 0, recentErrors: 0, points: 0, maxPoints: 0 };
}

/** Agrège les tentatives (hors réponses ouvertes) par notion/mot-clé, chapitre, matière et type. */
export function aggregate(p: Progress, bank: BankItem[]) {
  const meta = new Map(bank.map((b) => [b.ex.id, b]));
  const by = { notion: new Map<string, Stat & { daysSet: Set<string>; seq: boolean[] }>(), chapitre: new Map<string, Stat & { daysSet: Set<string>; seq: boolean[] }>(), matiere: new Map<string, Stat & { daysSet: Set<string>; seq: boolean[] }>(), type: new Map<string, Stat & { daysSet: Set<string>; seq: boolean[] }>() };
  const add = (map: Map<string, Stat & { daysSet: Set<string>; seq: boolean[] }>, key: string, a: Attempt, pts: number) => {
    const s = map.get(key) || { ...emptyStat(key), daysSet: new Set<string>(), seq: [] };
    s.n++;
    if (a.correct) s.ok++;
    else {
      s.errors++;
      s.daysSet.add(dayKey(a.at));
    }
    s.seq.push(!!a.correct);
    s.points += (a.score ?? 0) * pts;
    s.maxPoints += pts;
    map.set(key, s);
  };
  for (const a of p.attempts) {
    if (a.score === null) continue;
    const m = meta.get(a.exerciseId);
    const pts = m?.ex.points ?? 1;
    const keywords = m?.keywords.length ? m.keywords : a.notions.map(notionName);
    for (const k of keywords) add(by.notion, k, a, pts);
    if (m?.chapter) add(by.chapitre, m.chapter, a, pts);
    add(by.matiere, m?.subject || a.subject || 'divers', a, pts);
    add(by.type, a.type, a, pts);
  }
  const finalize = (map: typeof by.notion): Stat[] =>
    [...map.values()].map((s) => ({ key: s.key, n: s.n, ok: s.ok, errors: s.errors, rate: s.n ? s.ok / s.n : 0, days: s.daysSet.size, recentErrors: s.seq.slice(-3).filter((x) => !x).length, points: s.points, maxPoints: s.maxPoints }));
  return { notion: finalize(by.notion), chapitre: finalize(by.chapitre), matiere: finalize(by.matiere), type: finalize(by.type) };
}

/**
 * Règle « difficulté persistante » (≠ erreur ponctuelle) :
 * au moins 3 erreurs, sur au moins 2 jours différents, avec un taux de réussite < 60 %,
 * OU au moins 2 erreurs sur les 3 dernières tentatives (avec ≥ 4 tentatives).
 */
export function isPersistent(s: Stat): boolean {
  return (s.errors >= 3 && s.days >= 2 && s.rate < 0.6) || (s.n >= 4 && s.recentErrors >= 2);
}

export function gaps(p: Progress, bank: BankItem[]): Gap[] {
  const agg = aggregate(p, bank);
  const out: Gap[] = [];
  const mk = (kind: Gap['kind'], s: Stat) => {
    const persistent = isPersistent(s);
    const label = kind === 'notion' ? `la notion « ${s.key} »` : kind === 'chapitre' ? `le chapitre « ${s.key} »` : `la matière « ${s.key} »`;
    const message = persistent
      ? `Tu fais régulièrement des erreurs sur ${label} (${s.errors} erreur${s.errors > 1 ? 's' : ''} sur ${s.n} tentatives, sur ${s.days} jour${s.days > 1 ? 's' : ''} différents). Ce point doit être retravaillé.`
      : `Erreur ponctuelle sur ${label} (${s.errors}/${s.n}) : à surveiller, pas encore une difficulté installée.`;
    out.push({ ...s, kind, persistent, message });
  };
  for (const s of agg.notion) if (s.errors > 0) mk('notion', s);
  for (const s of agg.chapitre) if (s.errors > 0) mk('chapitre', s);
  return out.sort((a, b) => Number(b.persistent) - Number(a.persistent) || b.errors - a.errors || a.rate - b.rate);
}

/** Exercices régulièrement ratés (≥ 2 échecs). */
export function oftenMissed(p: Progress): { exerciseId: string; fails: number; n: number }[] {
  const m = new Map<string, { fails: number; n: number }>();
  for (const a of p.attempts) {
    if (a.score === null) continue;
    const s = m.get(a.exerciseId) || { fails: 0, n: 0 };
    s.n++;
    if (a.correct === false) s.fails++;
    m.set(a.exerciseId, s);
  }
  return [...m.entries()].filter(([, s]) => s.fails >= 2).map(([exerciseId, s]) => ({ exerciseId, ...s })).sort((a, b) => b.fails - a.fails);
}

/** Progression : réussite moyenne par semaine (8 dernières). */
export function weeklySuccess(p: Progress, now: number): { week: string; rate: number | null; n: number }[] {
  const out: { week: string; rate: number | null; n: number }[] = [];
  for (let k = 7; k >= 0; k--) {
    const from = startOfDay(now) - (k + 1) * 7 * DAY_MS;
    const to = from + 7 * DAY_MS;
    const list = p.attempts.filter((a) => a.score !== null && a.at >= from && a.at < to);
    out.push({ week: dayKey(from), rate: list.length ? list.reduce((s, a) => s + (a.score || 0), 0) / list.length : null, n: list.length });
  }
  return out;
}

/* ---------------- Flashcards ---------------- */

export interface CardItem { id: string; subject: string; chapter: string | null; front: string; back: string; kind: string; difficulty: number; keywords: string[]; origin: string }

export function buildCards(sessions: Session[], lib: LibraryItems): CardItem[] {
  const out: CardItem[] = lib.cards.map((c) => ({ id: c.id, subject: c.subject, chapter: c.chapter, front: c.front, back: c.back, kind: c.kind, difficulty: c.difficulty, keywords: c.keywords, origin: 'Bibliothèque' }));
  for (const s of sessions)
    for (const p of s.pages)
      for (const b of p.blocks)
        if (b.type === 'exercise' && b.exercise.type === 'flashcard') {
          const n0 = NOTION_INDEX.get(b.exercise.notions[0] || '');
          out.push({ id: b.exercise.id, subject: s.subject, chapter: b.exercise.chapter || (chapterName(n0?.chapter) ?? null), front: b.exercise.front, back: b.exercise.back, kind: 'definition', difficulty: b.exercise.difficulty, keywords: b.exercise.notions.map(notionName), origin: s.title });
        }
  return out;
}

/** Intervalles (jours) par boîte : 0 = à revoir dans la séance, puis J+1, J+3, J+7, J+15, J+30, J+60. */
export const CARD_INTERVALS = [0, 1, 3, 7, 15, 30, 60];

/** grade : 0 = pas su, 1 = difficile, 2 = su, 3 = facile */
export function gradeCard(st: CardState | undefined, grade: number, now: number): CardState {
  const cur: CardState = st ?? { box: 0, due: 0, reps: 0, lapses: 0, last: null, history: [] };
  let box = cur.box;
  let lapses = cur.lapses;
  if (grade === 0) {
    box = 0;
    lapses++;
  } else if (grade === 1) box = Math.max(1, box);
  else if (grade === 2) box = Math.min(6, box + 1);
  else box = Math.min(6, box + 2);
  const days = CARD_INTERVALS[box];
  const due = days === 0 ? now + 10 * 60_000 : startOfDay(now) + days * DAY_MS;
  return { box, due, reps: cur.reps + 1, lapses, last: now, history: [...cur.history, { at: now, grade }].slice(-30) };
}

export function cardSession(cards: CardItem[], states: Record<string, CardState>, n: number, now: number, rnd: () => number = Math.random): CardItem[] {
  const shuffle = <T,>(a: T[]) => a.map((x) => ({ x, k: rnd() })).sort((p, q) => p.k - q.k).map((y) => y.x);
  const due = shuffle(cards.filter((c) => states[c.id] && states[c.id].due <= now)).sort((a, b) => (states[b.id].lapses - states[a.id].lapses));
  const fresh = shuffle(cards.filter((c) => !states[c.id]));
  const later = shuffle(cards.filter((c) => states[c.id] && states[c.id].due > now && states[c.id].lapses >= 2));
  const picked: CardItem[] = [];
  for (const c of [...due, ...fresh, ...later]) {
    if (picked.length >= n) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return shuffle(picked);
}

export function cardStats(cards: CardItem[], states: Record<string, CardState>, now: number) {
  let due = 0, fresh = 0, mastered = 0, difficult = 0;
  for (const c of cards) {
    const s = states[c.id];
    if (!s) fresh++;
    else {
      if (s.due <= now) due++;
      if (s.box >= 4) mastered++;
      if (s.lapses >= 2) difficult++;
    }
  }
  return { total: cards.length, due, fresh, mastered, difficult };
}

/* ---------------- Révision par chapitre ---------------- */

/** « Flashcards à relier » : regroupe les cartes d'un chapitre par 4 en exercices d'association. */
export function relierFromCards(cards: CardItem[], rnd: () => number = Math.random, size = 4): BankItem[] {
  const shuffled = cards.map((c) => ({ c, k: rnd() })).sort((a, b) => a.k - b.k).map((x) => x.c);
  const groups: CardItem[][] = [];
  for (let i = 0; i < shuffled.length; i += size) groups.push(shuffled.slice(i, i + size));
  if (groups.length > 1 && groups[groups.length - 1].length < 2) groups[groups.length - 2].push(...groups.pop()!);
  return groups
    .filter((g) => g.length >= 2)
    .map((g) => {
      const ids = g.map((c) => c.id).sort();
      const ex: Exercise = {
        id: `relier:${ids.join('+')}`,
        type: 'match',
        notions: [],
        difficulty: 1,
        points: 1,
        chapter: g[0].chapter,
        instructions: 'Reliez chaque question à sa réponse.',
        pairs: g.map((c) => ({ left: c.front, right: c.back })),
        explanation: 'Associations tirées des flashcards du chapitre.',
      };
      return { ex, subject: g[0].subject, chapter: g[0].chapter, keywords: [], origin: 'Flashcards à relier', sessionId: null };
    });
}

export interface ChapterSummary { subject: string; chapter: string; qcm: BankItem[]; fill: BankItem[]; match: BankItem[]; other: BankItem[]; cards: CardItem[] }

/** Contenus d'entraînement regroupés par matière et chapitre de révision (dans l'ordre d'apparition). */
export function chapterSummaries(bank: BankItem[], cards: CardItem[]): ChapterSummary[] {
  const map = new Map<string, ChapterSummary>();
  const get = (subject: string, chapter: string) => {
    const k = subject + '|' + chapter;
    if (!map.has(k)) map.set(k, { subject, chapter, qcm: [], fill: [], match: [], other: [], cards: [] });
    return map.get(k)!;
  };
  for (const b of bank) {
    if (!b.chapter) continue;
    const c = get(b.subject, b.chapter);
    if (b.ex.type === 'mcq' || b.ex.type === 'truefalse') c.qcm.push(b);
    else if (b.ex.type === 'fill') c.fill.push(b);
    else if (b.ex.type === 'match') c.match.push(b);
    else c.other.push(b);
  }
  for (const card of cards) if (card.chapter) get(card.subject, card.chapter).cards.push(card);
  return [...map.values()];
}

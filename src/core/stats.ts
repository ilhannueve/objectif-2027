/** Statistiques dérivées : maîtrise, couverture, résultats, erreurs récurrentes. */
import type { Attempt, Curriculum, Progress, Session } from './schema';

export interface NotionView {
  id: string;
  name: string;
  subject: string;
  chapter: string;
  exams: string[];
  level: number;
  consulted: boolean;
  quizScore: number | null; // moyenne des dernières tentatives par exercice
  attempts: number;
  category: 'non-etudiee' | 'consultee' | 'non-comprise' | 'fragile' | 'maitrisee';
  nextReview: number | null;
}

export function latestPerExercise(attempts: Attempt[]): Map<string, Attempt> {
  const m = new Map<string, Attempt>();
  for (const a of attempts) {
    if (a.score === null) continue;
    const cur = m.get(a.exerciseId);
    if (!cur || a.at >= cur.at) m.set(a.exerciseId, a);
  }
  return m;
}

export function notionViews(cur: Curriculum, p: Progress): NotionView[] {
  const latest = [...latestPerExercise(p.attempts).values()];
  const byNotion = new Map<string, number[]>();
  for (const a of latest) for (const n of a.notions) byNotion.set(n, [...(byNotion.get(n) || []), a.score!]);
  const out: NotionView[] = [];
  for (const s of cur.subjects)
    for (const c of s.chapters)
      for (const n of c.notions) {
        const st = p.notions[n.id];
        const scores = byNotion.get(n.id) || [];
        const quizScore = scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : null;
        const level = st?.level ?? 0;
        const consulted = !!st?.consulted;
        let category: NotionView['category'] = 'non-etudiee';
        if (consulted) {
          if (level >= 3 && (quizScore === null || quizScore >= 0.7)) category = 'maitrisee';
          else if (level === 0 || (quizScore !== null && quizScore < 0.4)) category = 'non-comprise';
          else if (level <= 2 || (quizScore !== null && quizScore < 0.7)) category = 'fragile';
          else category = 'consultee';
        }
        out.push({ id: n.id, name: n.name, subject: s.id, chapter: c.id, exams: n.exams, level, consulted, quizScore, attempts: scores.length, category, nextReview: st?.nextReview ?? null });
      }
  return out;
}

export interface CoverageRow {
  id: string;
  name: string;
  total: number;
  consulted: number;
  mastered: number; // niveau ≥ 2
  avgLevel: number;
}

function row(id: string, name: string, list: NotionView[]): CoverageRow {
  const total = list.length;
  return {
    id,
    name,
    total,
    consulted: list.filter((n) => n.consulted).length,
    mastered: list.filter((n) => n.level >= 2).length,
    avgLevel: total ? list.reduce((a, n) => a + n.level, 0) / total : 0,
  };
}

export function coverageBySubject(cur: Curriculum, views: NotionView[]): CoverageRow[] {
  return cur.subjects.map((s) => row(s.id, s.name, views.filter((v) => v.subject === s.id)));
}

export function coverageByChapter(cur: Curriculum, views: NotionView[], subjectId: string): CoverageRow[] {
  const s = cur.subjects.find((x) => x.id === subjectId);
  if (!s) return [];
  return s.chapters.map((c) => row(c.id, c.name, views.filter((v) => v.chapter === c.id)));
}

export function coverageByExam(cur: Curriculum, views: NotionView[]): (CoverageRow & { sector: string; priority: number })[] {
  return cur.exams
    .map((e) => ({ ...row(e.id, e.name, views.filter((v) => v.exams.includes(e.id))), sector: e.sector, priority: e.priority }))
    .sort((a, b) => a.priority - b.priority);
}

export interface ResultsSummary {
  attempts: number;
  graded: number;
  firstTryRate: number | null;
  latestRate: number | null;
  open: number;
}

export function results(p: Progress, filter: (a: Attempt) => boolean = () => true): ResultsSummary {
  const list = p.attempts.filter(filter);
  const graded = list.filter((a) => a.score !== null);
  const first = new Map<string, Attempt>();
  for (const a of graded) if (!first.has(a.exerciseId)) first.set(a.exerciseId, a);
  const latest = [...latestPerExercise(graded).values()];
  const avg = (xs: Attempt[]) => (xs.length ? xs.reduce((s, a) => s + (a.score || 0), 0) / xs.length : null);
  return { attempts: list.length, graded: graded.length, firstTryRate: avg([...first.values()]), latestRate: avg(latest), open: list.length - graded.length };
}

/** Exercices actuellement ratés (dernière tentative incorrecte) et notions le plus souvent en erreur. */
export function recurringErrors(p: Progress) {
  const latest = latestPerExercise(p.attempts);
  const failing = [...latest.values()].filter((a) => a.correct === false);
  const count = new Map<string, number>();
  for (const a of p.attempts) if (a.correct === false) for (const n of a.notions) count.set(n, (count.get(n) || 0) + 1);
  const notions = [...count.entries()].sort((a, b) => b[1] - a[1]);
  return { failing, notions };
}

export function sessionsBySubject(sessions: Session[], p: Progress) {
  const out = new Map<string, { total: number; done: number }>();
  for (const s of sessions) {
    const r = out.get(s.subject) || { total: 0, done: 0 };
    r.total++;
    if (p.sessions[s.id]?.status === 'terminee') r.done++;
    out.set(s.subject, r);
  }
  return out;
}

/** Score d'une séance (exercices fermés, dernière tentative). */
export function sessionScore(p: Progress, sessionId: string): { score: number | null; n: number } {
  const latest = [...latestPerExercise(p.attempts.filter((a) => a.sessionId === sessionId)).values()];
  if (!latest.length) return { score: null, n: 0 };
  return { score: latest.reduce((s, a) => s + (a.score || 0), 0) / latest.length, n: latest.length };
}

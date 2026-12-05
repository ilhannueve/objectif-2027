/**
 * Objectifs de préparation (volumes horaires + échéances), partiels universitaires,
 * disponibilités et migration des données sans perte.
 */
import type { Goal, Progress, Session, TimeEntry, UniExam, Activity, Page } from './schema';
import { DEFAULT_WEEKLY_PLAN, OLD_DEFAULT_WEEKLY_PLAN } from './defaults';

export const PARTIELS_START = '2026-12-05';
export const PARTIELS_END = '2026-12-17';
export const CONCOURS_RESTART = '2026-12-18';
export const BDF_DATE = '2027-03-20';

const P = (id: string, name: string, hours: number, deadline: string, priority = 1): Goal => ({
  id, name, track: 'partiels', hours, startDate: PARTIELS_START, deadline, priority, active: true, inCapacity: true, color: '#DB2777',
});

export function defaultGoals(): Goal[] {
  return [
    P('partiel-fp', 'Partiel — Finances publiques', 3, '2026-12-09'),
    P('partiel-oral1', 'Partiel — Exposé-discussion oral (9 déc.)', 2, '2026-12-09'),
    P('partiel-ppse', 'Partiel — Problèmes politiques, sociaux et environnementaux', 4.5, '2026-12-10'),
    P('partiel-gp', 'Partiel — Gestion publique', 4.5, '2026-12-11'),
    P('partiel-sfp', 'Partiel — Statut de la fonction publique', 3, '2026-12-11'),
    P('partiel-eco', 'Partiel — Économie', 5, '2026-12-14'),
    P('partiel-gpac', 'Partiel — Grands problèmes administratifs contemporains', 3.5, '2026-12-15'),
    P('partiel-ns', 'Partiel — Note de synthèse', 4, '2026-12-16'),
    P('partiel-cn', 'Partiel — Culture numérique', 2, '2026-12-16'),
    P('partiel-cmcag', 'Partiel — Conférences de méthodes en culture administrative générale', 3, '2026-12-17'),
    P('partiel-oral2', 'Partiel — Exposé-discussion oral (17 déc.)', 2, '2026-12-17'),
    { id: 'bdf-aptitude', name: 'Banque de France — Tests d’aptitude', track: 'bdf', hours: 18, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-dossier', name: 'Banque de France — Étude de dossier', track: 'bdf', hours: 48, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-anglais', name: 'Banque de France — Anglais', track: 'bdf', hours: 24, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-eco', name: 'Banque de France — Économie et culture financière', track: 'bdf', hours: 8, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-consolidation', name: 'Banque de France — Examens blancs et consolidation', track: 'bdf', hours: 7, startDate: '2027-03-01', deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'inet', name: 'INET — Préparation parallèle', track: 'inet', hours: 25, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#9673CE' },
    { id: 'inet-printemps', name: 'INET — Montée en puissance avant les écrits', track: 'inet', hours: 100, startDate: '2027-03-21', deadline: '2027-06-21', priority: 1, active: true, inCapacity: true, color: '#9673CE', notes: 'Volume estimé, à ajuster quand le calendrier officiel sera publié.' },
    { id: 'darija', name: 'Darija marocain (personnel)', track: 'perso', hours: 20, startDate: PARTIELS_START, deadline: '2027-06-30', priority: 4, active: true, inCapacity: false, color: '#C0392B', notes: 'Hors capacité : ne réduit pas le temps des concours.' },
  ];
}

const U = (id: string, subject: string, date: string, start: string | null, end: string | null, goalId: string, kind: 'ecrit' | 'oral' = 'ecrit'): UniExam => ({ id, subject, date, start, end, kind, goalId, checklist: {} });

export function defaultUniExams(): UniExam[] {
  return [
    U('ue-fp', 'Finances publiques', '2026-12-09', '15:00', '16:00', 'partiel-fp'),
    U('ue-oral1', 'Exposé-discussion oral', '2026-12-09', null, null, 'partiel-oral1', 'oral'),
    U('ue-ppse', 'Problèmes politiques, sociaux et environnementaux', '2026-12-10', '14:00', '17:00', 'partiel-ppse'),
    U('ue-gp', 'Gestion publique', '2026-12-11', '09:00', '12:00', 'partiel-gp'),
    U('ue-sfp', 'Statut de la fonction publique', '2026-12-11', '14:00', '16:00', 'partiel-sfp'),
    U('ue-eco', 'Économie', '2026-12-14', '09:00', '12:00', 'partiel-eco'),
    U('ue-gpac', 'Grands problèmes administratifs contemporains', '2026-12-15', '14:00', '16:00', 'partiel-gpac'),
    U('ue-ns', 'Note de synthèse', '2026-12-16', '09:00', '12:00', 'partiel-ns'),
    U('ue-cn', 'Culture numérique', '2026-12-16', '14:00', '15:00', 'partiel-cn'),
    U('ue-cmcag', 'Conférences de méthodes en culture administrative générale', '2026-12-17', '14:00', '16:00', 'partiel-cmcag'),
    U('ue-oral2', 'Exposé-discussion oral', '2026-12-17', null, null, 'partiel-oral2', 'oral'),
  ];
}

export const REVISION_STEPS: [string, string][] = [
  ['cours', 'Révision du cours'],
  ['comprehension', 'Compréhension des notions'],
  ['memorisation', 'Mémorisation (fiches, flashcards)'],
  ['qcm', 'QCM'],
  ['reflexion', 'Questions de réflexion'],
  ['exercices', 'Exercices'],
  ['chrono', 'Entraînement chronométré'],
  ['finale', 'Révision finale'],
];

/* ---------------- Migration ---------------- */

export const DATA_VERSION = 2;

/** Migre une progression ancienne : ajoute les nouveautés sans rien supprimer. */
export function migrateProgress(p: Progress): { progress: Progress; changed: boolean; notes: string[] } {
  const notes: string[] = [];
  if ((p.dataVersion ?? 1) >= DATA_VERSION) return { progress: p, changed: false, notes };
  const next: Progress = { ...p, settings: { ...p.settings } };
  if (!next.goals?.length) {
    next.goals = defaultGoals();
    notes.push('Objectifs créés : partiels, Banque de France (105 h), INET, darija.');
  }
  if (!next.uniExams?.length) {
    next.uniExams = defaultUniExams();
    notes.push('Calendrier des partiels de décembre 2026 intégré.');
  }
  next.availability = next.availability ?? { weekly: [120, 120, 120, 120, 120, 0, 0], exceptions: [] };
  const wasDefault = JSON.stringify(p.settings.weeklyPlan) === JSON.stringify(OLD_DEFAULT_WEEKLY_PLAN);
  if (wasDefault) {
    next.settings.weeklyPlan = DEFAULT_WEEKLY_PLAN.map((d) => d.map((i) => ({ ...i })));
    next.settings.includeSaturday = false;
    notes.push('Objectif quotidien porté de 1 h 30 à 2 h, 5 jours par semaine.');
  }
  next.dataVersion = DATA_VERSION;
  return { progress: next, changed: true, notes };
}

/* ---------------- Imputation du temps aux objectifs ---------------- */

/** Correspondance par défaut séance → objectif (le temps peut aussi être imputé manuellement). */
export function goalOfSession(s: Session | undefined): string | null {
  if (!s) return null;
  if (s.goal) return s.goal;
  if (s.subject === 'darija') return 'darija';
  if (['culture-financiere'].includes(s.subject)) return 'bdf-eco';
  if (['etude-dossier'].includes(s.subject)) return 'bdf-dossier';
  if (['aptitude', 'logique', 'mathematiques', 'calcul-mental'].includes(s.subject)) return 'bdf-aptitude';
  if (s.subject === 'anglais') return 'bdf-anglais';
  return 'inet';
}

export function goalOfEntry(e: TimeEntry, sessionsById: Map<string, Session>): string | null {
  if (e.goal) return e.goal;
  if (e.sessionId) return goalOfSession(sessionsById.get(e.sessionId));
  return null;
}

export function workedMinutesByGoal(entries: TimeEntry[], sessions: Session[]): Record<string, number> {
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const out: Record<string, number> = {};
  for (const e of entries) {
    const g = goalOfEntry(e, byId);
    if (!g) continue;
    out[g] = (out[g] || 0) + e.seconds / 60;
  }
  return out;
}

export function activityOfPage(page: Page | undefined): Activity {
  if (!page) return 'autre';
  switch (page.kind) {
    case 'exercises':
    case 'quiz':
    case 'open':
      return 'exercices';
    case 'exam':
      return 'examen';
    case 'synthesis':
      return 'memorisation';
    default:
      return 'cours';
  }
}

export const ACTIVITY_LABELS: Record<Activity, string> = {
  cours: 'Cours',
  exercices: 'Exercices',
  memorisation: 'Mémorisation',
  revision: 'Révision',
  examen: 'Examen blanc',
  redaction: 'Rédaction',
  autre: 'Autre',
};

export const TRACK_LABELS: Record<Goal['track'], string> = {
  partiels: 'Partiels',
  bdf: 'Banque de France',
  inet: 'INET',
  perso: 'Personnel',
  autre: 'Autre',
};

export const TRACK_COLORS: Record<Goal['track'], string> = {
  partiels: '#DB2777',
  bdf: '#1F5FA8',
  inet: '#9673CE',
  perso: '#C0392B',
  autre: '#64748b',
};

export function isPartielsPeriod(todayKey: string): boolean {
  return todayKey >= PARTIELS_START && todayKey <= PARTIELS_END;
}

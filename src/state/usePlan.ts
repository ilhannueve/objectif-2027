import { useEffect, useMemo } from 'react';
import { useStore } from './store';
import { buildPlan, snapshotPlan, type PlanResult } from '../core/scheduler';
import { dayKey } from '../core/dates';
import { goalOfSession } from '../core/goals';
import { sortSessions } from '../core/planning';
import type { Session } from '../core/schema';

/** Plan recalculé automatiquement à chaque séance, minute travaillée ou modification d'objectif. */
export function usePlan(): PlanResult {
  const { progress, sessions, now, update } = useStore();
  const day = dayKey(now);
  const minuteBucket = Math.floor(now / 60000);
  const plan = useMemo(
    () => buildPlan(progress, sessions, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress.timeEntries, progress.goals, progress.availability, progress.uniExams, sessions, day, minuteBucket],
  );
  useEffect(() => {
    if (!progress.initialPlan && progress.goals.length) update((p) => (p.initialPlan ? p : { ...p, initialPlan: snapshotPlan(plan, Date.now()) }));
  }, [progress.initialPlan, progress.goals.length, plan, update]);
  return plan;
}

export interface Suggestion { label: string; to: string }

const PARTIEL_LINKS: Record<string, { label: string; to: string }> = {
  'partiel-fp': { label: 'Cours du partiel : les 6 thèmes (cahier M1)', to: '/seance/p-fp-m1' },
  'partiel-ppse': { label: 'Cours du partiel : les 7 thèmes + dissertation', to: '/seance/p-ppse' },
  'partiel-gp': { label: 'Cours de l’enseignant complété : 4 thèmes + QRC', to: '/seance/p-gp' },
  'partiel-sfp': { label: 'Cours de l’enseignant complété : 4 thèmes + actualité + QRC', to: '/seance/p-sfp-m1' },
  'partiel-eco': { label: 'Cours du partiel : les 14 fiches', to: '/seance/p-eco' },
  'partiel-ns': { label: 'Note de synthèse : méthode complète en 3 h', to: '/seance/p-ns-complete' },
  'partiel-gpac': { label: 'Socle transversal : 6 axes + sujets', to: '/seance/p-gpac' },
  'partiel-cmcag': { label: 'Cours du partiel : les 6 thèmes du programme', to: '/seance/p-cmcag' },
  'partiel-oral1': { label: 'Exposé-discussion : structure et relances', to: '/seance/p-oraux' },
  'partiel-oral2': { label: 'Exposé-discussion : structure et relances', to: '/seance/p-oraux' },
  'partiel-cn': { label: 'Cours du partiel : les 12 fiches', to: '/seance/p-cn' },
};

export function suggestionFor(goalId: string, sessions: Session[], isDone: (id: string) => boolean): Suggestion {
  if (PARTIEL_LINKS[goalId]) return PARTIEL_LINKS[goalId];
  if (goalId.startsWith('partiel-')) return { label: 'Fiche de révision du partiel', to: '/partiels' };
  if (goalId === 'bdf-aptitude' || goalId === 'bdf-consolidation') return { label: 'Test d’aptitude chronométré', to: '/aptitude' };
  const candidates = sortSessions(sessions).filter((s) => goalOfSession(s) === goalId && !isDone(s.id));
  if (candidates[0]) return { label: candidates[0].title, to: `/seance/${candidates[0].id}` };
  if (goalId === 'bdf-dossier') return { label: 'Entraînement rédigé (étude de dossier)', to: '/redactions' };
  if (goalId === 'bdf-anglais') return { label: 'Flashcards et QCM d’anglais', to: '/entrainement?subject=anglais' };
  if (goalId === 'bdf-eco') return { label: 'Dossier : politique monétaire', to: '/dossiers' };
  if (goalId.startsWith('inet')) return { label: 'Entraînement INET (QCM, flashcards)', to: '/entrainement' };
  return { label: 'Entraînement', to: '/entrainement' };
}

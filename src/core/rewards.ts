/** Récompenses symboliques, calculées à partir de la progression (jamais retirées). */
import type { Progress, Session } from './schema';
import { sumSeconds } from './time';
import { secondsByDay } from './time';

export interface Badge {
  id: string;
  icon: string;
  title: string;
  desc: string;
  earned: boolean;
}

export function badges(p: Progress, sessions: Session[]): Badge[] {
  const done = Object.values(p.sessions).filter((s) => s.status === 'terminee').length;
  const hours = sumSeconds(p.timeEntries) / 3600;
  const days = Object.keys(secondsByDay(p.timeEntries)).length;
  const goodAttempts = p.attempts.filter((a) => a.correct === true).length;
  const open = p.attempts.filter((a) => a.type === 'open').length;
  const mastered = Object.values(p.notions).filter((n) => n.level >= 3).length;
  const week1 = sessions.filter((s) => s.week === 1 && !s.optional);
  const week1Done = week1.length > 0 && week1.every((s) => p.sessions[s.id]?.status === 'terminee');
  const reviews = p.attempts.filter((a) => a.context === 'revision').length;
  const list: Omit<Badge, 'earned'>[] = [
    { id: 'premiere-seance', icon: '🌱', title: 'Premier pas', desc: 'Terminer une première séance' },
    { id: 'cinq-seances', icon: '📗', title: 'Lancé', desc: 'Terminer 5 séances' },
    { id: 'dix-seances', icon: '📚', title: 'Régulier', desc: 'Terminer 10 séances' },
    { id: 'semaine-1', icon: '🏁', title: 'Semaine 1 bouclée', desc: 'Terminer toutes les séances obligatoires de la semaine 1' },
    { id: 'heure-5', icon: '⏱️', title: '5 heures', desc: 'Cumuler 5 heures de travail' },
    { id: 'heure-25', icon: '⌛', title: '25 heures', desc: 'Cumuler 25 heures de travail' },
    { id: 'jours-7', icon: '📅', title: '7 jours actifs', desc: 'Travailler au moins une fois sur 7 jours différents (pas forcément d’affilée)' },
    { id: 'exos-50', icon: '🎯', title: 'Tireur d’élite', desc: '50 bonnes réponses' },
    { id: 'plume', icon: '✒️', title: 'Plume', desc: 'Rédiger 5 réponses ouvertes' },
    { id: 'maitre', icon: '🧠', title: 'Maîtrise', desc: '5 notions au niveau 3' },
    { id: 'revision', icon: '🔁', title: 'Mémoire longue', desc: 'Faire 20 exercices de révision espacée' },
  ];
  const earned: Record<string, boolean> = {
    'premiere-seance': done >= 1,
    'cinq-seances': done >= 5,
    'dix-seances': done >= 10,
    'semaine-1': week1Done,
    'heure-5': hours >= 5,
    'heure-25': hours >= 25,
    'jours-7': days >= 7,
    'exos-50': goodAttempts >= 50,
    plume: open >= 5,
    maitre: mastered >= 5,
    revision: reviews >= 20,
  };
  return list.map((b) => ({ ...b, earned: !!earned[b.id] }));
}

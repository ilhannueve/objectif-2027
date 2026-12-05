import { createContext, useContext } from 'react';
import type { Page, Session } from '../core/schema';

export interface ExerciseHost {
  session?: Session;
  page?: Page;
  context: 'seance' | 'revision' | 'examen';
  /** examen blanc : les corrections sont masquées jusqu'à la remise */
  deferred: boolean;
  revealed: boolean;
  /** ignorer les tentatives précédentes (nouvelle session d'entraînement) */
  fresh?: boolean;
}

export const ExerciseHostCtx = createContext<ExerciseHost>({ context: 'seance', deferred: false, revealed: true });
export const useExerciseHost = () => useContext(ExerciseHostCtx);

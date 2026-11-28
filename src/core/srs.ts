/**
 * Révisions espacées : J+1, J+3, J+7, J+15, J+30, adaptées aux résultats.
 */
import type { NotionState } from './schema';
import { DAY_MS, startOfDay } from './dates';

export const INTERVALS = [1, 3, 7, 15, 30];

export function emptyNotion(notionId: string): NotionState {
  return { notionId, level: 0, consulted: false, reviewStage: 0, nextReview: null, lastReviewed: null, history: [] };
}

/** Première étude d'une notion à la fin d'une séance (auto-évaluation 0-3). */
export function afterStudy(n: NotionState, level: number, now: number): NotionState {
  const lvl = clampLevel(level);
  return {
    ...n,
    consulted: true,
    level: lvl,
    reviewStage: 0,
    lastReviewed: now,
    nextReview: startOfDay(now) + INTERVALS[0] * DAY_MS,
    history: [...n.history, { at: now, level: lvl, source: 'seance' }],
  };
}

/**
 * Après une révision : score (0..1) des exercices + auto-évaluation éventuelle.
 * Réussite (≥ 0,7) → étape suivante ; échec partiel (0,4–0,7) → même étape ; échec → retour à J+1.
 */
export function afterReview(n: NotionState, score: number, now: number, selfLevel?: number): NotionState {
  let stage = n.reviewStage;
  let level = n.level;
  if (score >= 0.7) {
    stage = Math.min(INTERVALS.length, stage + 1);
    level = Math.max(level, score >= 0.9 && stage >= 3 ? 3 : 2);
  } else if (score >= 0.4) {
    level = Math.min(level, 2) || 1;
  } else {
    stage = 0;
    level = Math.min(level, 1) || 1;
  }
  if (selfLevel !== undefined) level = clampLevel(Math.round((level + selfLevel) / 2));
  const next = stage >= INTERVALS.length ? null : startOfDay(now) + INTERVALS[stage] * DAY_MS;
  return {
    ...n,
    consulted: true,
    level,
    reviewStage: stage,
    lastReviewed: now,
    nextReview: next,
    history: [...n.history, { at: now, level, source: 'revision' }],
  };
}

export function isDue(n: NotionState, now: number): boolean {
  return n.nextReview !== null && n.nextReview <= now;
}

export function clampLevel(l: number): number {
  return Math.max(0, Math.min(3, Math.round(l)));
}

export const LEVEL_LABELS = ['Non étudié', 'Compris avec assistance', 'Expliqué sans assistance', 'Maîtrisé et applicable'];

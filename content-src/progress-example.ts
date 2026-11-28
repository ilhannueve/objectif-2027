/** Exemple FICTIF de progression (aucune donnée personnelle) → chatgpt/PROGRESS_EXAMPLE.json */
import type { Progress } from '../src/core/schema';
import { DEFAULT_WEEKLY_PLAN } from '../src/core/defaults';

const t0 = Date.UTC(2026, 11, 7, 18, 0, 0); // lundi 7 décembre 2026, 19 h (Paris)
export const progressExample: Progress = {
  type: 'progress',
  schemaVersion: '1.0',
  exportedAt: '2026-12-08T20:00:00.000Z',
  settings: { theme: 'systeme', fontScale: 1, mode: 'normal', startDate: '2026-12-07', weeklyPlan: DEFAULT_WEEKLY_PLAN, autoStartTimer: true, pauseReminderMin: 50, includeSaturday: true },
  sessions: {
    's01-lun-eco': { sessionId: 's01-lun-eco', status: 'terminee', lastPageIndex: 0, visitedPages: ['intro', 'definitions'], startedAt: t0, completedAt: t0 + 4_200_000, completions: 1, prerequisiteOverride: false, difficulty: 'Le déflateur reste flou.', contentVersion: 1 },
    's01-lun-tage': { sessionId: 's01-lun-tage', status: 'en-cours', lastPageIndex: 3, visitedPages: ['intro', 'fractions', 'pourcentages', 'evolutions'], startedAt: t0 + 4_500_000, completedAt: null, completions: 0, prerequisiteOverride: false },
  },
  notions: {
    'eco.pib': { notionId: 'eco.pib', level: 2, consulted: true, reviewStage: 0, nextReview: t0 + 86_400_000, lastReviewed: t0 + 4_200_000, history: [{ at: t0 + 4_200_000, level: 2, source: 'seance' }] },
    'eco.nominal-reel': { notionId: 'eco.nominal-reel', level: 1, consulted: true, reviewStage: 0, nextReview: t0 + 86_400_000, lastReviewed: t0 + 4_200_000, history: [{ at: t0 + 4_200_000, level: 1, source: 'seance' }] },
  },
  timeEntries: [
    { id: 't_ex1', start: t0, end: t0 + 1_800_000, seconds: 1800, sessionId: 's01-lun-eco', pageId: 'intro', subject: 'macroeconomie', manual: false },
    { id: 't_ex2', start: t0 + 1_800_000, end: t0 + 4_200_000, seconds: 2400, sessionId: 's01-lun-eco', pageId: 'definitions', subject: 'macroeconomie', manual: false },
  ],
  attempts: [
    { id: 'a_ex1', exerciseId: 'eco-q1', sessionId: 's01-lun-eco', pageId: 'qcm', subject: 'macroeconomie', notions: ['eco.pib'], type: 'mcq', answer: [1], correct: true, score: 1, at: t0 + 3_600_000, context: 'seance' },
    { id: 'a_ex2', exerciseId: 'eco-open1', sessionId: 's01-lun-eco', pageId: 'ouvertes', subject: 'macroeconomie', notions: ['eco.limites-pib'], type: 'open', answer: 'Le PIB ne mesure pas le bien-être car…', correct: null, score: null, at: t0 + 3_900_000, context: 'seance' },
  ],
  errors: [{ id: 'e_ex1', at: t0 + 3_700_000, exerciseId: 'eco-num2', subject: 'macroeconomie', notions: ['eco.nominal-reel'], text: 'J’ai soustrait l’inflation au lieu de diviser par l’indice.', resolved: false }],
  applications: { 'inet-2027': { eventId: 'inet-2027', status: 'interesse' } },
  calendarOverrides: [],
  rewards: [],
  lastLocation: { sessionId: 's01-lun-tage', pageIndex: 3 },
};

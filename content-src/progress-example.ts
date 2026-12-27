/** Exemple FICTIF de progression (aucune donnée personnelle) → chatgpt/PROGRESS_EXAMPLE.json */
import type { Progress } from '../src/core/schema';
import { GuidedStateSchema } from '../src/core/schema';
import { DEFAULT_WEEKLY_PLAN } from '../src/core/defaults';
import { defaultGoals, defaultUniExams } from '../src/core/goals';

const t0 = Date.UTC(2026, 11, 7, 18, 0, 0); // lundi 7 décembre 2026, 19 h (Paris)
export const progressExample: Progress = {
  type: 'progress',
  schemaVersion: '1.0',
  exportedAt: '2026-12-08T20:00:00.000Z',
  settings: { theme: 'systeme', fontScale: 1, mode: 'normal', startDate: '2026-12-07', weeklyPlan: DEFAULT_WEEKLY_PLAN, autoStartTimer: true, pauseReminderMin: 50, includeSaturday: false },
  sessions: {
    's01-lun-eco': { sessionId: 's01-lun-eco', status: 'terminee', lastPageIndex: 0, visitedPages: ['intro', 'definitions'], startedAt: t0, completedAt: t0 + 4_200_000, completions: 1, prerequisiteOverride: false, difficulty: 'Le déflateur reste flou.', contentVersion: 1 },
    's01-lun-tage': { sessionId: 's01-lun-tage', status: 'en-cours', lastPageIndex: 3, visitedPages: ['intro', 'fractions', 'pourcentages', 'evolutions'], startedAt: t0 + 4_500_000, completedAt: null, completions: 0, prerequisiteOverride: false },
  },
  notions: {
    'eco.pib': { notionId: 'eco.pib', level: 2, consulted: true, reviewStage: 0, nextReview: t0 + 86_400_000, lastReviewed: t0 + 4_200_000, history: [{ at: t0 + 4_200_000, level: 2, source: 'seance' }] },
    'eco.nominal-reel': { notionId: 'eco.nominal-reel', level: 1, consulted: true, reviewStage: 0, nextReview: t0 + 86_400_000, lastReviewed: t0 + 4_200_000, history: [{ at: t0 + 4_200_000, level: 1, source: 'seance' }] },
  },
  timeEntries: [
    { id: 't_ex1', start: t0, end: t0 + 1_800_000, seconds: 1800, sessionId: 's01-lun-eco', pageId: 'intro', subject: 'macroeconomie', manual: false, goal: 'partiel-eco', activity: 'cours' },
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
  dataVersion: 2,
  goals: defaultGoals(),
  uniExams: defaultUniExams(),
  availability: { weekly: [120, 120, 120, 120, 120, 0, 0], exceptions: [{ date: '2026-12-12', minutes: 240, note: 'Révisions partiels' }] },
  initialPlan: null,
  cardStates: { 'c-exemple': { box: 2, due: t0 + 3 * 86_400_000, reps: 2, lapses: 0, last: t0, history: [{ at: t0, grade: 2 }] } },
  writings: [{ id: 'w_ex1', type: 'qrc', title: 'QRC — Déficit et dette', subject: 'finances-publiques', goal: 'partiel-fp', prompt: 'Distinguez déficit et dette publics.', text: 'Le déficit est un flux…', createdAt: t0, updatedAt: t0 + 900_000, seconds: 900, limitMin: 20, versions: [], correction: { note: 13, comments: 'Bonne distinction flux/stock.', errors: 'Pas de chiffres sourcés.', improvements: 'Citer la dette au sens de Maastricht.', model: 'Éléments de corrigé…', date: '2026-12-08' } }],
  aptitudeRuns: [{ id: 'r_ex1', at: t0, mode: 'mixte', total: 10, correct: 7, points: 7, seconds: 480, byType: { suites: { n: 4, ok: 3 }, pourcentages: { n: 6, ok: 4 } }, mistakes: [] }],
  guided: GuidedStateSchema.parse({}),
};

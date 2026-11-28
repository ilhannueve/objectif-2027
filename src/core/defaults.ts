import type { Progress, Settings, PlanItem } from './schema';
import { PROGRESS_SCHEMA_VERSION } from './schema';
import { dayKey, startOfWeek } from './dates';

export const DEFAULT_WEEKLY_PLAN: PlanItem[][] = [
  [{ subject: 'economie', minutes: 60, label: 'Économie' }, { subject: 'logique', minutes: 30, label: 'TAGE MAGE' }],
  [{ subject: 'droit', minutes: 60, label: 'Droit public' }, { subject: 'anglais', minutes: 30, label: 'Anglais' }],
  [{ subject: 'finances', minutes: 60, label: 'Finances publiques' }, { subject: 'logique', minutes: 30, label: 'Logique et calcul' }],
  [{ subject: 'collectivites', minutes: 60, label: 'Collectivités territoriales' }, { subject: 'francais', minutes: 30, label: 'Score IAE Message' }],
  [{ subject: 'culture', minutes: 60, label: 'Culture générale' }, { subject: 'anglais', minutes: 30, label: 'Anglais' }],
  [{ subject: 'methodo', minutes: 60, label: 'Méthodologie' }, { subject: 'revision', minutes: 60, label: 'Révisions et exercices' }],
  [],
];

export function defaultSettings(now = Date.now()): Settings {
  return {
    theme: 'systeme',
    fontScale: 1,
    mode: 'normal',
    startDate: dayKey(startOfWeek(now)),
    weeklyPlan: DEFAULT_WEEKLY_PLAN.map((d) => d.map((i) => ({ ...i }))),
    autoStartTimer: true,
    pauseReminderMin: 50,
    includeSaturday: true,
  };
}

export function emptyProgress(now = Date.now()): Progress {
  return {
    type: 'progress',
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    settings: defaultSettings(now),
    sessions: {},
    notions: {},
    timeEntries: [],
    attempts: [],
    errors: [],
    applications: {},
    calendarOverrides: [],
    rewards: [],
    lastLocation: null,
  };
}

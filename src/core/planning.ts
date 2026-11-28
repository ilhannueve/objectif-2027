/** Planning dynamique : file des séances, prérequis, projection, avance. */
import type { Progress, Session, Settings } from './schema';
import { addDays, sessionDate, startOfDay, weekdayIndex, startOfWeek } from './dates';
import { sumSeconds } from './time';

export function sortSessions(sessions: Session[]): Session[] {
  return sessions.slice().sort((a, b) => a.week - b.week || a.day - b.day || a.order - b.order || a.id.localeCompare(b.id));
}

export function isDone(p: Progress, id: string): boolean {
  return p.sessions[id]?.status === 'terminee';
}

export function missingPrerequisites(s: Session, p: Progress, all: Session[]): Session[] {
  if (p.sessions[s.id]?.prerequisiteOverride) return [];
  const ids = new Set(all.map((x) => x.id));
  return s.prerequisites.filter((id) => ids.has(id) && !isDone(p, id)).map((id) => all.find((x) => x.id === id)!);
}

/** Prochaine séance recommandée : une séance en cours d'abord, sinon la première non terminée accessible. */
export function nextSession(all: Session[], p: Progress): Session | null {
  const sorted = sortSessions(all);
  const inProgress = sorted.find((s) => p.sessions[s.id]?.status === 'en-cours');
  if (inProgress) return inProgress;
  return sorted.find((s) => !isDone(p, s.id) && missingPrerequisites(s, p, all).length === 0) || null;
}

export function modeFactor(mode: Settings['mode']): number {
  return mode === 'intensif' ? 1.5 : 1;
}

/** Minutes prévues pour un jour de semaine (0 = lundi). */
export function plannedMinutesForWeekday(settings: Settings, wd: number): number {
  if (wd === 5 && !settings.includeSaturday) return 0;
  const base = (settings.weeklyPlan[wd] || []).reduce((a, i) => a + i.minutes, 0);
  if (base === 0) return 0;
  if (settings.mode === 'minimum') return Math.min(20, base);
  return Math.round(base * modeFactor(settings.mode));
}

export function plannedWeekMinutes(settings: Settings): number {
  let t = 0;
  for (let i = 0; i < 7; i++) t += plannedMinutesForWeekday(settings, i);
  return t;
}

export interface ProjectedDay {
  date: number;
  capacity: number;
  sessions: Session[];
}

/**
 * Projette les séances restantes sur les prochains jours selon le temps prévu.
 * Le temps déjà travaillé aujourd'hui est déduit de la capacité du jour.
 * Rien n'est bloqué : c'est une suggestion recalculée en permanence.
 */
export function project(all: Session[], p: Progress, now: number, days = 14): ProjectedDay[] {
  const remaining = sortSessions(all).filter((s) => !isDone(p, s.id));
  const today = startOfDay(now);
  const workedToday = sumSeconds(p.timeEntries, { from: today, to: addDays(today, 1) }) / 60;
  const out: ProjectedDay[] = [];
  let idx = 0;
  for (let d = 0; d < days; d++) {
    const date = addDays(today, d);
    let capacity = plannedMinutesForWeekday(p.settings, weekdayIndex(date));
    if (d === 0) capacity = Math.max(0, capacity - workedToday);
    const day: ProjectedDay = { date, capacity: Math.round(capacity), sessions: [] };
    let used = 0;
    while (idx < remaining.length && capacity > 0) {
      const s = remaining[idx];
      const left = s.durationMin; // la séance entière (fractionnable par l'utilisateur)
      if (used > 0 && used + left > capacity * 1.15) break;
      day.sessions.push(s);
      used += left;
      idx++;
      if (used >= capacity) break;
    }
    out.push(day);
  }
  return out;
}

export interface AdvanceStats {
  total: number;
  done: number;
  scheduledToDate: number;
  doneAhead: number;
  pendingFromSchedule: number;
  /** done - scheduledToDate (positif = avance) */
  advance: number;
  repeats: number;
}

export function advanceStats(all: Session[], p: Progress, now: number): AdvanceStats {
  const today = startOfDay(now);
  const mandatory = all.filter((s) => !s.optional);
  let scheduledToDate = 0;
  let doneAhead = 0;
  let pendingFromSchedule = 0;
  let done = 0;
  let repeats = 0;
  for (const s of all) {
    const d = sessionDate(p.settings.startDate, s.week, s.day);
    const isD = isDone(p, s.id);
    if (isD) done++;
    repeats += Math.max(0, (p.sessions[s.id]?.completions || 0) - 1);
    if (s.optional) {
      if (isD && d > today) doneAhead++;
      continue;
    }
    if (d <= today) {
      scheduledToDate++;
      if (!isD) pendingFromSchedule++;
    } else if (isD) doneAhead++;
  }
  const doneMandatory = mandatory.filter((s) => isDone(p, s.id)).length;
  return { total: all.length, done, scheduledToDate, doneAhead, pendingFromSchedule, advance: doneMandatory - scheduledToDate, repeats };
}

export interface WeekTimeStats {
  plannedMin: number;
  actualMin: number;
  ratio: number; // peut dépasser 1
  extraMin: number;
}

export function weekTime(p: Progress, now: number): WeekTimeStats {
  const from = startOfWeek(now);
  const actualMin = sumSeconds(p.timeEntries, { from, to: addDays(from, 7) }) / 60;
  const plannedMin = plannedWeekMinutes(p.settings);
  return { plannedMin, actualMin, ratio: plannedMin ? actualMin / plannedMin : 0, extraMin: Math.max(0, actualMin - plannedMin) };
}

/** Jours d'affilée avec au moins 1 minute de travail (indicatif, jamais culpabilisant). */
export function activeDays(p: Progress, now: number, lookback = 30): number {
  const days = new Set(p.timeEntries.filter((e) => e.start >= addDays(startOfDay(now), -lookback)).map((e) => startOfDay(e.start)));
  return days.size;
}

export function daysSinceLastWork(p: Progress, now: number): number | null {
  if (!p.timeEntries.length) return null;
  const last = Math.max(...p.timeEntries.map((e) => e.end));
  return Math.floor((startOfDay(now) - startOfDay(last)) / 86_400_000);
}

/**
 * Chronomètre global unique (un seul chronomètre actif → pas de double comptage)
 * et agrégations du temps de travail.
 */
import type { TimeEntry, Activity } from './schema';
import { dayKey, startOfDay, startOfMonth, startOfWeek, addDays } from './dates';
import { uid } from './uid';

export interface TimerState {
  sessionId: string | null;
  pageId: string | null;
  subject: string | null;
  /** début du segment en cours (ms) ; null = en pause */
  segmentStart: number | null;
  /** secondes déjà enregistrées pour la séance en cours depuis son ouverture */
  status: 'arrete' | 'en-cours' | 'pause';
  /** objectif de planification imputé (partiel, bloc Banque de France, INET…) */
  goal?: string | null;
  activity?: Activity;
}

export const idleTimer: TimerState = { sessionId: null, pageId: null, subject: null, segmentStart: null, status: 'arrete' };

/** Segments plus longs que ce seuil sont plafonnés (oubli manifeste). */
export const MAX_SEGMENT_SECONDS = 3 * 3600;

/**
 * Clôt le segment en cours et renvoie l'entrée de temps à enregistrer (ou null).
 * Un segment est découpé à minuit pour que les statistiques par jour restent justes.
 */
export function closeSegment(t: TimerState, now: number): TimeEntry[] {
  if (t.segmentStart === null || t.status !== 'en-cours') return [];
  const start = t.segmentStart;
  let end = Math.max(start, now);
  if ((end - start) / 1000 > MAX_SEGMENT_SECONDS) end = start + MAX_SEGMENT_SECONDS * 1000;
  if (end - start < 1000) return [];
  const out: TimeEntry[] = [];
  let cur = start;
  while (cur < end) {
    const midnight = addDays(startOfDay(cur), 1);
    const segEnd = Math.min(end, midnight);
    out.push({
      id: uid('t'),
      start: cur,
      end: segEnd,
      seconds: Math.round((segEnd - cur) / 1000),
      sessionId: t.sessionId,
      pageId: t.pageId,
      subject: t.subject,
      manual: false,
      goal: t.goal ?? null,
      activity: t.activity ?? 'autre',
    });
    cur = segEnd;
  }
  return out.filter((e) => e.seconds > 0);
}

export function liveSeconds(t: TimerState, now: number): number {
  if (t.status !== 'en-cours' || t.segmentStart === null) return 0;
  return Math.min(MAX_SEGMENT_SECONDS, Math.max(0, (now - t.segmentStart) / 1000));
}

export interface TimeFilter {
  sessionId?: string;
  pageId?: string;
  subject?: string;
  from?: number;
  to?: number;
}

export function sumSeconds(entries: TimeEntry[], f: TimeFilter = {}): number {
  let total = 0;
  for (const e of entries) {
    if (f.sessionId !== undefined && e.sessionId !== f.sessionId) continue;
    if (f.pageId !== undefined && e.pageId !== f.pageId) continue;
    if (f.subject !== undefined && e.subject !== f.subject) continue;
    if (f.from !== undefined && e.start < f.from) continue;
    if (f.to !== undefined && e.start >= f.to) continue;
    total += e.seconds;
  }
  return total;
}

export function periodBounds(now: number) {
  return {
    today: { from: startOfDay(now), to: addDays(startOfDay(now), 1) },
    week: { from: startOfWeek(now), to: addDays(startOfWeek(now), 7) },
    month: { from: startOfMonth(now), to: new Date(new Date(now).getFullYear(), new Date(now).getMonth() + 1, 1).getTime() },
  };
}

export function secondsByDay(entries: TimeEntry[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of entries) out[dayKey(e.start)] = (out[dayKey(e.start)] || 0) + e.seconds;
  return out;
}

export function secondsBySubject(entries: TimeEntry[], f: TimeFilter = {}): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of entries) {
    if (f.from !== undefined && e.start < f.from) continue;
    if (f.to !== undefined && e.start >= f.to) continue;
    const k = e.subject || 'libre';
    out[k] = (out[k] || 0) + e.seconds;
  }
  return out;
}

/** Inclut le segment en direct dans un total. */
export function withLive(total: number, t: TimerState, now: number, match: (t: TimerState) => boolean): number {
  return match(t) ? total + liveSeconds(t, now) : total;
}

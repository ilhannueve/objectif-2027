/**
 * Planificateur dynamique par objectifs.
 * - capacité : disponibilités hebdomadaires + exceptions datées (jamais d'heure supposée) ;
 * - priorité : échéance la plus proche / urgence (reste à faire ÷ capacité restante) ;
 * - rééquilibrage : pénalité si un objectif a déjà beaucoup de temps le même jour ;
 * - recalcul permanent à partir du temps réellement effectué : l'avance rapproche
 *   les séances suivantes, le retard les reporte, rien n'est jamais supprimé.
 */
import type { Goal, PlanSnapshot, Progress, Session } from './schema';
import { addDays, dayKey, parseDayKey, startOfDay } from './dates';
import { workedMinutesByGoal, goalOfEntry } from './goals';
import { capacityOf } from './capacity';
import { planPartiels } from './partiels';

export interface PlanItem { goal: string; minutes: number }
export interface PlanDay { date: string; capacity: number; items: PlanItem[]; perso: PlanItem[]; exams: string[] }
export interface GoalStatus {
  goal: Goal;
  targetMin: number;
  workedMin: number;
  remainingMin: number;
  plannedMin: number; // planifié dans l'horizon avant l'échéance
  deficitMin: number; // non planifiable avant l'échéance
  state: 'a-venir' | 'en-cours' | 'termine' | 'echeance-passee';
  progress: number; // peut dépasser 1
}
export interface PlanResult {
  days: PlanDay[];
  goals: GoalStatus[];
  warnings: string[];
  overload: { goal: string; deficitMin: number; deadline: string }[];
}

export { capacityOf };

const SLOT = 30;
const MIN_SLOT = 15;

export function buildPlan(p: Progress, sessions: Session[], now: number, horizonDays = 220): PlanResult {
  const today = dayKey(now);
  const worked = workedMinutesByGoal(p.timeEntries, sessions);
  const byId = new Map(sessions.map((s) => [s.id, s]));
  // Temps déjà travaillé aujourd'hui (dans la capacité)
  const todayStart = startOfDay(now);
  const goalsById = new Map(p.goals.map((g) => [g.id, g]));
  let workedTodayInCap = 0;
  for (const e of p.timeEntries) {
    if (e.start < todayStart) continue;
    const g = goalOfEntry(e, byId);
    const goal = g ? goalsById.get(g) : undefined;
    if (!goal || goal.inCapacity) workedTodayInCap += e.seconds / 60;
  }

  const active = p.goals.filter((g) => g.active);
  // Partiels : répartition calculée par le planificateur dédié (dates et heures des épreuves)
  const pp = planPartiels(p, sessions, now);
  const managed = new Set(pp.subjects.map((s) => s.exam.goalId));
  const ppByDate = new Map<string, { goal: string; minutes: number }[]>();
  for (const d of pp.days) {
    const agg = new Map<string, number>();
    for (const s of d.sessions) agg.set(s.goalId, (agg.get(s.goalId) || 0) + s.minutes);
    ppByDate.set(d.date, [...agg.entries()].map(([goal, minutes]) => ({ goal, minutes })));
  }
  const ppSubject = new Map(pp.subjects.map((s) => [s.exam.goalId, s]));
  const remaining = new Map<string, number>();
  for (const g of active) remaining.set(g.id, managed.has(g.id) ? 0 : Math.max(0, g.hours * 60 - (worked[g.id] || 0)));
  const planned = new Map<string, number>();

  // Dates et capacités de l'horizon
  const dates: string[] = [];
  const caps: number[] = [];
  for (let i = 0; i < horizonDays; i++) {
    const d = dayKey(addDays(startOfDay(now), i));
    dates.push(d);
    let c = capacityOf(p.availability, d);
    if (i === 0) c = Math.max(0, c - workedTodayInCap);
    caps.push(c);
  }
  // Capacité cumulée inversée pour estimer la capacité restante avant une échéance
  const cumCap: number[] = [];
  caps.reduce((acc, c, i) => ((cumCap[i] = acc + c), acc + c), 0);
  const capBetween = (i: number, deadline: string, includeDeadline = false) => {
    let j = dates.findIndex((d) => (includeDeadline ? d > deadline : d >= deadline));
    if (j < 0) j = dates.length;
    if (j <= i) return 0;
    return cumCap[j - 1] - (i > 0 ? cumCap[i - 1] : 0);
  };

  const examsByDate = new Map<string, string[]>();
  for (const u of p.uniExams) examsByDate.set(u.date, [...(examsByDate.get(u.date) || []), `${u.subject}${u.start ? ` (${u.start}${u.end ? '–' + u.end : ''})` : ' (horaire à compléter)'}`]);

  // Un examen l'après-midi laisse la matinée pour une dernière révision de la matière
  const afternoonExamGoals = new Set(p.uniExams.filter((u) => u.start && u.start >= '13:00').map((u) => u.goalId));
  const lastPlanned = new Map<string, number>();
  const days: PlanDay[] = [];
  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    let cap = caps[i];
    const day: PlanDay = { date, capacity: Math.round(caps[i]), items: [], perso: [], exams: examsByDate.get(date) || [] };
    const today: Record<string, number> = {};
    for (const it of ppByDate.get(date) || []) {
      const m = Math.min(it.minutes, cap);
      if (m <= 0) continue;
      today[it.goal] = (today[it.goal] || 0) + m;
      planned.set(it.goal, (planned.get(it.goal) || 0) + m);
      lastPlanned.set(it.goal, i);
      cap -= m;
    }
    const allowedToday = (g: Goal) =>
      g.inCapacity && (remaining.get(g.id) || 0) > 0.5 && date >= g.startDate && (date < g.deadline || (date === g.deadline && afternoonExamGoals.has(g.id) && (today[g.id] || 0) < 60));
    const give = (g: Goal, want: number) => {
      const rem = remaining.get(g.id)!;
      let m = Math.min(want, cap, Math.ceil(rem / 5) * 5);
      if (date === g.deadline) m = Math.min(m, 60 - (today[g.id] || 0));
      if (m < 5) return 0;
      today[g.id] = (today[g.id] || 0) + m;
      remaining.set(g.id, Math.max(0, rem - m));
      planned.set(g.id, (planned.get(g.id) || 0) + m);
      lastPlanned.set(g.id, i);
      cap -= m;
      return m;
    };

    // 1) Réservation obligatoire (échéance la plus proche d'abord) : ce qui ne pourra plus être fait plus tard
    const deadlines = [...new Set(active.filter((g) => g.inCapacity && (remaining.get(g.id) || 0) > 0.5).map((g) => g.deadline))].sort();
    for (const d of deadlines) {
      if (cap < 5) break;
      const group = active.filter((g) => g.inCapacity && g.deadline <= d && !managed.has(g.id));
      const demand = group.reduce((a, g) => a + (remaining.get(g.id) || 0), 0);
      const later = capBetween(i + 1, d);
      let must = demand - later;
      let guard = 0;
      while (must >= 5 && cap >= 5 && guard++ < 60) {
        const elig = group.filter(allowedToday).sort((x, y) => x.deadline.localeCompare(y.deadline) || (today[x.id] || 0) - (today[y.id] || 0) || remaining.get(y.id)! - remaining.get(x.id)!);
        if (!elig.length) break;
        const got = give(elig[0], Math.min(SLOT, must));
        if (!got) break;
        must -= got;
      }
    }

    // 2) Répartition équilibrée du temps restant (urgence × rotation × équilibre du jour)
    let guard = 0;
    while (cap >= MIN_SLOT && guard++ < 100) {
      const cands = active.filter(allowedToday);
      if (!cands.length) break;
      let best: Goal | null = null;
      let bestScore = -Infinity;
      for (const g of cands) {
        let demand = 0;
        for (const h of active) if (h.inCapacity && h.deadline <= g.deadline) demand += remaining.get(h.id) || 0;
        const u = Math.max(demand / Math.max(1, capBetween(i, g.deadline)), (remaining.get(g.id) || 0) / Math.max(1, capBetween(i, g.deadline)));
        const balance = 1 / (1 + (today[g.id] || 0) / 45);
        const since = i - (lastPlanned.get(g.id) ?? i - 3);
        const rotation = 1 + Math.min(10, Math.max(0, since)) * 0.25;
        const score = u * (1 + (5 - g.priority) * 0.05) * balance * rotation;
        if (score > bestScore) {
          bestScore = score;
          best = g;
        }
      }
      if (!best || !give(best, SLOT)) break;
    }
    day.items = Object.entries(today).map(([goal, minutes]) => ({ goal, minutes }));
    // Objectifs personnels hors capacité : rythme régulier suggéré (jours de travail uniquement)
    for (const g of active.filter((x) => !x.inCapacity && date >= x.startDate && date < x.deadline && (remaining.get(x.id) || 0) > 0)) {
      const daysLeft = Math.max(1, dates.slice(i).filter((d) => d < g.deadline).length);
      const per = Math.max(10, Math.min(30, Math.round((remaining.get(g.id)! / daysLeft) / 5) * 5 || 10));
      if (caps[i] > 0 || i === 0) day.perso.push({ goal: g.id, minutes: per });
    }
    days.push(day);
  }

  const warnings: string[] = [];
  const overload: PlanResult['overload'] = [];
  const goals: GoalStatus[] = p.goals.map((g) => {
    const targetMin = g.hours * 60;
    const workedMin = worked[g.id] || 0;
    const rem = Math.max(0, targetMin - workedMin);
    const pl = planned.get(g.id) || 0;
    const ps = ppSubject.get(g.id);
    const deficit = ps ? ps.shortageMin : g.inCapacity && g.active && g.deadline > today ? Math.max(0, Math.round(rem - pl)) : 0;
    let state: GoalStatus['state'] = 'en-cours';
    if (rem <= 0.5) state = 'termine';
    else if (ps ? ps.status === 'termine' : g.deadline <= today) state = 'echeance-passee';
    else if (g.startDate > today) state = 'a-venir';
    if (deficit >= 15) overload.push({ goal: g.id, deficitMin: deficit, deadline: g.deadline });
    return { goal: g, targetMin, workedMin, remainingMin: rem, plannedMin: pl, deficitMin: deficit, state, progress: targetMin ? workedMin / targetMin : 0 };
  });
  if (overload.length) {
    const total = overload.reduce((a, o) => a + o.deficitMin, 0);
    warnings.push(`Charge irréaliste : ${Math.round(total / 60 * 10) / 10} h ne peuvent pas être placées avant leur échéance avec vos disponibilités actuelles.`);
  }
  return { days, goals, warnings, overload };
}

/**
 * Proposition de réorganisation : ajoute progressivement 15 min aux jours précédant
 * l'échéance la plus contraignante jusqu'à résorber la surcharge (plafond 6 h/jour).
 * C'est une proposition : l'utilisateur la valide ou la modifie (jamais d'heure supposée).
 */
export function overloadProposal(p: Progress, plan: PlanResult, now: number, sessions: Session[] = []): { date: string; minutes: number }[] {
  if (!plan.overload.length) return [];
  const today = dayKey(now);
  const extra = new Map<string, number>();
  let current = plan;
  const target = plan.overload.reduce((a, o) => (o.deadline < a ? o.deadline : a), plan.overload[0].deadline);
  const pending = (pl: PlanResult) => pl.overload.filter((o) => o.deadline <= addDaysKey(target, 14));
  for (let iter = 0; iter < 200 && pending(current).length; iter++) {
    const first = pending(current).reduce((a, o) => (o.deadline < a.deadline ? o : a));
    const span: string[] = [];
    for (let i = 0; ; i++) {
      const d = dayKey(addDays(startOfDay(now), i));
      if (d >= first.deadline) break;
      span.push(d);
    }
    const base = (d: string) => capacityOf(p.availability, d) + (extra.get(d) || 0);
    const cand = span.filter((d) => base(d) < 360).sort((x, y) => base(x) - base(y));
    if (!cand.length) break;
    extra.set(cand[0], (extra.get(cand[0]) || 0) + 15);
    const trial: Progress = { ...p, availability: { ...p.availability, exceptions: mergeExceptions(p, extra) } };
    current = buildPlan(trial, sessions, now, 40);
  }
  return [...extra.entries()].filter(([d]) => d >= today).sort().map(([date, m]) => ({ date, minutes: capacityOf(p.availability, date) + m }));
}

function addDaysKey(key: string, n: number) {
  return dayKey(addDays(parseDayKey(key).getTime(), n));
}

function mergeExceptions(p: Progress, extra: Map<string, number>) {
  const map = new Map(p.availability.exceptions.map((e) => [e.date, { ...e }]));
  for (const [d, m] of extra) map.set(d, { date: d, minutes: capacityOf(p.availability, d) + m, note: 'Proposition de réorganisation' });
  return [...map.values()];
}

export function snapshotPlan(plan: PlanResult, now: number, days = 200): PlanSnapshot {
  return { createdAt: now, days: plan.days.slice(0, days).map((d) => ({ date: d.date, items: d.items.map((i) => ({ ...i })) })) };
}

/** Avance (+) ou retard (−) en minutes par rapport au planning initial, jusqu'à aujourd'hui inclus. */
export function deltaVsInitial(p: Progress, sessions: Session[], now: number): { planned: number; actual: number; delta: number } | null {
  if (!p.initialPlan) return null;
  const today = dayKey(now);
  const start = p.initialPlan.days[0]?.date;
  if (!start) return null;
  const planned = p.initialPlan.days.filter((d) => d.date <= today).reduce((a, d) => a + d.items.reduce((x, i) => x + i.minutes, 0), 0);
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const goalsById = new Map(p.goals.map((g) => [g.id, g]));
  const from = parseDayKey(start).getTime();
  let actual = 0;
  for (const e of p.timeEntries) {
    if (e.start < from) continue;
    const g = goalOfEntry(e, byId);
    const goal = g ? goalsById.get(g) : undefined;
    if (goal && !goal.inCapacity) continue;
    actual += e.seconds / 60;
  }
  return { planned: Math.round(planned), actual: Math.round(actual), delta: Math.round(actual - planned) };
}

export function minutesLabel(m: number): string {
  const r = Math.round(m);
  const h = Math.floor(Math.abs(r) / 60);
  const mm = Math.abs(r) % 60;
  const sign = r < 0 ? '−' : '';
  return h ? `${sign}${h} h${mm ? ' ' + String(mm).padStart(2, '0') : ''}` : `${sign}${mm} min`;
}

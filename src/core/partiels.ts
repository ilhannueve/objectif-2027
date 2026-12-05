/**
 * Planificateur dédié aux partiels universitaires.
 *
 * 1. Volume nécessaire par matière : objectif de l'utilisateur (initialisé par la recommandation
 *    calculée selon la durée et le type d'épreuve) moins le temps déjà travaillé.
 * 2. Temps disponible : disponibilités réelles jour par jour (jamais d'heure supposée), en tenant
 *    compte de l'heure des épreuves :
 *    - aucune révision pendant une épreuve ni d'une matière après son examen ;
 *    - le matin d'un examen de l'après-midi (ou entre deux épreuves séparées d'au moins 1 h),
 *      une révision finale de 60 min maximum de cette matière ;
 *    - après la dernière épreuve du jour, le temps restant sert aux examens suivants.
 * 3. Répartition : si le temps manque, la couverture du volume recommandé est équitable entre les
 *    matières (même pourcentage pour un groupe d'échéances contraint), puis placement jour par jour
 *    en commençant par l'examen le plus proche. Séances de 2 h maximum.
 * 4. Recalcul permanent : après chaque séance (temps travaillé) et chaque examen (matière retirée,
 *    temps redistribué). Une matière non révisée reste dans l'historique avec son reste.
 */
import type { Goal, Progress, Session, UniExam } from './schema';
import { addDays, dayKey, parseDayKey, startOfDay } from './dates';
import { capacityOf } from './capacity';
import { goalOfEntry, parseHHMM, recommendedMinutes, workedMinutesByGoal } from './goals';

export const SESSION_MAX = 120;
export const NORMAL_DAY = 120;
export const FINAL_REVIEW_MAX = 60;

export type ActivityKind = 'cours' | 'exercices' | 'chrono' | 'finale' | 'oral' | 'methode';

export interface PartielSession {
  date: string;
  goalId: string;
  examId: string;
  subject: string;
  minutes: number;
  moment: string;
  overtime: boolean;
  /** minutes de la séance au-delà de l'objectif normal du jour (2 h en semaine, 0 le week-end) */
  extraMin: number;
  extraKind: 'heures-sup' | 'week-end' | null;
  chapter: string;
  activity: string;
  kind: ActivityKind;
}

export interface PartielSubject {
  exam: UniExam;
  goal: Goal | undefined;
  rank: number;
  start: number | null; // horodatage de début (null si horaire inconnu)
  end: number; // horodatage de fin (fin de journée si inconnu)
  status: 'a-venir' | 'en-cours' | 'termine';
  recommendedMin: number;
  targetMin: number;
  workedMin: number;
  remainingMin: number; // objectif − réalisé
  plannedMin: number; // placé dans les jours disponibles
  shortageMin: number; // reste non plaçable avant l'examen
  coverage: number; // (réalisé + planifié) / objectif
  priority: 1 | 2 | 3;
  priorityLabel: string;
  sessions: PartielSession[];
}

export interface PartielDay {
  date: string;
  capacity: number; // minutes disponibles (aujourd'hui : déjà travaillé déduit)
  isWeekend: boolean;
  /** objectif normal du jour : 2 h les jours habituellement travaillés, 0 sinon */
  normalMin: number;
  /** minutes planifiées au-delà de l'objectif normal (heures supplémentaires ou journée de week-end activée) */
  extraMin: number;
  exams: { exam: UniExam; label: string; done: boolean }[];
  sessions: PartielSession[];
  freeMin: number;
}

export interface PartielPlan {
  subjects: PartielSubject[];
  days: PartielDay[];
  firstDay: string;
  lastExamDay: string | null;
  totals: { recommendedMin: number; targetMin: number; workedMin: number; remainingMin: number; plannedMin: number; shortageMin: number; availableMin: number; normalAvailableMin: number; extraPlannedMin: number };
}

const at = (dateKey: string, minutes: number) => {
  const d = parseDayKey(dateKey);
  d.setHours(0, minutes, 0, 0);
  return d.getTime();
};

export function examTimes(u: UniExam): { start: number | null; end: number } {
  const s = parseHHMM(u.start);
  const e = parseHHMM(u.end);
  const start = s === null ? null : at(u.date, s);
  const end = s !== null && e !== null && e > s ? at(u.date, e) : s !== null ? at(u.date, s + 120) : at(u.date, 23 * 60 + 59);
  return { start, end };
}

const fmt = (min: number) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`.replace('h00', 'h');
/** Granularité des séances : 15 minutes. */
const floor5 = (m: number) => Math.max(0, Math.floor(m / 15) * 15);

interface DayModel {
  date: string;
  capacity: number;
  windows: { goalId: string; examId: string; minutes: number; label: string }[];
  after: number;
  afterLabel: string;
  examsOfDay: UniExam[];
}

function isPartielGoal(g: Goal | undefined) {
  return !!g && g.track === 'partiels';
}

/** Modélise une journée : capacité, révisions finales autorisées avant une épreuve, temps après les épreuves. */
function modelDay(date: string, capacity: number, exams: UniExam[], now: number, isToday: boolean): DayModel {
  const known = exams.filter((e) => parseHHMM(e.start) !== null).sort((a, b) => parseHHMM(a.start)! - parseHHMM(b.start)!);
  const unknown = exams.filter((e) => parseHHMM(e.start) === null);
  const windows: DayModel['windows'] = [];
  let left = capacity;
  let prevEnd: number | null = null;
  const nowMin = isToday ? Math.round((now - startOfDay(now)) / 60000) : -1;
  for (const e of known) {
    const s = parseHHMM(e.start)!;
    const en = parseHHMM(e.end) ?? s + 120;
    let w = 0;
    let label = '';
    if (prevEnd === null && s >= 13 * 60) {
      w = FINAL_REVIEW_MAX;
      label = `le matin, avant l’épreuve de ${fmt(s)}`;
    } else if (prevEnd !== null && s - prevEnd >= 60) {
      w = Math.min(FINAL_REVIEW_MAX, s - prevEnd);
      label = `entre les épreuves (${fmt(prevEnd)}–${fmt(s)})`;
    }
    if (isToday && nowMin >= s) w = 0;
    w = Math.min(w, left);
    if (w > 0) {
      windows.push({ goalId: e.goalId, examId: e.id, minutes: w, label });
      left -= w;
    }
    prevEnd = Math.max(prevEnd ?? 0, en);
  }
  let afterLabel = '';
  if (prevEnd !== null) afterLabel = `après l’épreuve (fin à ${fmt(prevEnd)})`;
  if (unknown.length) afterLabel = (afterLabel ? afterLabel + ', ' : '') + 'en dehors de l’horaire de l’oral (à préciser)';
  return { date, capacity, windows, after: Math.max(0, left), afterLabel, examsOfDay: exams };
}

/** Matière dont le libellé indique une méthode (note de synthèse) ou un oral. */
function kindOf(u: UniExam): 'oral' | 'methode' | 'ecrit' {
  if (u.kind === 'oral') return 'oral';
  if (/synth[eè]se/i.test(u.subject)) return 'methode';
  return 'ecrit';
}

function describe(u: UniExam, fraction: number, isFinal: boolean, isLast: boolean, count = 2): { activity: string; kind: ActivityKind } {
  const k = kindOf(u);
  if (k === 'oral' && count === 1) return { activity: 'Préparer le plan de l’exposé, le présenter à voix haute (10 min) et anticiper les questions', kind: 'oral' };
  if (k === 'oral') return isLast || isFinal ? { activity: 'Répétition finale chronométrée de l’exposé (10 min) et questions de discussion', kind: 'oral' } : { activity: 'Préparer le plan de l’exposé, puis le présenter à voix haute et anticiper les questions', kind: 'oral' };
  if (isFinal) return { activity: 'Révision finale : fiches, flashcards, points clés (pas de nouvelle notion)', kind: 'finale' };
  if (k === 'methode') {
    if (fraction < 0.3) return { activity: 'Méthode : lecture de la commande, dépouillement d’un dossier, construction du plan', kind: 'methode' };
    if (isLast) return { activity: 'Relecture de mes copies et des corrigés, liste des erreurs à éviter', kind: 'finale' };
    return { activity: 'Note de synthèse chronométrée sur un sujet d’annales', kind: 'chrono' };
  }
  if (fraction < 0.45) return { activity: 'Révision du cours et fiches de synthèse', kind: 'cours' };
  if (fraction < 0.8 && !isLast) return { activity: 'QCM et exercices d’application', kind: 'exercices' };
  if (isLast) return { activity: 'Entraînement chronométré (sujet type) puis révision des points faibles', kind: 'chrono' };
  return { activity: 'Entraînement chronométré : sujet type ou annales', kind: 'chrono' };
}

function chaptersFor(u: UniExam, kind: ActivityKind, coursIdx: number, coursCount: number, exIdx: number, exCount: number): string {
  const ch = u.chapters.filter((c) => c.trim());
  if (kind === 'oral') return 'Sujets possibles de l’exposé-discussion';
  if (!ch.length) return 'À renseigner : ajoutez les chapitres de votre cours';
  if (kind === 'finale' || kind === 'chrono') return 'Tous les chapitres';
  const slice = (i: number, n: number) => {
    const per = ch.length / Math.max(1, n);
    const a = Math.floor(i * per), b = Math.max(a + 1, Math.floor((i + 1) * per));
    const part = ch.slice(a, Math.min(b, ch.length));
    return part.length ? part.join(' · ') : ch[ch.length - 1];
  };
  if (kind === 'cours' || kind === 'methode') return slice(coursIdx, coursCount);
  return slice(exIdx, exCount);
}

/** Calcule le planning des partiels à partir d'aujourd'hui. */
export function planPartiels(p: Progress, sessions: Session[], now: number): PartielPlan {
  const today = dayKey(now);
  const goals = new Map(p.goals.map((g) => [g.id, g]));
  const exams = p.uniExams.filter((u) => isPartielGoal(goals.get(u.goalId)) && goals.get(u.goalId)!.active);
  const worked = workedMinutesByGoal(p.timeEntries, sessions);
  const byId = new Map(sessions.map((s) => [s.id, s]));

  // Temps déjà travaillé aujourd'hui (dans la capacité) : déduit de la capacité du jour
  const t0 = startOfDay(now);
  let workedToday = 0;
  for (const e of p.timeEntries) {
    if (e.start < t0) continue;
    const g = goalOfEntry(e, byId);
    const goal = g ? goals.get(g) : undefined;
    if (!goal || goal.inCapacity) workedToday += e.seconds / 60;
  }

  const ordered = exams.slice().sort((a, b) => {
    const ta = examTimes(a), tb = examTimes(b);
    return (ta.start ?? ta.end) - (tb.start ?? tb.end);
  });
  const upcoming = ordered.filter((u) => examTimes(u).end > now);
  const lastExamDay = upcoming.length ? upcoming[upcoming.length - 1].date : null;

  // Journées de la période : d'aujourd'hui au dernier examen
  const days: DayModel[] = [];
  if (lastExamDay) {
    for (let i = 0; ; i++) {
      const d = dayKey(addDays(t0, i));
      if (d > lastExamDay) break;
      let cap = capacityOf(p.availability, d);
      if (d === today) cap = Math.max(0, cap - workedToday);
      days.push(modelDay(d, Math.round(cap), upcoming.filter((u) => u.date === d), now, d === today));
    }
  }

  // Besoin restant par matière
  const need = new Map<string, number>();
  for (const u of upcoming) {
    const g = goals.get(u.goalId)!;
    need.set(u.id, Math.max(0, g.hours * 60 - (worked[u.goalId] || 0)));
  }

  // Capacité utilisable par l'ensemble des matières jusqu'à l'examen k (inclus) : jours précédents
  // entiers + fenêtres de révision finale du jour de l'examen pour les épreuves déjà dans le groupe.
  const prefixCap = (k: number) => {
    const u = upcoming[k];
    let c = 0;
    const ids = new Set(upcoming.slice(0, k + 1).map((x) => x.id));
    for (const d of days) {
      if (d.date < u.date) c += d.capacity;
      else if (d.date === u.date) c += d.windows.filter((w) => ids.has(w.examId)).reduce((a, w) => a + w.minutes, 0);
    }
    return c;
  };

  // Objectifs équitables (même taux de couverture dans un groupe d'échéances contraint)
  const target = new Map<string, number>();
  let used = 0;
  let i0 = 0;
  while (i0 < upcoming.length) {
    let best = Infinity, bi = -1, cum = 0;
    for (let k = i0; k < upcoming.length; k++) {
      cum += need.get(upcoming[k].id)!;
      if (cum <= 0) continue;
      const r = (prefixCap(k) - used) / cum;
      if (r < best) {
        best = r;
        bi = k;
      }
    }
    if (bi < 0) {
      for (let k = i0; k < upcoming.length; k++) target.set(upcoming[k].id, need.get(upcoming[k].id)!);
      break;
    }
    const rho = Math.max(0, Math.min(1, best));
    for (let j = i0; j <= bi; j++) {
      const t = floor5(need.get(upcoming[j].id)! * rho);
      target.set(upcoming[j].id, t);
      used += t;
    }
    i0 = bi + 1;
  }

  // Placement jour par jour, en commençant par l'examen le plus proche.
  // Les révisions finales (avant l'épreuve) sont réservées d'abord dans l'objectif de chaque matière.
  const windowRes = new Map<string, number>();
  for (const d of days) for (const w of d.windows) {
    const t = target.get(w.examId) || 0;
    const already = windowRes.get(w.examId) || 0;
    windowRes.set(w.examId, already + floor5(Math.min(w.minutes, Math.max(0, t - already))));
  }
  const rem = new Map([...target].map(([k, v]) => [k, v - (windowRes.get(k) || 0)]));
  const winRem = new Map(windowRes);
  const placed: PartielSession[] = [];
  const dayData = days.map(() => ({ sessions: [] as PartielSession[], used: 0, afterLeft: 0, perSubject: new Map<string, number>() }));
  const pushOn = (i: number, u: UniExam, minutes: number, moment: string) => {
    const dd = dayData[i];
    const s: PartielSession = { date: days[i].date, goalId: u.goalId, examId: u.id, subject: u.subject, minutes, moment, overtime: false, extraMin: 0, extraKind: null, chapter: '', activity: '', kind: 'cours' };
    dd.used += minutes;
    dd.sessions.push(s);
    placed.push(s);
  };
  const afterMoment = (i: number) => {
    const d = days[i];
    return d.examsOfDay.length && d.afterLabel ? d.afterLabel : `séance ${dayData[i].sessions.length + 1}`;
  };
  const fillAfter = (i: number, budget: Map<string, number>) => {
    const d = days[i];
    const dd = dayData[i];
    let n = 0;
    while (dd.afterLeft >= 15 && n++ < 20) {
      const cands = upcoming.filter((u) => u.date > d.date && (budget.get(u.id) || 0) >= 15);
      if (!cands.length) break;
      const u = cands.find((c) => (dd.perSubject.get(c.id) || 0) < SESSION_MAX) ?? cands[0];
      const already = dd.perSubject.get(u.id) || 0;
      const room = already >= SESSION_MAX ? SESSION_MAX : SESSION_MAX - already;
      const m = floor5(Math.min(room, dd.afterLeft, budget.get(u.id) || 0));
      if (m < 15) break;
      pushOn(i, u, m, afterMoment(i));
      dd.perSubject.set(u.id, already + m);
      budget.set(u.id, (budget.get(u.id) || 0) - m);
      dd.afterLeft -= m;
    }
  };
  // 1re passe : objectifs équitables
  days.forEach((d, i) => {
    for (const w of d.windows) {
      const u = upcoming.find((x) => x.id === w.examId)!;
      const m = floor5(Math.min(w.minutes, winRem.get(u.id) || 0));
      if (m >= 15) {
        pushOn(i, u, m, w.label);
        winRem.set(u.id, (winRem.get(u.id) || 0) - m);
      }
    }
    dayData[i].afterLeft = d.after;
    fillAfter(i, rem);
  });
  // 2e passe : le temps resté libre complète les matières suivantes, sans dépasser leur besoin réel
  const extra = new Map(upcoming.map((u) => [u.id, (need.get(u.id) || 0) - placed.filter((s) => s.examId === u.id).reduce((a, s) => a + s.minutes, 0)]));
  days.forEach((_, i) => fillAfter(i, extra));
  // les séances d'une journée sont présentées dans l'ordre : révisions finales, puis après les épreuves
  const outDays: PartielDay[] = days.map((d, i) => {
    const wd = parseDayKey(d.date).getDay();
    // Objectif normal : disponibilité habituelle du jour, plafonnée à 2 h (0 le week-end par défaut)
    const habitual = p.availability.weekly[(wd + 6) % 7] ?? 0;
    const normalMin = Math.min(NORMAL_DAY, habitual);
    let cum = 0;
    for (const s of dayData[i].sessions) {
      const before = cum;
      cum += s.minutes;
      s.extraMin = Math.max(0, cum - Math.max(normalMin, before));
      s.overtime = s.extraMin > 0;
      s.extraKind = s.overtime ? (normalMin === 0 ? 'week-end' : 'heures-sup') : null;
    }
    return {
      date: d.date,
      capacity: d.capacity,
      isWeekend: wd === 0 || wd === 6,
      normalMin,
      extraMin: dayData[i].sessions.reduce((a, s) => a + s.extraMin, 0),
      exams: d.examsOfDay.map((e) => {
        const st = parseHHMM(e.start), en = parseHHMM(e.end);
        return { exam: e, label: st !== null ? `${fmt(st)}${en !== null ? '–' + fmt(en) : ''}` : 'horaire à compléter', done: examTimes(e).end <= now };
      }),
      sessions: dayData[i].sessions,
      freeMin: Math.max(0, d.capacity - dayData[i].used),
    };
  });

  // Contenu de chaque séance : type d'exercice et chapitres
  for (const u of upcoming) {
    const list = placed.filter((s) => s.examId === u.id).sort((x, y) => x.date.localeCompare(y.date));
    const total = list.reduce((a, s) => a + s.minutes, 0);
    let cum = 0;
    const descr = list.map((s, i) => {
      const isFinal = s.date === u.date;
      const r = describe(u, total ? cum / total : 0, isFinal, i === list.length - 1, list.length);
      cum += s.minutes;
      return r;
    });
    const coursIdx = descr.map((d) => d.kind === 'cours' || d.kind === 'methode');
    const exIdx = descr.map((d) => d.kind === 'exercices');
    const cc = coursIdx.filter(Boolean).length, ec = exIdx.filter(Boolean).length;
    let ci = 0, ei = 0;
    list.forEach((s, i) => {
      s.activity = descr[i].activity;
      s.kind = descr[i].kind;
      s.chapter = chaptersFor(u, s.kind, ci, cc, ei, ec);
      if (coursIdx[i]) ci++;
      if (exIdx[i]) ei++;
    });
  }

  // Synthèse par matière (toutes, y compris les épreuves passées pour l'historique)
  const subjects: PartielSubject[] = ordered.map((u, rank) => {
    const g = goals.get(u.goalId);
    const { start, end } = examTimes(u);
    const status: PartielSubject['status'] = end <= now ? 'termine' : start !== null && now >= start ? 'en-cours' : 'a-venir';
    const targetMin = Math.round((g?.hours || 0) * 60);
    const workedMin = Math.round(worked[u.goalId] || 0);
    const remainingMin = Math.max(0, targetMin - workedMin);
    const ss = placed.filter((s) => s.examId === u.id);
    const plannedMin = ss.reduce((a, s) => a + s.minutes, 0);
    const shortageMin = status === 'a-venir' ? Math.max(0, remainingMin - plannedMin) : 0;
    const coverage = targetMin ? Math.min(1, (workedMin + plannedMin) / targetMin) : 1;
    const daysLeft = Math.round((startOfDay(end) - t0) / 86_400_000);
    const nextUpcoming = upcoming[0]?.id === u.id;
    let priority: 1 | 2 | 3 = 3;
    if (status !== 'termine' && (nextUpcoming || daysLeft <= 2)) priority = 1;
    else if (status !== 'termine' && daysLeft <= 5) priority = 2;
    const priorityLabel = status === 'termine' ? 'Épreuve passée' : priority === 1 ? 'Priorité 1 — immédiate' : priority === 2 ? 'Priorité 2 — haute' : 'Priorité 3 — à préparer ensuite';
    return { exam: u, goal: g, rank: rank + 1, start, end, status, recommendedMin: recommendedMinutes(u), targetMin, workedMin, remainingMin, plannedMin, shortageMin, coverage, priority, priorityLabel, sessions: ss };
  });

  const up = subjects.filter((s) => s.status !== 'termine');
  return {
    subjects,
    days: outDays,
    firstDay: today,
    lastExamDay,
    totals: {
      recommendedMin: up.reduce((a, s) => a + s.recommendedMin, 0),
      targetMin: up.reduce((a, s) => a + s.targetMin, 0),
      workedMin: up.reduce((a, s) => a + s.workedMin, 0),
      remainingMin: up.reduce((a, s) => a + s.remainingMin, 0),
      plannedMin: up.reduce((a, s) => a + s.plannedMin, 0),
      shortageMin: up.reduce((a, s) => a + s.shortageMin, 0),
      availableMin: days.reduce((a, d) => a + d.capacity, 0),
      normalAvailableMin: outDays.reduce((a, d) => a + Math.min(d.normalMin, d.capacity), 0),
      extraPlannedMin: outDays.reduce((a, d) => a + d.extraMin, 0),
    },
  };
}

export interface PartielProposals {
  weekends: { date: string; gainMin: number }[];
  extraPerWeekday: { minutes: number; dates: string[]; remainingShortageMin: number } | null;
  /** week-ends travaillés (2 h) + minutes supplémentaires par jour de semaine */
  combined: { weekendDates: string[]; minutes: number; dates: string[]; remainingShortageMin: number } | null;
}

/** Options pour combler un manque, calculées par simulation. Rien n'est appliqué sans validation. */
export function partielProposals(p: Progress, sessions: Session[], now: number, plan: PartielPlan): PartielProposals {
  const out: PartielProposals = { weekends: [], extraPerWeekday: null, combined: null };
  if (plan.totals.shortageMin < 15 || !plan.lastExamDay) return out;
  const withEx = (ex: { date: string; minutes: number }[]): Progress => {
    const map = new Map(p.availability.exceptions.map((e) => [e.date, { ...e }]));
    for (const e of ex) map.set(e.date, { date: e.date, minutes: e.minutes, note: 'Simulation' });
    return { ...p, availability: { ...p.availability, exceptions: [...map.values()] } };
  };
  for (const d of plan.days) {
    if (!d.isWeekend || capacityOf(p.availability, d.date) > 0 || d.date >= plan.lastExamDay) continue;
    const sim = planPartiels(withEx([{ date: d.date, minutes: NORMAL_DAY }]), sessions, now);
    out.weekends.push({ date: d.date, gainMin: plan.totals.shortageMin - sim.totals.shortageMin });
  }
  const weekdays = plan.days.filter((d) => !d.isWeekend && capacityOf(p.availability, d.date) > 0 && d.date <= plan.lastExamDay!).map((d) => d.date);
  if (weekdays.length) {
    let found: PartielProposals['extraPerWeekday'] = null;
    for (let x = 15; x <= 240; x += 15) {
      const sim = planPartiels(withEx(weekdays.map((d) => ({ date: d, minutes: capacityOf(p.availability, d) + x }))), sessions, now);
      found = { minutes: x, dates: weekdays, remainingShortageMin: sim.totals.shortageMin };
      if (sim.totals.shortageMin < 15) break;
    }
    out.extraPerWeekday = found;
    if (out.weekends.length) {
      const we = out.weekends.map((w) => ({ date: w.date, minutes: NORMAL_DAY }));
      for (let x = 0; x <= 240; x += 15) {
        const sim = planPartiels(withEx([...we, ...weekdays.map((d) => ({ date: d, minutes: capacityOf(p.availability, d) + x }))]), sessions, now);
        out.combined = { weekendDates: we.map((w) => w.date), minutes: x, dates: weekdays, remainingShortageMin: sim.totals.shortageMin };
        if (sim.totals.shortageMin < 15) break;
      }
    }
  }
  return out;
}

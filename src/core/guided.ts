/**
 * Moteur des journées guidées (programme S02–S05).
 * - une journée = cinq blocs (90 + 60 + 45 + 30 + 15 min par défaut, total plafonné à 240 min, pauses hors temps) ;
 * - ordre relatif du cahier conservé ; une journée nouvelle par jour de travail ; reprise du bloc en cours ;
 * - rappels espacés J+1, J+3, J+7, J+14 puis J+30, jamais un dimanche (retour à J+1 après une erreur) ;
 * - une fois par semaine, le bloc de 60 min peut être remplacé par le cas de la semaine (atelier mis en réserve) ;
 * - lire un cours ne vaut jamais réussite ; une autoévaluation n'est jamais une note de concours.
 */
import type { Attempt, GuidedState, Progress, Session } from './schema';
import { GuidedStateSchema } from './schema';
import { addDays, dayKey, parseDayKey, weekdayIndex } from './dates';
import type { ProgBlock, ProgCase, ProgDay, Programme } from './prepa';
import { ORAL_RE, WITHDRAWN_RE } from './ecrits';

export const MAX_DAY_MIN = 240;
export const DEFAULT_MINUTES = [90, 60, 45, 30, 15];
/** Écart (jours civils) avant le rappel suivant : J+1, puis +2 (J+3), +4 (J+7), +7 (J+14), +16 (J+30). */
export const REVIEW_STEPS = [1, 2, 4, 7, 16];
export const REVIEW_LABELS = ['J+1', 'J+3', 'J+7', 'J+14', 'J+30'];
/** Un rappel qui tomberait un dimanche passe au lundi (dimanche entièrement libre). */
export const notSunday = (key: string) => (weekdayIndex(parseDayKey(key)) === 6 ? addDay(key, 1) : key);
/** Temps moyen d'un rappel (minutes) pour remplir le bloc de 15 min sans le dépasser. */
export const MIN_PER_RECALL = 1.5;

export const emptyGuided = (): GuidedState => GuidedStateSchema.parse({});

export const addDay = (key: string, n: number) => dayKey(addDays(parseDayKey(key).getTime(), n));

/** Durées des blocs : entières, ≥ 5 min et total ≤ 240 min (réduction proportionnelle si besoin). */
export function normalizeMinutes(input: number[]): number[] {
  const base = DEFAULT_MINUTES.map((d, i) => {
    const v = Math.round(Number(input[i]));
    return Number.isFinite(v) ? Math.max(5, Math.min(180, v)) : d;
  });
  let total = base.reduce((a, b) => a + b, 0);
  if (total <= MAX_DAY_MIN) return base;
  const out = base.map((v) => Math.max(5, Math.floor((v * MAX_DAY_MIN) / total)));
  total = out.reduce((a, b) => a + b, 0);
  for (let i = 0; total > MAX_DAY_MIN && i < 200; i++) {
    const k = out.indexOf(Math.max(...out));
    out[k]--;
    total--;
  }
  return out;
}

export function setMinutes(g: GuidedState, minutes: number[]): GuidedState {
  return { ...g, settings: { ...g.settings, minutes: normalizeMinutes(minutes) } };
}

export interface EffectiveBlock extends ProgBlock {
  index: number;
  caseId?: string;
  filtered?: 'oral' | 'retire';
}

/** Blocs d'une journée avec les durées choisies et l'éventuel remplacement par le cas de la semaine. */
export function blocksOf(day: ProgDay, g: GuidedState, prog: Programme): EffectiveBlock[] {
  const mins = normalizeMinutes(g.settings.minutes);
  const swap = g.swaps[String(day.week)];
  return day.blocks.map((b, index) => {
    const eb: EffectiveBlock = { ...b, index, minutes: mins[index] };
    const head = b.label.split('•')[0].trim();
    // Voies retirées du planning (IRA, DGFiP, INSP, magistratures, INSEE) et oraux en réserve : filtrés aussi au niveau atelier.
    if ((index === 1 || index === 2) && (WITHDRAWN_RE.test(head) || ORAL_RE.test(head))) {
      const oral = ORAL_RE.test(head);
      return { ...eb, label: `Écrits prioritaires · réécris ta production sans modèle (${oral ? 'oral mis en réserve' : 'voie retirée du planning'} : ${head})`, pageIds: ['production'], filtered: oral ? 'oral' : 'retire' };
    }
    if (index === 1 && swap?.dayId === day.id) {
      const c = prog.cases.find((x) => x.id === swap.caseId);
      if (c) return { ...eb, kind: 'atelier1', label: `Cas de la semaine · ${c.title}`, pageIds: [c.id], exerciseIds: [c.id], goal: c.goal, caseId: c.id, needsExternal: false };
    }
    return eb;
  });
}

export const dayTotal = (day: ProgDay, g: GuidedState, prog: Programme) => blocksOf(day, g, prog).reduce((a, b) => a + b.minutes, 0);

/** Dernier jour de la semaine 1 terminée (toutes les séances s01-*), sinon null. */
export function week1End(progress: Progress, sessions: Session[]): string | null {
  const w1 = sessions.filter((s) => s.week === 1 && s.id.startsWith('s01-'));
  if (!w1.length) return null;
  let last = 0;
  for (const s of w1) {
    const sp = progress.sessions[s.id];
    if (sp?.status !== 'terminee') return null;
    last = Math.max(last, sp.completedAt || 0);
  }
  return last ? dayKey(last) : null;
}

export type DayState = 'a-faire' | 'en-cours' | 'terminee';
export const dayState = (g: GuidedState, id: string): DayState => (g.days[id]?.completedOn ? 'terminee' : g.days[id] ? 'en-cours' : 'a-faire');

export type Today =
  | { mode: 'jour'; day: ProgDay; block: number; resumed: boolean }
  | { mode: 'termine-aujourdhui'; day: ProgDay; next: ProgDay | null }
  | { mode: 'pas-encore'; start: string; next: ProgDay }
  | { mode: 'repos'; next: ProgDay }
  | { mode: 'fin' };

/** Première date possible du programme : réglage explicite, sinon lendemain de la semaine 1, sinon aujourd'hui. */
export function startDate(g: GuidedState, today: string, w1End: string | null): string {
  if (g.settings.startOverride) return g.settings.startOverride;
  if (w1End) return addDay(w1End, 1) > today ? addDay(w1End, 1) : today;
  return today;
}

export const isRest = (g: GuidedState, key: string) => g.settings.restDays.includes(weekdayIndex(parseDayKey(key)));

/** Ce que l'application propose aujourd'hui (aucun choix de matière à faire). */
export function todayOf(prog: Programme, g: GuidedState, today: string, w1End: string | null): Today {
  const days = prog.days;
  const current = days.find((d) => dayState(g, d.id) !== 'terminee') || null;
  const doneToday = days.filter((d) => g.days[d.id]?.completedOn === today).pop();
  if (current && g.days[current.id]) return { mode: 'jour', day: current, block: g.days[current.id].current, resumed: g.days[current.id].startedOn !== today || g.days[current.id].done.length > 0 };
  if (doneToday) return { mode: 'termine-aujourdhui', day: doneToday, next: current };
  if (!current) return { mode: 'fin' };
  const anyStarted = days.some((d) => g.days[d.id]);
  if (!anyStarted) {
    const start = startDate(g, today, w1End);
    if (start > today) return { mode: 'pas-encore', start, next: current };
  }
  if (isRest(g, today)) return { mode: 'repos', next: current };
  return { mode: 'jour', day: current, block: 0, resumed: false };
}

/** Dates projetées des journées (terminées : date réelle ; à venir : jours de travail successifs). */
export function projection(prog: Programme, g: GuidedState, today: string, w1End: string | null): Map<string, string> {
  const out = new Map<string, string>();
  const t = todayOf(prog, g, today, w1End);
  let cursor = t.mode === 'pas-encore' ? t.start : t.mode === 'termine-aujourdhui' ? addDay(today, 1) : today;
  for (const d of prog.days) {
    const st = g.days[d.id];
    if (st?.completedOn) {
      out.set(d.id, st.completedOn);
      continue;
    }
    if (st) {
      out.set(d.id, today);
      cursor = addDay(today, 1);
      continue;
    }
    for (let guard = 0; isRest(g, cursor) && guard < 7; guard++) cursor = addDay(cursor, 1);
    out.set(d.id, cursor);
    cursor = addDay(cursor, 1);
  }
  return out;
}

export function startDay(g: GuidedState, dayId: string, today: string): GuidedState {
  if (g.days[dayId]) return g;
  return { ...g, days: { ...g.days, [dayId]: { startedOn: today, current: 0, done: [], skipped: [], completedOn: null } } };
}

/** Dernière tentative d'un exercice (contexte séance). */
export function lastAttempt(attempts: Attempt[], exerciseId: string, context: Attempt['context'] = 'seance'): Attempt | undefined {
  for (let i = attempts.length - 1; i >= 0; i--) if (attempts[i].exerciseId === exerciseId && attempts[i].context === context) return attempts[i];
  return undefined;
}

export const gridTotal = (grid: number[] | undefined) => (grid || []).reduce((a, b) => a + b, 0);
export const GRID_THRESHOLD = 6;

export function enroll(g: GuidedState, id: string, dayId: string, kind: 'carte' | 'erreur' | 'reecriture', today: string): GuidedState {
  const cur = g.reviews[id];
  if (cur && !cur.graduated && kind === cur.kind) return g;
  return { ...g, reviews: { ...g.reviews, [id]: { dayId, kind, stage: 0, due: notSunday(addDay(today, 1)), lapses: cur?.lapses ?? 0, graduated: false, history: cur?.history ?? [] } } };
}

/**
 * Termine (ou reporte) un bloc. À la fin du bloc de cours, les QCM et trous ratés ou non tentés
 * deviennent des rappels à J+1, et une production sous 6/8 donne une réécriture à J+1.
 * À la fin du rappel actif, les trois cartes du jour entrent dans le cycle J+1, J+3, J+7, J+14, J+30.
 */
export function completeBlock(g: GuidedState, day: ProgDay, index: number, today: string, attempts: Attempt[], opts: { skipped?: boolean } = {}): GuidedState {
  let next = startDay(g, day.id, today);
  const st = next.days[day.id];
  if (st.done.includes(index)) return next;
  const done = [...st.done, index].sort();
  const skipped = opts.skipped ? [...st.skipped, index] : st.skipped;
  const remaining = [0, 1, 2, 3, 4].filter((k) => !done.includes(k));
  next = { ...next, days: { ...next.days, [day.id]: { ...st, done, skipped, current: remaining[0] ?? 5, completedOn: remaining.length ? null : today } } };
  const block = day.blocks[index];
  if (block.kind === 'cours') {
    for (const id of day.autoIds) {
      const a = lastAttempt(attempts, id);
      if (!a || a.correct !== true) next = enroll(next, id, day.id, 'erreur', today);
    }
    const grid = next.selfEval[day.productionId];
    if (!grid || gridTotal(grid) < GRID_THRESHOLD) next = enroll(next, day.productionId, day.id, 'reecriture', today);
  }
  if (block.kind === 'rappel') for (const id of day.cardIds) next = enroll(next, id, day.id, 'carte', today);
  return next;
}

/** Reporte en réserve un atelier qui suppose un document externe absent (le bloc est compté comme reporté, pas réussi). */
export function postpone(g: GuidedState, day: ProgDay, index: number, today: string, now: number, attempts: Attempt[]): GuidedState {
  const b = day.blocks[index];
  const reserve = [...g.reserve.filter((r) => !(r.exerciseId === b.exerciseIds[0] && r.doneAt === null)), { exerciseId: b.exerciseIds[0], dayId: day.id, reason: 'document-manquant' as const, at: now, doneAt: null }];
  return completeBlock({ ...g, reserve }, day, index, today, attempts, { skipped: true });
}

export function setSelfEval(g: GuidedState, exerciseId: string, grid: number[]): GuidedState {
  return { ...g, selfEval: { ...g.selfEval, [exerciseId]: grid.slice(0, 4).map((x) => Math.max(0, Math.min(2, Math.round(x)))) } };
}

/* ---------------- Rappels espacés ---------------- */

export interface DueItem {
  id: string;
  kind: 'carte' | 'erreur' | 'reecriture';
  dayId: string;
  stage: number;
  due: string;
  isNew: boolean;
}

/** Ordre de priorité des parcours selon l'échéance officielle la plus proche (repères fournis). */
export function parcoursPriority(prog: Programme, today: string): Map<string, number> {
  const keyOf = (ev: string) => (/Cadre|Banque/.test(ev) ? 'bdf' : /territorial|INET/.test(ev) ? 'inet' : /Sciences Po/.test(ev) ? 'iep' : 'autre');
  const next = new Map<string, string>();
  for (const r of prog.reperes) {
    if (r.fin < today) continue;
    const k = keyOf(r.evenement);
    const d = r.debut > today ? r.debut : r.fin;
    if (!next.has(k) || d < next.get(k)!) next.set(k, d);
  }
  const order = [...next.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([k]) => k);
  const out = new Map<string, number>();
  order.forEach((k, i) => out.set(k, i));
  return out;
}

const parcoursKey = (p: string) => (/Banque/.test(p) ? 'bdf' : /INET/.test(p) ? 'inet' : /Sciences Po/.test(p) ? 'iep' : 'autre');

/**
 * Contenu du bloc « Rappel actif » : erreurs d'abord, puis cartes dues, puis les cartes nouvelles du jour,
 * dans la limite du temps du bloc (aucun dépassement). Le reste attend le jour suivant.
 */
export function recallQueue(prog: Programme, g: GuidedState, today: string, day: ProgDay | null, minutes?: number): { items: DueItem[]; overflow: number } {
  const mins = minutes ?? normalizeMinutes(g.settings.minutes)[4];
  const cap = Math.max(1, Math.floor(mins / MIN_PER_RECALL));
  const prio = parcoursPriority(prog, today);
  const dayById = new Map(prog.days.map((d) => [d.id, d]));
  const due: DueItem[] = Object.entries(g.reviews)
    .filter(([, r]) => !r.graduated && r.due <= today)
    .map(([id, r]) => ({ id, kind: r.kind, dayId: r.dayId, stage: r.stage, due: r.due, isNew: false }))
    .sort((a, b) => {
      const ka = a.kind === 'carte' ? 1 : 0, kb = b.kind === 'carte' ? 1 : 0;
      if (ka !== kb) return ka - kb;
      // Erreurs d'abord, puis les rappels les plus anciens ; le parcours ne départage qu'à date égale.
      const pa = prio.get(parcoursKey(dayById.get(a.dayId)?.parcours || '')) ?? 9, pb = prio.get(parcoursKey(dayById.get(b.dayId)?.parcours || '')) ?? 9;
      return a.due.localeCompare(b.due) || pa - pb || a.id.localeCompare(b.id);
    });
  const fresh: DueItem[] = day ? day.cardIds.filter((id) => !g.reviews[id]).map((id) => ({ id, kind: 'carte' as const, dayId: day.id, stage: 0, due: today, isNew: true })) : [];
  const room = Math.max(0, cap - fresh.length);
  return { items: [...due.slice(0, room), ...fresh], overflow: Math.max(0, due.length - room) };
}

/** Résultat d'un rappel : réussite → étape suivante (diplômé après J+30) ; erreur → retour à J+1. */
export function answerReview(g: GuidedState, id: string, ok: boolean, today: string, dayId?: string, kind: 'carte' | 'erreur' | 'reecriture' = 'carte'): GuidedState {
  const cur = g.reviews[id] ?? { dayId: dayId || '', kind, stage: 0, due: today, lapses: 0, graduated: false, history: [] };
  const history = [...cur.history, { day: today, ok }];
  if (!ok) return { ...g, reviews: { ...g.reviews, [id]: { ...cur, stage: 0, due: notSunday(addDay(today, 1)), lapses: cur.lapses + 1, graduated: false, history } } };
  // Une carte vue pour la première fois aujourd'hui revient à J+1 (la première présentation n'est pas un rappel).
  if (!g.reviews[id]) return { ...g, reviews: { ...g.reviews, [id]: { ...cur, stage: 0, due: notSunday(addDay(today, 1)), history } } };
  const stage = cur.stage + 1;
  if (stage >= REVIEW_STEPS.length) return { ...g, reviews: { ...g.reviews, [id]: { ...cur, stage: REVIEW_STEPS.length, graduated: true, history } } };
  return { ...g, reviews: { ...g.reviews, [id]: { ...cur, stage, due: notSunday(addDay(today, REVIEW_STEPS[stage])), history } } };
}

/* ---------------- Cas de la semaine et réserve ---------------- */

export function caseOfWeek(prog: Programme, week: number): ProgCase | undefined {
  return prog.cases.find((c) => c.week === week);
}

export function canSwap(g: GuidedState, day: ProgDay, prog: Programme): boolean {
  if (!caseOfWeek(prog, day.week)) return false;
  if (g.swaps[String(day.week)]) return false;
  return !g.days[day.id]?.done.includes(1);
}

/** Remplace le bloc de 60 min par le cas de la semaine (même durée, aucune addition) et met l'atelier en réserve. */
export function swapCase(g: GuidedState, day: ProgDay, prog: Programme, now: number): GuidedState {
  const c = caseOfWeek(prog, day.week);
  if (!c || !canSwap(g, day, prog)) return g;
  return {
    ...g,
    swaps: { ...g.swaps, [String(day.week)]: { dayId: day.id, caseId: c.id, at: now } },
    reserve: [...g.reserve, { exerciseId: day.blocks[1].exerciseIds[0], dayId: day.id, reason: 'cas', at: now, doneAt: null }],
  };
}

/** Annule le remplacement tant que le cas n'a pas été commencé. */
export function undoSwap(g: GuidedState, week: number): GuidedState {
  const s = g.swaps[String(week)];
  if (!s || g.cases[s.caseId] || g.days[s.dayId]?.done.includes(1)) return g;
  const swaps = { ...g.swaps };
  delete swaps[String(week)];
  return { ...g, swaps, reserve: g.reserve.filter((r) => !(r.reason === 'cas' && r.dayId === s.dayId && r.doneAt === null)) };
}

export function markReserveDone(g: GuidedState, exerciseId: string, now: number): GuidedState {
  return { ...g, reserve: g.reserve.map((r) => (r.exerciseId === exerciseId && r.doneAt === null ? { ...r, doneAt: now } : r)) };
}

/* ---------------- État d'un cours : jamais « maîtrisé » par la seule lecture ---------------- */

export type CourseState = 'a-faire' | 'lu' | 'entraine' | 'a-revoir' | 'consolide';
export const COURSE_LABELS: Record<CourseState, string> = {
  'a-faire': 'À faire',
  lu: 'Lu, pas encore exercé',
  entraine: 'Exercé, preuve différée à venir',
  'a-revoir': 'À revoir (erreur en attente)',
  consolide: 'Consolidé (réussi à J+7 ou plus)',
};

/**
 * Consolidé seulement si : QCM et trou justes (au premier essai ou en rappel), copie autoévaluée ≥ 6/8,
 * et au moins un rappel indépendant réussi à J+7 ou plus (une carte qui reprend le trou ne compte pas).
 */
export function courseState(day: ProgDay, g: GuidedState, attempts: Attempt[]): CourseState {
  const st = g.days[day.id];
  const tried = [...day.autoIds, ...day.blocks.flatMap((b) => b.exerciseIds)].some((id) => attempts.some((a) => a.exerciseId === id));
  if (!st && !tried) return 'a-faire';
  if (!tried) return 'lu';
  const okNow = (id: string) => {
    const r = g.reviews[id];
    if (r) return r.history.length ? r.history[r.history.length - 1].ok : false;
    return lastAttempt(attempts, id)?.correct === true;
  };
  const pending = Object.entries(g.reviews).some(([id, r]) => r.dayId === day.id && r.kind !== 'carte' && !okNow(id));
  if (pending || day.autoIds.some((id) => !okNow(id))) return 'a-revoir';
  const prodOk = gridTotal(g.selfEval[day.productionId]) >= GRID_THRESHOLD || okNow(day.productionId);
  const delayed = Object.entries(g.reviews).some(([id, r]) => r.dayId === day.id && !day.echoCardIds.includes(id) && (r.graduated || r.stage >= 3));
  return prodOk && delayed ? 'consolide' : 'entraine';
}

/* ---------------- Échéances ---------------- */

export function upcomingReperes(prog: Programme, today: string, n = 4) {
  return prog.reperes.filter((r) => r.fin >= today).sort((a, b) => (a.debut > today ? a.debut : a.fin).localeCompare(b.debut > today ? b.debut : b.fin)).slice(0, n);
}

export function moduleSummary(prog: Programme, g: GuidedState, attempts: Attempt[]) {
  const states = prog.days.map((d) => courseState(d, g, attempts));
  return {
    done: prog.days.filter((d) => g.days[d.id]?.completedOn).length,
    total: prog.days.length,
    consolidated: states.filter((s) => s === 'consolide').length,
    toReview: states.filter((s) => s === 'a-revoir').length,
    reserve: g.reserve.filter((r) => r.doneAt === null).length,
    finished: prog.days.every((d) => g.days[d.id]?.completedOn),
  };
}

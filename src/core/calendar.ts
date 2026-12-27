/**
 * Moteur du calendrier daté « écrits 2027 » (28 décembre → 20 juin, zone de l'appareil, prévue Europe/Paris).
 * - lundi au samedi : 240 min de travail effectif proposées, pauses exclues ; dimanche entièrement libre (aucun rattrapage) ;
 * - jour de concours réel réservé à la convocation ; le 20 mars n'est réservé à la Banque que si l'inscription est confirmée ;
 * - les obligations datées passent avant les activités secondaires ; rappels d'inscription à J−14, J−7, J−2 (samedi si dimanche) ;
 * - un bloc manqué revient en remplaçant un bloc moins prioritaire de même durée (une fois par jour, jamais en plus) ;
 * - simulations, premiers apprentissages et formalités ne sont jamais déplacés ;
 * - un démarrage tardif ne crée aucune dette : rien n'est compté avant le premier jour réellement utilisé.
 * Les dates internes sont des recommandations ; les dates officielles ne bougent jamais (sauf mise à jour manuelle de la source).
 */
import type { Attempt, GuidedState } from './schema';
import type { Calendrier, CalDay, OfficialDate } from './ecrits';
import type { Programme } from './prepa';
import { addDay, enroll, gridTotal, GRID_THRESHOLD, lastAttempt } from './guided';
import { parseDayKey, weekdayIndex } from './dates';

export type PlanBlock = GuidedState['cal'][string]['plan'][number];
export type Voie = 'bdf' | 'inet' | 'lille' | 'lyon' | 'aix' | 'autres';

export const isSunday = (date: string) => weekdayIndex(parseDayKey(date)) === 6;
export const calDay = (cal: Calendrier, date: string): CalDay | undefined => cal.days.find((d) => d.date === date);
export const firstDate = (cal: Calendrier) => cal.days[0].date;
export const lastDate = (cal: Calendrier) => cal.days[cal.days.length - 1].date;

/* ---------------- Activités ---------------- */

export interface Activity {
  pages: string[];
  firstLearning: boolean;
  sujet: boolean;
  carnet: boolean;
  relance: boolean;
}

/** Pages du chapitre à ouvrir selon la consigne du bloc. */
export function activityOf(text: string): Activity {
  const a = (pages: string[], o: Partial<Activity> = {}): Activity => ({ pages, firstLearning: false, sujet: false, carnet: false, relance: false, ...o });
  if (/^Cours, tableau de mémoire, méthode et QCM/.test(text)) return a(['cours', 'tests', 'detail-v2', 'methode-v2'], { firstLearning: true });
  if (/exemple guidé/.test(text)) return a(['cours', 'variante']);
  if (/Sujet minuté|Sujet chronométré|QRC ou paragraphe argumenté/.test(text)) return a(['sujet-v2'], { sujet: true });
  if (/Expliquer le mécanisme de mémoire/.test(text)) return a(['rappel', 'cours'], { relance: true });
  if (/Varier une hypothèse/.test(text)) return a(['variante']);
  if (/erreur du carnet/.test(text)) return a(['production'], { carnet: true });
  if (/Exercice de méthode/.test(text)) return a(['methode-v2', 'production']);
  if (/Diagnostic sans cours/.test(text)) return a(['tests', 'cours']);
  if (/Reconstruire le tableau/.test(text)) return a(['cours']);
  if (/objection/.test(text)) return a(['production', 'atelier-1']);
  if (/^Lille •/.test(text)) return a([]);
  if (/^Anglais/.test(text)) return a(['cours', 'atelier-2']);
  return a(['cours']);
}

const SIM_RE = /en 3 h|sans interruption|choisir un sujet officiel inédit|Examen blanc/;
/** Blocs jamais déplacés ni remplacés : rappels, simulations, examens blancs, premiers apprentissages, formalités, réserves. */
export function isProtected(b: PlanBlock): boolean {
  return ['rappel', 'blanc', 'simulation', 'reserve', 'lecture'].includes(b.kind) || !!b.formalite || b.minutes >= 180 || SIM_RE.test(b.text) || activityOf(b.text).firstLearning || !!b.origin;
}

/* ---------------- Voies, phases, dates officielles ---------------- */

export function voieOf(cal: Calendrier, key: string): Voie {
  const m = cal.modules[key];
  const v = m ? m.voie : key;
  if (/Banque|^B\d{2}$|^BM$|^B$/.test(v)) return 'bdf';
  if (/INET|^I25E$|^J$/.test(v)) return 'inet';
  if (/Lille|^LI$/.test(v)) return 'lille';
  if (/Lyon|^LY6$|^L$/.test(v)) return 'lyon';
  if (/Aix|^A$/.test(v)) return 'aix';
  return 'autres';
}

/** Parcours prioritaires de chaque phase du calendrier. */
export function phasePriority(phase: string): Voie[] {
  if (/Cadre|Banque/.test(phase)) return ['bdf'];
  if (/Lille et INET/.test(phase)) return ['lille', 'inet'];
  if (/INET/.test(phase)) return ['inet'];
  return ['bdf', 'inet'];
}

/** Dates officielles avec les éventuelles mises à jour manuelles (la source fait foi). */
export function officialDates(cal: Calendrier, g: GuidedState): (OfficialDate & { updated: boolean })[] {
  return cal.dates.map((d) => {
    const o = g.dateOverrides[d.label];
    return o ? { ...d, debut: o.debut, fin: o.fin, updated: true } : { ...d, updated: false };
  });
}

const VOIE_OF_CODE: Record<string, Voie> = { B: 'bdf', INET: 'inet', LI: 'lille', L: 'lyon', A: 'aix' };

/** Prochaine épreuve écrite (ou dépôt de travaux) d'une voie, à partir d'une date. */
export function nextExam(cal: Calendrier, g: GuidedState, voie: Voie, date: string): string | null {
  if (voie === 'lyon') return g.lyon.date && g.lyon.date >= date ? g.lyon.date : null;
  if (voie === 'bdf' && g.parcours.B === 'non') return null;
  const list = officialDates(cal, g)
    .filter((d) => VOIE_OF_CODE[d.code] === voie && (d.kind === 'ecrit' || (d.kind === 'depot' && voie === 'lille')) && d.debut && (d.fin || d.debut) >= date)
    .map((d) => (d.debut! >= date ? d.debut! : date));
  return list.sort()[0] ?? null;
}

/* ---------------- Rappels d'inscription ---------------- */

export interface Reminder {
  label: string;
  code: string;
  fin: string;
  when: 14 | 7 | 2 | 0;
  optional: boolean;
  url: string | null;
}

/** J−14, J−7, J−2 avant chaque fin d'inscription ou de dépôt ; un rappel du dimanche passe au samedi. */
export function remindersFor(cal: Calendrier, g: GuidedState, date: string): Reminder[] {
  const out: Reminder[] = [];
  for (const d of officialDates(cal, g)) {
    if (!d.fin || (d.kind !== 'inscription' && d.kind !== 'depot')) continue;
    if (g.parcours[d.code] === 'non') continue;
    for (const n of [14, 7, 2] as const) {
      let k = addDay(d.fin, -n);
      if (isSunday(k)) k = addDay(k, -1);
      if (k === date) out.push({ label: d.label, code: d.code, fin: d.fin, when: n, optional: d.optional, url: cal.sources.find((s) => s.code === d.code)?.url ?? null });
    }
    if (d.fin === date && !isSunday(date)) out.push({ label: d.label, code: d.code, fin: d.fin, when: 0, optional: d.optional, url: cal.sources.find((s) => s.code === d.code)?.url ?? null });
  }
  return out;
}

/* ---------------- Composition d'une journée ---------------- */

export interface DayPlan {
  date: string;
  phase: string;
  blocks: PlanBlock[];
  reserved: string | null;
  arbitrages: string[];
}

const plain = (b: CalDay['blocks'][number]): PlanBlock => ({ minutes: b.minutes, key: b.key, kind: b.kind, text: b.text, formalite: b.formalite, origin: null, note: '' });

/** Le plan prévu par le calendrier, avec les confirmations de parcours et les convocations (sans rattrapage). */
export function basePlan(cal: Calendrier, g: GuidedState, date: string): DayPlan {
  const d = calDay(cal, date);
  const conv = g.convocations.filter((c) => c.date === date);
  if (conv.length) return { date, phase: d?.phase || 'Concours', blocks: [], reserved: `Jour de concours : suis ta convocation (${conv.map((c) => c.label).join(', ')}). Aucune séance ajoutée.`, arbitrages: [] };
  if (!d) return { date, phase: '', blocks: [], reserved: null, arbitrages: [] };
  if (isSunday(date) || !d.blocks.length) return { date, phase: d.phase, blocks: [], reserved: null, arbitrages: [] };
  const res = d.blocks.find((b) => b.kind === 'reserve');
  if (res) {
    if (g.parcours.B !== 'non') return { date, phase: d.phase, blocks: [], reserved: `${res.text}${g.parcours.B === 'oui' ? '' : ' (réservé tant que ton inscription au concours cadre n’est pas déclarée « non »)'}`, arbitrages: [] };
    return {
      date,
      phase: d.phase,
      reserved: null,
      arbitrages: ['Pas inscrit au concours cadre : le 20 mars devient une simulation de 3 h, son analyse et les rappels.'],
      blocks: [
        { minutes: 180, key: 'B', kind: 'simulation', text: 'Simulation 3 h sur une annale Banque non encore traitée (sinon reprise signalée), sans interruption.', formalite: null, origin: null, note: '' },
        { minutes: 40, key: 'B', kind: 'web', text: 'Analyse : comparer consignes et réponses, consigner trois erreurs.', formalite: null, origin: null, note: '' },
        { minutes: 20, key: 'R', kind: 'rappel', text: 'Rappels : erreurs d’abord, puis les plus anciens.', formalite: null, origin: null, note: '' },
      ],
    };
  }
  const arbitrages: string[] = [];
  const blocks = d.blocks.map((b) => {
    const p = plain(b);
    if (p.formalite && p.formalite.codes.every((c) => g.parcours[c] === 'non')) {
      arbitrages.push(`Démarche retirée (parcours écarté) : ${p.formalite.text}. Le temps revient au travail prévu.`);
      return { ...p, formalite: null };
    }
    if (p.key === 'S02' && /^Lille •/.test(p.text) && g.parcours.LI === 'non') {
      arbitrages.push('Lille écarté : la recherche personnelle est remplacée par un écrit prioritaire.');
      return { ...p, key: priorityKey(cal, d.phase), kind: 'module' as const, text: 'Sujet chronométré puis comparaison au corrigé (écrit prioritaire, remplace la tâche Lille)' };
    }
    return p;
  });
  return { date, phase: d.phase, blocks, reserved: null, arbitrages };
}

function priorityKey(cal: Calendrier, phase: string): string {
  const v = phasePriority(phase).find((x) => x === 'inet' || x === 'bdf') || 'inet';
  return Object.keys(cal.modules).find((k) => voieOf(cal, k) === v && /note|propositions|dossier/i.test(cal.modules[k].title + cal.modules[k].voie)) || (v === 'inet' ? 'I04' : 'B01');
}

/* ---------------- Score et rattrapage ---------------- */

export interface ScoreCtx {
  cal: Calendrier;
  prog: Programme;
  g: GuidedState;
  attempts: Attempt[];
  visited: (sessionId: string) => boolean;
}

function lastFailed(ctx: ScoreCtx, key: string): boolean {
  const m = ctx.cal.modules[key];
  if (!m) return false;
  const grid = ctx.g.selfEval[m.sujetId];
  if (grid && gridTotal(grid) < GRID_THRESHOLD) return true;
  const day = ctx.prog.days.find((d) => d.id === m.sessionId);
  return !!day?.autoIds.some((id) => lastAttempt(ctx.attempts, id)?.correct === false);
}

function seen(ctx: ScoreCtx, key: string): boolean {
  const m = ctx.cal.modules[key];
  if (!m) return true;
  return ctx.visited(m.sessionId) || ctx.attempts.some((a) => a.exerciseId.startsWith(m.sessionId + '-'));
}

/** Score de départage des créneaux souples (40 épreuve sous 21 j, 25 parcours prioritaire, 20 dernier essai raté, 10 retard, 5 non vu). */
export function blockScore(ctx: ScoreCtx, b: PlanBlock, date: string, phase: string, late: boolean): number {
  const voie = voieOf(ctx.cal, b.key);
  let s = 0;
  const exam = nextExam(ctx.cal, ctx.g, voie, date);
  if (exam && exam <= addDay(date, 21)) s += 40;
  if (phasePriority(phase).includes(voie)) s += 25;
  if (lastFailed(ctx, b.key)) s += 20;
  if (late) s += 10;
  if (!seen(ctx, b.key)) s += 5;
  return s;
}

export interface Missed {
  date: string;
  index: number;
  block: PlanBlock;
  phase: string;
}

const sameWork = (a: PlanBlock, b: PlanBlock) => a.key === b.key && a.text === b.text;

/** Blocs non faits des jours passés (depuis le premier jour réellement utilisé), hors rappels et dimanches. */
export function missedBlocks(cal: Calendrier, g: GuidedState, today: string): Missed[] {
  const start = g.settings.calStart;
  if (!start) return [];
  const later = Object.entries(g.cal).filter(([d]) => d >= start);
  const out: Missed[] = [];
  for (const d of cal.days) {
    if (d.date < start || d.date >= today || isSunday(d.date)) continue;
    const st = g.cal[d.date];
    const plan = st ? st.plan : basePlan(cal, g, d.date).blocks;
    plan.forEach((b, index) => {
      if (st?.done.includes(index) || b.kind === 'rappel' || b.kind === 'lecture' || b.minutes === 0) return;
      const caught = later.some(([dk, s]) => dk > d.date && s.plan.some((p, i) => s.done.includes(i) && ((p.origin?.date === d.date && p.origin.index === index) || sameWork(p, b))));
      const pending = later.some(([dk, s]) => dk >= today && s.plan.some((p) => p.origin?.date === d.date && p.origin.index === index));
      if (!caught && !pending) out.push({ date: d.date, index, block: b, phase: d.phase });
    });
  }
  return out;
}

/** Formalités passées non faites : elles restent affichées en tête jusqu'à ce qu'elles soient faites. */
export function overdueFormalites(cal: Calendrier, g: GuidedState, today: string): Missed[] {
  return missedBlocks(cal, g, today).filter((m) => m.block.formalite && !m.block.formalite.codes.every((c) => g.parcours[c] === 'non'));
}

/** Nombre de jours actifs entre deux dates (hors dimanches, réservés et convocations). */
export function activeDays(cal: Calendrier, g: GuidedState, from: string, to: string): string[] {
  return cal.days.filter((d) => d.date >= from && d.date < to && !isSunday(d.date) && basePlan(cal, g, d.date).blocks.length > 0).map((d) => d.date);
}

/**
 * Journée proposée pour une date : plan prévu, puis au plus un rattrapage (bloc manqué de même durée et plus prioritaire),
 * puis la lecture de l'ouvrage de Lyon si sa date et son livre ont été saisis (un bloc secondaire remplacé par jour actif).
 * Une journée commencée garde sa composition (aucun bloc ne s'ajoute en cours de route).
 */
export function composeDay(ctx: ScoreCtx, date: string): DayPlan {
  const st = ctx.g.cal[date];
  const base = basePlan(ctx.cal, ctx.g, date);
  if (st) return { ...base, blocks: st.plan, arbitrages: st.plan.filter((b) => b.note).map((b) => b.note) };
  if (base.reserved || !base.blocks.length) return base;
  const blocks = base.blocks.slice();
  const arbitrages = [...base.arbitrages];
  const score = (b: PlanBlock, late: boolean, d = date, ph = base.phase) => blockScore(ctx, b, d, ph, late);
  // Rattrapage : un seul par jour, sans doubler la journée.
  const missed = missedBlocks(ctx.cal, ctx.g, date).filter((m) => !m.block.formalite && !blocks.some((b) => sameWork(b, m.block)));
  let best: { m: Missed; t: number; sm: number; st: number } | null = null;
  for (const m of missed) {
    const sm = score(m.block, true);
    blocks.forEach((t, i) => {
      if (isProtected(t) || t.minutes !== m.block.minutes) return;
      const stt = score(t, false);
      if (sm > stt && (!best || sm > best.sm || (sm === best.sm && m.date < best.m.date))) best = { m, t: i, sm, st: stt };
    });
  }
  if (best) {
    const { m, t, sm, st: stt } = best as { m: Missed; t: number; sm: number; st: number };
    const note = `Rattrapage du ${m.date} (score ${sm}) à la place de « ${blocks[t].key} · ${blocks[t].text} » (score ${stt}).`;
    blocks[t] = { ...m.block, formalite: null, origin: { date: m.date, index: m.index }, note };
    arbitrages.push(note);
  }
  // Lecture de l'ouvrage de Lyon, répartie sur les jours actifs avant l'épreuve.
  const { date: ly, livre } = ctx.g.lyon;
  if (ly && livre && date < ly) {
    const days = activeDays(ctx.cal, ctx.g, date, ly);
    const k = days.indexOf(date);
    const candidates = blocks.map((b, i) => ({ b, i })).filter(({ b }) => !isProtected(b));
    const pick = candidates.sort((x, y) => (y.b.minutes === 45 ? 1 : 0) - (x.b.minutes === 45 ? 1 : 0) || score(x.b, false) - score(y.b, false))[0];
    if (k >= 0 && pick) {
      const note = `Lecture Lyon (partie ${k + 1}/${days.length}) à la place de « ${pick.b.key} · ${pick.b.text} ».${days.length < 10 ? ' Temps court avant l’épreuve : lis en priorité l’introduction, la conclusion et les chapitres cités dans le sujet.' : ''}`;
      blocks[pick.i] = { minutes: pick.b.minutes, key: 'L', kind: 'lecture', text: `Lecture de « ${livre} » · partie ${k + 1}/${days.length}, fiche de 5 idées et 3 citations exactes`, formalite: null, origin: null, note };
      arbitrages.push(note);
    }
  }
  return { ...base, blocks, arbitrages };
}

/** Fige la composition du jour au premier bloc commencé et note le premier jour réellement utilisé. */
export function startCalDay(g: GuidedState, plan: DayPlan, today: string): GuidedState {
  const settings = g.settings.calStart ? g.settings : { ...g.settings, calStart: today };
  if (g.cal[plan.date]) return { ...g, settings };
  return { ...g, settings, cal: { ...g.cal, [plan.date]: { startedOn: today, plan: plan.blocks, done: [], skipped: [] } } };
}

/**
 * Termine un bloc. Premier apprentissage d'un chapitre : QCM/trous ratés ou non tentés → rappels à J+1, cartes du chapitre → J+1…J+30.
 * Sujet : grille absente ou sous 6/8 → réécriture à J+1. Terminer un bloc ne vaut jamais réussite.
 */
export function completeCalBlock(g: GuidedState, ctx: { cal: Calendrier; prog: Programme; attempts: Attempt[] }, plan: DayPlan, index: number, today: string, skipped = false): GuidedState {
  let next = startCalDay(g, plan, today);
  const st = next.cal[plan.date];
  if (st.done.includes(index) || (skipped && st.skipped.includes(index))) return next;
  // « Pas fait » ne compte pas comme fait : le bloc reste manqué et pourra revenir en rattrapage.
  next = skipped
    ? { ...next, cal: { ...next.cal, [plan.date]: { ...st, skipped: [...st.skipped, index].sort((a, b) => a - b) } } }
    : { ...next, cal: { ...next.cal, [plan.date]: { ...st, done: [...st.done, index].sort((a, b) => a - b), skipped: st.skipped.filter((k) => k !== index) } } };
  const b = st.plan[index];
  const m = ctx.cal.modules[b.key];
  if (b.kind === 'module' && m && !skipped) {
    const act = activityOf(b.text);
    const day = ctx.prog.days.find((d) => d.id === m.sessionId);
    if (act.firstLearning && day) {
      for (const id of day.autoIds) if (lastAttempt(ctx.attempts, id)?.correct !== true) next = enroll(next, id, day.id, 'erreur', today);
      for (const id of day.cardIds) next = enroll(next, id, day.id, 'carte', today);
    }
    if (act.sujet) {
      const grid = next.selfEval[m.sujetId];
      if (!grid || gridTotal(grid) < GRID_THRESHOLD) next = enroll(next, m.sujetId, m.sessionId, 'reecriture', today);
    }
  }
  return next;
}

export const dayDone = (g: GuidedState, plan: DayPlan) => {
  const st = g.cal[plan.date];
  return !!st && plan.blocks.length > 0 && plan.blocks.every((_, i) => st.done.includes(i) || st.skipped.includes(i));
};

/* ---------------- Reprises, annales, lacunes ---------------- */

/** Un sujet déjà traité n'est jamais présenté comme inédit. */
export function repriseOf(g: GuidedState, cal: Calendrier, attempts: Attempt[], b: PlanBlock, today: string): string | null {
  const m = cal.modules[b.key];
  if (b.kind === 'module' && m && activityOf(b.text).sujet) {
    const a = attempts.find((x) => x.exerciseId === m.sujetId && x.at < parseDayKey(today).getTime());
    if (a) return 'Reprise : ce sujet a déjà été traité. Refais-le sans relire ta première copie, puis compare.';
  }
  if (b.kind === 'blanc') {
    const c = g.cases[`CP27-${b.key}`];
    if (c?.submittedAt) return 'Reprise : examen blanc déjà remis.';
  }
  return null;
}

export const EPREUVE_RE = /^(Économie|Droit public|Note(?: de synthèse)?(?: et propositions)?|Société|Question de société|Finances publiques|Annale Banque)/;
export const epreuveOf = (b: PlanBlock) => (b.text.match(EPREUVE_RE)?.[1] || b.key).replace('Question de société', 'Société').replace(/^Note.*/, 'Note');

export function annaleUsed(g: GuidedState, epreuve: string, ref: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  return g.annalesUsed.some((a) => a.epreuve === epreuve && norm(a.ref) === norm(ref));
}

/** Lacunes de contenu à afficher (stock insuffisant, éléments non fournis). */
export function contentGaps(cal: Calendrier, g: GuidedState, today: string): string[] {
  const gaps: string[] = [];
  const future = cal.days.filter((d) => d.date >= today).flatMap((d) => d.blocks);
  const web = future.filter((b) => b.kind === 'web' && /annale|sujet officiel/i.test(b.text));
  if (web.length) gaps.push(`${web.length} blocs à venir s’appuient sur des annales officielles externes (internet requis) : l’application n’en stocke aucune.`);
  const stored = cal.annales.filter((a) => a.year).length;
  const used = new Set(g.annalesUsed.map((a) => a.epreuve + a.ref)).size;
  if (used >= stored) gaps.push(`Annales Banque datées connues : ${stored}. Au-delà, les simulations sont des reprises clairement signalées.`);
  if (!g.lyon.date || !g.lyon.livre) gaps.push('Sciences Po Lyon : date et ouvrage non publiés dans le fichier ; aucune lecture n’est planifiée tant qu’ils ne sont pas saisis.');
  const sujets = Object.keys(cal.modules).length;
  const sujetBlocks = future.filter((b) => b.kind === 'module' && activityOf(b.text).sujet).length;
  if (sujetBlocks > sujets) gaps.push(`${sujetBlocks} blocs « sujet » à venir pour ${sujets} sujets originaux : les suivants sont des reprises.`);
  gaps.push('Pas de dates TOEIC, TAGE MAGE, IAE ni Lyon dans le fichier : rien n’est inventé, ajoute-les quand elles sont publiées.');
  return gaps;
}

/** Capacité restante (jours actifs × minutes), sans dette fictive pour les jours passés. */
export function remaining(cal: Calendrier, g: GuidedState, today: string) {
  const days = activeDays(cal, g, today, addDay(lastDate(cal), 1));
  const minutes = days.reduce((a, d) => a + basePlan(cal, g, d).blocks.reduce((x, b) => x + b.minutes, 0), 0);
  return { days: days.length, hours: Math.round(minutes / 6) / 10 };
}

/**
 * Importation : contenus (ChatGPT), calendrier, sauvegardes.
 * Règle d'or : un import de contenu ne modifie JAMAIS la progression.
 */
import { z } from 'zod';
import {
  BackupSchema,
  CalendarPackSchema,
  ContentPackSchema,
  ProgressSchema,
  LibraryPackSchema,
  CorrectionPackSchema,
  type LibraryPack,
  formatZodError,
  type Backup,
  type CalendarEvent,
  type CalendarPack,
  type ContentPack,
  type Progress,
  type Session,
} from './schema';

export type ImportResult =
  | { kind: 'content'; packs: ContentPack[] }
  | { kind: 'calendar'; pack: CalendarPack }
  | { kind: 'backup'; backup: Backup }
  | { kind: 'progress'; progress: Progress }
  | { kind: 'library'; pack: LibraryPack }
  | { kind: 'correction'; writingId: string; correction: import('./schema').Correction }
  | { kind: 'error'; message: string };

export function parseImport(raw: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(stripCodeFence(raw));
  } catch (e) {
    return { kind: 'error', message: `JSON invalide : ${(e as Error).message}. Vérifiez que tout le texte a été copié (accolades comprises).` };
  }
  const items = Array.isArray(data) ? data : [data];
  if (!items.length) return { kind: 'error', message: 'Fichier vide.' };
  const t = (items[0] as { type?: string })?.type;
  if (t === 'content') {
    const packs: ContentPack[] = [];
    for (const [i, it] of items.entries()) {
      const r = ContentPackSchema.safeParse(it);
      if (!r.success) return { kind: 'error', message: `Pack de cours n°${i + 1} invalide :\n${formatZodError(r.error)}` };
      const integrity = checkPackIntegrity(r.data);
      if (integrity.length) return { kind: 'error', message: `Pack « ${r.data.title} » incohérent :\n${integrity.join('\n')}` };
      packs.push(r.data);
    }
    return { kind: 'content', packs };
  }
  const one = items[0];
  const schemas: [string, z.ZodTypeAny][] = [
    ['calendar', CalendarPackSchema],
    ['backup', BackupSchema],
    ['progress', ProgressSchema],
    ['library', LibraryPackSchema],
    ['correction', CorrectionPackSchema],
  ];
  for (const [name, schema] of schemas) {
    if (t === name) {
      const r = schema.safeParse(one);
      if (!r.success) return { kind: 'error', message: `Fichier « ${name} » invalide :\n${formatZodError(r.error)}` };
      if (name === 'calendar') return { kind: 'calendar', pack: r.data };
      if (name === 'backup') return { kind: 'backup', backup: r.data };
      if (name === 'library') return { kind: 'library', pack: r.data };
      if (name === 'correction') return { kind: 'correction', writingId: r.data.writingId, correction: r.data.correction };
      return { kind: 'progress', progress: r.data };
    }
  }
  return { kind: 'error', message: 'Type de fichier non reconnu : le champ "type" doit valoir "content", "library", "calendar", "correction", "backup" ou "progress".' };
}

export function stripCodeFence(raw: string): string {
  const t = raw.trim();
  const m = t.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return m ? m[1] : t;
}

/** Vérifications de cohérence au-delà du schéma. */
export function checkPackIntegrity(pack: ContentPack): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const s of pack.sessions) {
    if (ids.has(s.id)) errs.push(`• Séance en double : ${s.id}`);
    ids.add(s.id);
    const sum = s.pages.reduce((a, p) => a + p.durationMin, 0);
    if (Math.abs(sum - s.durationMin) > 0.01) errs.push(`• ${s.id} : somme des pages ${sum} min ≠ durée de séance ${s.durationMin} min`);
    const pageIds = new Set<string>();
    for (const p of s.pages) {
      if (pageIds.has(p.id)) errs.push(`• ${s.id} : page en double ${p.id}`);
      pageIds.add(p.id);
      for (const b of p.blocks) {
        if (b.type !== 'exercise') continue;
        const ex = b.exercise;
        if (ex.type === 'mcq') {
          if (ex.correct.some((c) => c >= ex.options.length)) errs.push(`• ${ex.id} : index de bonne réponse hors limites`);
          if (!ex.multiple && ex.correct.length !== 1) errs.push(`• ${ex.id} : QCM à réponse unique avec ${ex.correct.length} bonnes réponses`);
        }
        if (ex.type === 'fill' && !/\[\[[^\]]+\]\]/.test(ex.text)) errs.push(`• ${ex.id} : texte à trous sans [[trou]]`);
      }
    }
  }
  return errs;
}

export interface MergeReport {
  added: string[];
  updated: string[];
  ignored: string[];
}

/** Fusionne des packs : même packId → remplacé si version ≥ ; sessions conservées sinon. */
export function mergePacks(existing: ContentPack[], incoming: ContentPack[]): { packs: ContentPack[]; report: MergeReport } {
  const report: MergeReport = { added: [], updated: [], ignored: [] };
  const known = new Map<string, number>();
  for (const p of existing) for (const s of p.sessions) known.set(s.id, s.version);
  const packs = existing.slice();
  for (const inc of incoming) {
    const i = packs.findIndex((p) => p.packId === inc.packId);
    if (i >= 0 && packs[i].version > inc.version) {
      report.ignored.push(...inc.sessions.map((s) => s.id));
      continue;
    }
    for (const s of inc.sessions) {
      if (!known.has(s.id)) report.added.push(s.id);
      else report.updated.push(s.id);
    }
    if (i >= 0) packs[i] = inc;
    else packs.push(inc);
  }
  return { packs, report };
}

/** Liste finale des séances : intégrées + importées ; à identifiant égal, la version la plus élevée gagne (puis la plus récente). */
export function resolveSessions(builtin: ContentPack[], imported: ContentPack[]): Session[] {
  const map = new Map<string, Session>();
  for (const pack of [...builtin, ...imported]) {
    for (const s of pack.sessions) {
      const cur = map.get(s.id);
      if (!cur || s.version >= cur.version) map.set(s.id, s);
    }
  }
  return [...map.values()];
}

export function mergeCalendar(base: CalendarEvent[], updates: CalendarEvent[]): CalendarEvent[] {
  const map = new Map(base.map((e) => [e.id, e]));
  for (const u of updates) map.set(u.id, u);
  return [...map.values()];
}

/** Fusion de deux progressions (restauration « fusionner ») : rien n'est perdu. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const byId = <T extends { id: string }>(x: T[], y: T[]) => {
    const m = new Map(x.map((i) => [i.id, i]));
    for (const i of y) if (!m.has(i.id)) m.set(i.id, i);
    return [...m.values()];
  };
  const rank = { 'non-commencee': 0, 'en-cours': 1, terminee: 2 } as const;
  const sessions = { ...a.sessions };
  for (const [k, v] of Object.entries(b.sessions)) {
    const cur = sessions[k];
    if (!cur || rank[v.status] > rank[cur.status] || (v.status === cur.status && v.completions > cur.completions)) sessions[k] = v;
  }
  const notions = { ...a.notions };
  for (const [k, v] of Object.entries(b.notions)) {
    const cur = notions[k];
    if (!cur || (v.lastReviewed || 0) > (cur.lastReviewed || 0)) notions[k] = v;
  }
  return {
    ...a,
    sessions,
    notions,
    timeEntries: byId(a.timeEntries, b.timeEntries).sort((x, y) => x.start - y.start),
    attempts: byId(a.attempts, b.attempts).sort((x, y) => x.at - y.at),
    errors: byId(a.errors, b.errors),
    applications: { ...b.applications, ...a.applications },
    calendarOverrides: mergeCalendar(b.calendarOverrides, a.calendarOverrides),
    rewards: byId(a.rewards, b.rewards),
  };
}

/**
 * Adaptateur du dossier « Cap Prépa • écrits et calendrier 2027 » (contenus.json).
 * - les 21 chapitres enrichissent les cours CP27 existants (rapprochement par « parent », titre et parcours vérifiés) ;
 *   base, tableau, exemple et QCM ne sont pas dupliqués : seuls detail, methode, sujet, corrigé, relance et prompt sont ajoutés ;
 * - identifiants stables des ajouts : CP27-B01-METH-v2, CP27-B01-SUJ-v2 (pages detail-v2, methode-v2, sujet-v2) ;
 * - X1 et X2 deviennent deux examens blancs originaux (corrigé fermé jusqu'à la remise) ;
 * - le planning (175 jours) devient un calendrier daté ; les dates officielles sont un instantané du fichier.
 * Fonctions pures : appliquer deux fois l'enrichissement donne le même résultat (pas de doublon).
 */
import { z } from 'zod';
import type { Block, Page, Session } from './schema';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const QcmIn = z.object({
  id: z.string(),
  cours: z.string(),
  question: z.string(),
  correction: z.string(),
  type: z.literal('qcm'),
  origine: z.string().optional(),
  choix: z.array(z.string().min(1)).min(2),
  explications: z.array(z.string().min(1)),
  indexCorrect: z.number().int().min(0),
});
const ModuleIn = z.object({
  parent: z.string().regex(/^CP27-[A-Z]\d{2}$/).optional(),
  titre: z.string().min(1),
  voie: z.string().min(1),
  intro: z.string().optional(),
  base: z.array(z.string()).optional(),
  table: z.array(z.array(z.string())).optional(),
  exemple: z.string().optional(),
  detail: z.array(z.string().min(1)).min(2).optional(),
  qcm: z.array(QcmIn).optional(),
  methode: z.array(z.string().min(1)).length(2).optional(),
  pieces: z.array(z.string().min(1)).optional(),
  sujet: z.string().min(1),
  corrige: z.string().min(1),
  relance: z.string().min(1),
  sources: z.array(z.string()),
  minutes: z.number().int().positive(),
  prompt: z.string().optional(),
});
export const EcritsInSchema = z.object({
  modules: z.record(ModuleIn),
  dates: z.array(z.tuple([z.string(), z.string(), day.nullable(), day.nullable()])),
  annales: z.record(z.string()),
  planning: z.array(z.tuple([day, z.string(), z.array(z.tuple([z.number().int().min(0), z.string(), z.string()]))])),
  sources: z.record(z.object({ titre: z.string().min(1), url: z.string().url() })),
});
export type EcritsIn = z.infer<typeof EcritsInSchema>;

/* ---------------- Calendrier (données dérivées, sans progression) ---------------- */

export const CalBlockSchema = z.object({
  minutes: z.number().int().min(0),
  key: z.string().describe('R = rappels, code de chapitre (B01…), examen blanc (X1, X2) ou code de référence web'),
  kind: z.enum(['rappel', 'module', 'blanc', 'web', 'reserve']),
  text: z.string().describe('Consigne de travail'),
  formalite: z.object({ codes: z.array(z.string()), text: z.string() }).nullable().default(null).describe('Démarche datée prise sur le temps du bloc'),
});
export type CalBlock = z.infer<typeof CalBlockSchema>;

export const CalendrierSchema = z.object({
  type: z.literal('prepa-calendrier'),
  id: z.string(),
  title: z.string(),
  snapshot: day.describe('Date de l’instantané des dates officielles'),
  days: z.array(z.object({ date: day, phase: z.string(), blocks: z.array(CalBlockSchema) })),
  dates: z.array(
    z.object({ code: z.string(), label: z.string(), debut: day.nullable(), fin: day.nullable(), kind: z.enum(['inscription', 'depot', 'ecrit', 'oral', 'info']), optional: z.boolean() }),
  ),
  annales: z.array(z.object({ code: z.string(), title: z.string(), year: z.number().int().nullable(), type: z.string(), url: z.string().url().nullable() })),
  sources: z.array(z.object({ code: z.string(), title: z.string(), url: z.string().url() })),
  modules: z.record(
    z.object({
      sessionId: z.string(),
      title: z.string(),
      voie: z.string(),
      minutes: z.number(),
      relance: z.string(),
      methodeId: z.string(),
      sujetId: z.string(),
      prompt: z.string(),
      sources: z.array(z.string()),
    }),
  ),
  blancs: z.array(
    z.object({ id: z.string(), week: z.number().int(), title: z.string(), parcours: z.string(), pieces: z.array(z.string()), question: z.string(), correction: z.string(), bareme: z.string(), minutes: z.number(), sources: z.array(z.string()), goal: z.string(), relance: z.string(), prompt: z.string() }),
  ),
});
export type Calendrier = z.infer<typeof CalendrierSchema>;
export type CalDay = Calendrier['days'][number];
export type OfficialDate = Calendrier['dates'][number];

/** Parcours facultatifs : la démarche n'est proposée qu'après confirmation. */
export const OPTIONAL_CODES = ['ECR', 'TSM'];
/** Voies retirées du planning (Insee reste une source statistique). */
export const WITHDRAWN_RE = /^(IRA|DGFiP|INSP|magistratures?|INSEE)\b|\b(DGFiP et magistrature)\b/i;
export const ORAL_RE = /^(Oral|Oral Aix|Entretien Lille)\b/;

const FORMALITE_SEP = ' • temps restant pour le bloc prévu. ';
const CODE_ALIASES: Record<string, string> = { Lille: 'LI', INET: 'INET', A: 'A', B: 'B', LI: 'LI', ECR: 'ECR', TSM: 'TSM' };

function parseFormalite(text: string): { text: string; formalite: CalBlock['formalite'] } {
  const i = text.indexOf(FORMALITE_SEP);
  if (i < 0) return { text, formalite: null };
  const f = text.slice(0, i);
  const head = f.split(' • ')[0];
  const codes = head.split(/\s+et\s+/).map((c) => CODE_ALIASES[c.trim()] || c.trim());
  return { text: text.slice(i + FORMALITE_SEP.length), formalite: { codes, text: f } };
}

function dateKind(label: string): OfficialDate['kind'] {
  if (/oraux/i.test(label)) return 'oral';
  if (/écrits/i.test(label)) return 'ecrit';
  if (/inscription|candidature/i.test(label)) return 'inscription';
  if (/dépôt|session|dossier|si retenu/i.test(label)) return 'depot';
  return 'info';
}

/* ---------------- Enrichissement des cours ---------------- */

export const ENRICH_PAGE_IDS = ['detail-v2', 'methode-v2', 'sujet-v2'] as const;
export const methodeId = (sessionId: string) => `${sessionId}-METH-v2`;
export const sujetId = (sessionId: string) => `${sessionId}-SUJ-v2`;

export interface EnrichReport {
  enriched: string[];
  created: string[];
  mismatches: string[];
}

function pagesFor(code: string, m: z.infer<typeof ModuleIn>, sessionId: string, sources: EcritsIn['sources']): Page[] {
  const srcLine = m.sources.filter((c) => sources[c]).map((c) => `${c} · ${sources[c].titre}`).join('\n');
  const detail: Block[] = [
    { type: 'heading', text: m.detail![0] },
    ...m.detail!.slice(1).map((t): Block => ({ type: 'paragraph', text: t })),
  ];
  return [
    { id: 'detail-v2', title: `Approfondissement · ${m.titre}`, kind: 'lesson', durationMin: 8, timedExam: false, blocks: detail },
    {
      id: 'methode-v2',
      title: 'Exercice de méthode',
      kind: 'exercises',
      durationMin: 8,
      timedExam: false,
      blocks: [{ type: 'exercise', exercise: { id: methodeId(sessionId), notions: [], difficulty: 2, points: 1, type: 'open', kind: 'question', prompt: m.methode![0], guidance: 'Fais l’exercice sans regarder la solution, puis compare avec le geste attendu.', modelAnswer: m.methode![1], expectedMinutes: 6 } }],
    },
    {
      id: 'sujet-v2',
      title: `Sujet original · ${m.minutes} min`,
      kind: 'open',
      durationMin: m.minutes,
      timedExam: false,
      blocks: [
        { type: 'exercise', exercise: { id: sujetId(sessionId), notions: [], difficulty: 3, points: 1, type: 'open', kind: 'question', prompt: m.sujet, guidance: `Sujet de travail fictif (${code}), chronométré : ${m.minutes} min. Le corrigé pédagogique reste caché jusqu’à ta réponse.`, modelAnswer: `${m.corrige}\n\n**Relance :** ${m.relance}`, expectedMinutes: m.minutes } },
        ...(srcLine ? [{ type: 'callout', variant: 'info', title: 'Sources et prolongements (internet requis)', text: srcLine } as Block] : []),
      ],
    },
  ];
}

/**
 * Ajoute les pages d'enrichissement aux cours existants, sans toucher aux pages et identifiants déjà présents.
 * Idempotent : les pages *-v2 déjà présentes sont remplacées à l'identique, jamais dupliquées.
 */
export function enrichSessions(sessions: Session[], raw: unknown): { sessions: Session[]; report: EnrichReport } {
  const data = EcritsInSchema.parse(raw);
  const report: EnrichReport = { enriched: [], created: [], mismatches: [] };
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const out = sessions.map((s) => s);
  for (const [code, m] of Object.entries(data.modules)) {
    if (!m.parent) continue;
    const s = byId.get(m.parent);
    if (!s) {
      report.created.push(m.parent);
      continue;
    }
    const lesson = s.pages.find((p) => p.id === 'cours');
    const paras = (lesson?.blocks || []).filter((b) => b.type === 'paragraph').map((b) => (b as { text: string }).text);
    if (m.base && JSON.stringify(m.base) !== JSON.stringify(paras)) report.mismatches.push(`${code} : le cours de ${m.parent} diffère du texte « base »`);
    if (!(s.summary || '').includes(m.voie)) report.mismatches.push(`${code} : parcours « ${m.voie} » absent de ${m.parent}`);
    const add = pagesFor(code, m, s.id, data.sources);
    const kept = s.pages.filter((p) => !(ENRICH_PAGE_IDS as readonly string[]).includes(p.id));
    const at = (id: string) => kept.findIndex((p) => p.id === id);
    const pages = [...kept];
    pages.splice(at('tests') + 1, 0, add[0], add[1]);
    pages.splice(pages.findIndex((p) => p.id === 'production') + 1, 0, add[2]);
    const summary = (s.summary || '').includes('Écrits 2027') ? s.summary : `${s.summary || ''} Écrits 2027 : « ${m.titre} ».`;
    const next: Session = { ...s, pages, summary, durationMin: pages.reduce((a, p) => a + p.durationMin, 0) };
    out[out.indexOf(s)] = next;
    report.enriched.push(code);
  }
  return { sessions: out, report };
}

/* ---------------- Calendrier ---------------- */

const yearOf = (t: string) => {
  const m = t.match(/\b(20\d{2})\b/);
  return m ? Number(m[1]) : null;
};

export function buildCalendrier(raw: unknown, sessions: Session[], snapshot = '2026-12-27'): Calendrier {
  const data = EcritsInSchema.parse(raw);
  const errors: string[] = [];
  const modules: Calendrier['modules'] = {};
  for (const [code, m] of Object.entries(data.modules)) {
    if (!m.parent) continue;
    const s = sessions.find((x) => x.id === m.parent);
    if (!s) errors.push(`${code} : cours ${m.parent} introuvable`);
    modules[code] = { sessionId: m.parent, title: m.titre, voie: m.voie, minutes: m.minutes, relance: m.relance, methodeId: methodeId(m.parent), sujetId: sujetId(m.parent), prompt: m.prompt || '', sources: m.sources };
  }
  const blancs: Calendrier['blancs'] = Object.entries(data.modules)
    .filter(([, m]) => !m.parent)
    .map(([code, m]) => {
      if (!m.pieces?.length) errors.push(`${code} : examen blanc sans pièces`);
      const parts = m.corrige.split(' / ');
      const bareme = parts.map((p, i) => `Question ${i + 1} : ${p.split(' • ')[0]}`).join(' · ');
      const parcours = m.titre.split(' • ')[0].trim();
      return {
        id: `CP27-${code}`,
        week: 0,
        title: m.titre,
        parcours,
        pieces: m.pieces || [],
        question: m.sujet,
        correction: parts.map((p, i) => `**Question ${i + 1}** (${p.split(' • ')[0]}) · ${p.split(' • ').slice(1).join(' • ')}`).join('\n\n'),
        bareme,
        minutes: m.minutes,
        sources: m.sources,
        goal: /Banque/.test(parcours) ? 'bdf-consolidation' : 'inet',
        relance: m.relance,
        prompt: m.prompt || '',
      };
    });
  const days: Calendrier['days'] = data.planning.map(([date, phase, blocks]) => ({
    date,
    phase,
    blocks: blocks.map(([minutes, key, text]) => {
      const { text: t, formalite } = parseFormalite(text);
      const kind: CalBlock['kind'] = key === 'R' ? 'rappel' : minutes === 0 ? 'reserve' : modules[key] ? 'module' : blancs.some((b) => b.id === `CP27-${key}`) ? 'blanc' : 'web';
      if (kind === 'web' && !data.sources[key]) errors.push(`${date} : clé inconnue ${key}`);
      return { minutes, key, kind, text: t, formalite };
    }),
  }));
  for (const d of days) {
    const total = d.blocks.reduce((a, b) => a + b.minutes, 0);
    if (total !== 0 && total !== 240) errors.push(`${d.date} : ${total} min au lieu de 240`);
  }
  if (errors.length) throw new Error('Calendrier incohérent :\n' + errors.join('\n'));
  return {
    type: 'prepa-calendrier',
    id: 'ecrits-2027',
    title: 'Cap Prépa · écrits 2027 (calendrier du 28 décembre au 20 juin)',
    snapshot,
    days,
    dates: data.dates.map(([code, label, debut, fin]) => ({ code, label, debut, fin, kind: dateKind(label), optional: OPTIONAL_CODES.includes(code) || /si retenu|si admissible/.test(label) })),
    annales: Object.entries(data.annales).map(([code, title]) => ({ code, title, year: yearOf(title), type: code === 'J' ? 'Rapport de jury' : code === 'LY6' ? 'Sujet sur ouvrage' : code === 'INET' ? 'Annales à rechercher' : 'Sujet officiel', url: data.sources[code]?.url ?? null })),
    sources: Object.entries(data.sources).map(([code, s]) => ({ code, title: s.titre, url: s.url })),
    modules,
    blancs,
  };
}

/** Comptages vérifiés par la recette. */
export function calendrierStats(c: Calendrier) {
  const sundays = c.days.filter((d) => new Date(d.date + 'T12:00:00Z').getUTCDay() === 0);
  return {
    jours: c.days.length,
    journees240: c.days.filter((d) => d.blocks.reduce((a, b) => a + b.minutes, 0) === 240).length,
    dimanchesVides: sundays.filter((d) => d.blocks.length === 0).length,
    dimanches: sundays.length,
    reserves: c.days.filter((d) => d.blocks.some((b) => b.kind === 'reserve')).map((d) => d.date),
    enrichissements: Object.keys(c.modules).length,
    blancs: c.blancs.length,
    heures: c.days.reduce((a, d) => a + d.blocks.reduce((x, b) => x + b.minutes, 0), 0) / 60,
  };
}

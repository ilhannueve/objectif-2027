/**
 * Adaptateur du dossier pédagogique « Cap Prépa S02–S05 » (pack.json) vers le format de l'application.
 * - pack.json est la seule source (les fichiers « compat » n'en sont qu'une autre vue) ;
 * - l'identifiant préfixé CP27- est conservé comme clé stable (séances, exercices, cartes, cas) ;
 * - les QCM sont mélangés de façon déterministe sans perdre la bonne réponse ni l'appariement choix/explication ;
 * - les corrigés restent des corrigés (jamais des questions) et les codes documentaires restent des sources.
 */
import { z } from 'zod';
import type { Block, ContentPack, Exercise, Page, Session, Source } from './schema';
import { CONTENT_SCHEMA_VERSION } from './schema';
import { normalize, seededShuffle } from './grading';

/* ---------------- Validateur du pack reçu ---------------- */

const cid = z.string().regex(/^CP27-[A-Z0-9-]+$/, 'identifiant CP27- attendu');
const ExoIn = z.object({
  id: cid,
  cours: cid,
  question: z.string().min(1),
  correction: z.string().min(1),
  type: z.enum(['qcm', 'trou', 'production', 'atelier', 'transfert']),
  origine: z.string().optional(),
  choix: z.array(z.string().min(1)).optional(),
  explications: z.array(z.string().min(1)).optional(),
  indexCorrect: z.number().int().min(0).optional(),
  accepte: z.array(z.string().min(1)).optional(),
  titre: z.string().optional(),
});
const CarteIn = z.object({ id: cid, cours: cid, recto: z.string().min(1), verso: z.string().min(1) });
const BlocIn = z.object({ minutes: z.number().positive(), activite: z.string().min(1), ids: z.array(cid).min(1) });
const JourIn = z.object({
  id: cid,
  code: z.string().regex(/^[A-Z]\d{2}$/),
  parcours: z.string().min(1),
  matiere: z.string().min(1),
  titre: z.string().min(1),
  question: z.string().min(1),
  cours: z.array(z.string().min(1)).min(1),
  tableau: z.array(z.array(z.string())).min(2),
  exemple: z.string().min(1),
  sources: z.array(z.string().min(1)),
  exercices: z.array(ExoIn).length(7),
  cartes: z.array(CarteIn).length(3),
  semaine: z.number().int().min(2).max(5),
  jour: z.number().int().min(1).max(7),
  planning: z.array(BlocIn).length(5),
});
const CasIn = z.object({
  id: cid,
  titre: z.string().min(1),
  sources: z.array(z.string()),
  pieces: z.array(z.string().min(1)).length(3),
  question: z.string().min(1),
  correction: z.string().min(1),
  bareme: z.string().min(1),
  minutes: z.number().positive(),
});
export const PrepaPackInSchema = z.object({
  version: z.string(),
  origine: z.string().optional(),
  semaines: z.array(z.number().int()),
  journees: z.array(JourIn).min(1),
  cas: z.array(CasIn),
  sources: z.record(z.object({ titre: z.string().min(1), url: z.string().url() })),
});
export type PrepaPackIn = z.infer<typeof PrepaPackInSchema>;

export const RepereSchema = z.object({ evenement: z.string(), debut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), fin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), source: z.string().url(), verification: z.string() });

/* ---------------- Programme guidé (données dérivées, sans progression) ---------------- */

export const BlockKindSchema = z.enum(['cours', 'atelier1', 'atelier2', 'variante', 'rappel']);
export type BlockKind = z.infer<typeof BlockKindSchema>;

export const ProgrammeSchema = z.object({
  type: z.literal('prepa-programme'),
  id: z.string(),
  title: z.string(),
  sourceVersion: z.string(),
  days: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      index: z.number().int().min(0),
      week: z.number().int(),
      day: z.number().int(),
      parcours: z.string(),
      matiere: z.string(),
      title: z.string(),
      indicativeDate: z.string().nullable(),
      goal: z.string(),
      refs: z.array(z.string()).default([]).describe('Journées citées par une consigne (ex. S03 → S01)'),
      blocks: z.array(
        z.object({
          kind: BlockKindSchema,
          minutes: z.number(),
          label: z.string(),
          pageIds: z.array(z.string()).min(1),
          exerciseIds: z.array(z.string()).min(1),
          goal: z.string(),
          needsExternal: z.boolean().default(false),
        }),
      ).length(5),
      autoIds: z.array(z.string()).describe('QCM et trous corrigés automatiquement'),
      cardIds: z.array(z.string()),
      echoCardIds: z.array(z.string()).describe('Cartes qui reprennent le texte à trous : rappels, pas preuves indépendantes'),
      productionId: z.string(),
    }),
  ),
  cases: z.array(
    z.object({ id: z.string(), week: z.number().int(), title: z.string(), parcours: z.string(), pieces: z.array(z.string()), question: z.string(), correction: z.string(), bareme: z.string(), minutes: z.number(), sources: z.array(z.string()), goal: z.string() }),
  ),
  sources: z.array(z.object({ code: z.string(), title: z.string(), url: z.string().url() })),
  reperes: z.array(RepereSchema),
  method: z.array(z.object({ kind: BlockKindSchema, text: z.string() })),
  grid: z.array(z.string()).describe('Grille d’autoévaluation d’une copie (0, 1 ou 2 par critère)'),
});
export type Programme = z.infer<typeof ProgrammeSchema>;
export type ProgDay = Programme['days'][number];
export type ProgBlock = ProgDay['blocks'][number];
export type ProgCase = Programme['cases'][number];

/** Mode d'emploi du cahier (PDF) : découpage conseillé de chaque bloc. */
export const METHOD: Programme['method'] = [
  { kind: 'cours', text: '5 min pour tenter la question de départ. Lis et annote pendant 25 min. Reconstruis le tableau en 10 min. Passe 10 min sur les tests, 25 min sur la production et 15 min à corriger ce premier bloc. Cache les autres réponses.' },
  { kind: 'atelier1', text: '10 min au plan, 30 min à la production, 10 min à la comparaison avec le corrigé, 10 min à la réécriture.' },
  { kind: 'atelier2', text: 'Premier essai en 15 min, vérifie chaque affirmation en 10 min, reprends sans aide en 15 min et note une erreur en 5 min.' },
  { kind: 'variante', text: 'Traite la variante en 15 min, explique ton raisonnement à voix haute en 5 min, corrige en 10 min.' },
  { kind: 'rappel', text: 'Cartes du jour et rappels à J+1, J+3, J+7 puis J+14. En cas d’erreur, la question revient le lendemain.' },
];

export const GRID = [
  'Ai-je traité tous les verbes de la consigne ?',
  'Chaque affirmation a-t-elle un appui précis ?',
  'Ai-je expliqué le lien entre la preuve et la conclusion ?',
  'Ai-je formulé une limite utile ?',
];

/* ---------------- Correspondances ---------------- */

const SUBJECT_BY_MATIERE: Record<string, string> = {
  'Étude de dossier': 'etude-dossier',
  'Étude de dossier bilingue': 'etude-dossier',
  'Composition économique': 'macroeconomie',
  'Dette publique': 'finances-publiques',
  'Droit public': 'droit-administratif',
  'TAGE MAGE': 'logique',
  'Finances locales': 'finances-locales',
  'Lecture d’ouvrage': 'culture-generale',
  'Anglais économique': 'anglais',
  'Note de synthèse et de propositions': 'methodologie',
  'Culture financière': 'culture-financiere',
  'Questions contemporaines': 'culture-generale',
  'Score IAE-Message': 'expression-francaise',
  'Cas pratique': 'methodologie',
  'Essai de majeure': 'culture-generale',
  'Monnaie et paiements': 'culture-financiere',
  'Finances publiques': 'finances-publiques',
  'Politique monétaire': 'culture-financiere',
  'Écrits et option droit public': 'droit-administratif',
  'Mise en situation collective': 'oraux',
  'Dossier et audition': 'oraux',
  'Oral de spécialité et langue': 'oraux',
  'Entretien en français et anglais': 'oraux',
  'Jury et gestion locale': 'oraux',
  'Note opérationnelle': 'methodologie',
  'Entrée externe en M2': 'methodologie',
  'Anglais, entretien et décision': 'anglais',
};

const BDF_GOAL_BY_MATIERE: Record<string, string> = {
  'Étude de dossier': 'bdf-dossier',
  'Étude de dossier bilingue': 'bdf-dossier',
  'Dette publique': 'bdf-eco',
  'Culture financière': 'bdf-eco',
  'Monnaie et paiements': 'bdf-eco',
  'Politique monétaire': 'bdf-eco',
  'Anglais économique': 'bdf-anglais',
  'Entretien en français et anglais': 'bdf-anglais',
};

export const GOAL_IEP = 'iep';
export const GOAL_AUTRES = 'autres-voies';

export function dayGoal(parcours: string, matiere: string): string {
  if (parcours === 'Banque de France') return BDF_GOAL_BY_MATIERE[matiere] || 'bdf-dossier';
  if (parcours === 'INET') return 'inet';
  if (/Sciences Po/.test(parcours)) return GOAL_IEP;
  return GOAL_AUTRES;
}

/** Objectif auquel imputer le temps d'un atelier, d'après son intitulé (« INET • … », « Banque • … », « Lille »…). */
export function blockGoal(label: string, fallback: string): string {
  const head = label.split('•')[0].trim();
  if (/^INET\b/.test(head)) return 'inet';
  if (/^Banque\b/.test(head)) return 'bdf-dossier';
  if (/^(Anglais)$/.test(head)) return 'bdf-anglais';
  if (/^(Économie|Finances|Culture économique)$/.test(head)) return 'bdf-eco';
  if (/^(Calcul|TAGE)$/.test(head)) return 'bdf-aptitude';
  if (/^(Sciences Po|Lille|Lyon|Aix|Oral Aix|Entretien Lille|Dossiers)$/.test(head)) return GOAL_IEP;
  return fallback;
}

const EXTERNAL_RE = /\b(annale|index|lien|site officiel|notice)\b|à partir d’une annale|dans les deux index/i;

/* ---------------- Conversion ---------------- */

const SUBTRACT = /…/;

function fillText(question: string, accepte: string[]): string {
  const alts = accepte.map((a) => a.replace(/[|\]]/g, ' ').trim()).filter(Boolean);
  return question.replace(SUBTRACT, `[[${alts.join('|')}]]`);
}

function mcqFrom(e: z.infer<typeof ExoIn>): Exercise {
  const choix = e.choix!;
  const expl = e.explications!;
  const order = seededShuffle(choix.map((_, i) => i), e.id);
  const options = order.map((i) => choix[i]);
  const correct = order.indexOf(e.indexCorrect!);
  const letter = (k: number) => String.fromCharCode(65 + k);
  const explanation = [
    `**Bonne réponse : ${letter(correct)}.** ${expl[e.indexCorrect!]}`,
    ...order.map((orig, k) => (orig === e.indexCorrect ? null : `**${letter(k)}.** ${expl[orig]}`)).filter(Boolean),
  ].join('\n\n');
  return { id: e.id, notions: [], difficulty: 2, points: 1, type: 'mcq', question: e.question, options, correct: [correct], multiple: false, explanation };
}

const openKind = (label: string): Extract<Exercise, { type: 'open' }>['kind'] =>
  /\b(Oral|Entretien|Enregistre|à voix haute|pendant \d+ minutes|en \d+ secondes|Plaide)\b/i.test(label) ? 'oral' : /\bnote\b/i.test(label) ? 'note-operationnelle' : 'question';

function openFrom(e: z.infer<typeof ExoIn>, guidance: string, minutes: number): Exercise {
  return {
    id: e.id,
    notions: [],
    difficulty: 2,
    points: 1,
    type: 'open',
    kind: openKind(`${e.titre || ''} ${e.question}`),
    prompt: e.question,
    guidance,
    modelAnswer: e.correction,
    expectedMinutes: minutes,
  };
}

const ex = (exercise: Exercise): Block => ({ type: 'exercise', exercise });

function sourceOf(code: string, pack: PrepaPackIn): Source {
  const s = pack.sources[code];
  return { label: `${code} · ${s.titre}`, url: s.url, kind: 'officiel', verified: false };
}

export interface AdaptResult {
  pack: ContentPack;
  programme: Programme;
  counts: Counts;
}

export interface Counts {
  cours: number;
  qcm: number;
  trous: number;
  productions: number;
  ateliers: number;
  variantes: number;
  cartes: number;
  cas: number;
  references: number;
}

export const EXPECTED: Counts = { cours: 28, qcm: 56, trous: 28, productions: 28, ateliers: 56, variantes: 28, cartes: 84, cas: 4, references: 45 };

const ISO = (d: Date) => d.toISOString().slice(0, 10);

export function adaptPack(raw: unknown, reperesRaw: unknown = [], firstDate = '2026-12-28'): AdaptResult {
  const pack = PrepaPackInSchema.parse(raw);
  const reperes = z.array(RepereSchema).parse(reperesRaw);
  const errors: string[] = [];
  const codes = new Set(pack.journees.map((j) => j.code));
  for (const j of pack.journees) for (const c of j.sources) if (!pack.sources[c]) errors.push(`${j.id} : source inconnue ${c}`);
  for (const c of pack.cas) for (const s of c.sources) if (!pack.sources[s]) errors.push(`${c.id} : source inconnue ${s}`);

  const sessions: Session[] = [];
  const days: Programme['days'] = [];
  const ordered = pack.journees.slice().sort((a, b) => a.semaine - b.semaine || a.jour - b.jour);
  ordered.forEach((j, index) => {
    const byType = (t: string) => j.exercices.filter((e) => e.type === t);
    const qcm = byType('qcm');
    const trou = byType('trou');
    const prod = byType('production');
    const at = byType('atelier');
    const tr = byType('transfert');
    if (qcm.length !== 2 || trou.length !== 1 || prod.length !== 1 || at.length !== 2 || tr.length !== 1) errors.push(`${j.id} : répartition des exercices inattendue`);
    for (const q of qcm) {
      if (!q.choix || !q.explications || q.indexCorrect === undefined) errors.push(`${q.id} : QCM incomplet`);
      else if (q.choix.length !== q.explications.length) errors.push(`${q.id} : choix et explications non appariés`);
      else if (q.indexCorrect >= q.choix.length) errors.push(`${q.id} : indexCorrect hors limites`);
    }
    for (const t of trou) if (!SUBTRACT.test(t.question) || !t.accepte?.length) errors.push(`${t.id} : trou sans « … » ou sans variantes`);
    const plan = j.planning;
    // Ordre des blocs attendu : cours+tests+production / atelier 1 / atelier 2 / variante / cartes
    const expect = [[j.id, ...qcm.map((q) => q.id), trou[0]?.id, prod[0]?.id], [at[0]?.id], [at[1]?.id], [tr[0]?.id], j.cartes.map((c) => c.id)];
    plan.forEach((b, k) => {
      if (JSON.stringify(b.ids) !== JSON.stringify(expect[k])) errors.push(`${j.id} : bloc ${k + 1} ne correspond pas aux exercices (${b.ids.join(', ')})`);
    });
    const subject = SUBJECT_BY_MATIERE[j.matiere];
    if (!subject) errors.push(`${j.id} : matière sans correspondance (${j.matiere})`);
    const goal = dayGoal(j.parcours, j.matiere);
    const m = (k: number) => plan[k].minutes;
    const meth = (k: string) => METHOD.find((x) => x.kind === k)!.text;
    const refs = [...new Set((JSON.stringify(j.exercices).match(/\b[A-Z]\d{2}\b/g) || []).filter((c) => c !== j.code && codes.has(c)))];

    const [h, ...rows] = j.tableau;
    const pages: Page[] = [
      {
        id: 'cours',
        title: j.titre,
        kind: 'lesson',
        durationMin: 40,
        timedExam: false,
        blocks: [
          { type: 'callout', variant: 'exam', title: 'Question de départ (5 min pour la tenter)', text: j.question },
          ...j.cours.map((t): Block => ({ type: 'paragraph', text: t })),
          { type: 'table', caption: 'Tableau à reconstruire de mémoire (10 min)', headers: h, rows },
          { type: 'example', title: 'Exemple', text: j.exemple },
          { type: 'callout', variant: 'info', title: 'Sources officielles (internet requis)', text: j.sources.map((c) => `${c} · ${pack.sources[c].titre}`).join('\n') },
        ],
      },
      { id: 'tests', title: 'Tests : deux QCM et un texte à trous', kind: 'quiz', durationMin: 10, timedExam: false, blocks: [...qcm.map((q) => ex(mcqFrom(q))), ex({ id: trou[0].id, notions: [], difficulty: 2, points: 1, type: 'fill', instructions: 'Complète la phrase (les variantes proposées sont acceptées).', text: fillText(trou[0].question, trou[0].accepte!), explanation: `Réponse attendue : ${trou[0].correction}${trou[0].accepte!.length > 1 ? ` (acceptées : ${trou[0].accepte!.join(', ')})` : ''}.` })] },
      { id: 'production', title: 'Production rédigée', kind: 'open', durationMin: m(0) - 50, timedExam: false, blocks: [ex(openFrom(prod[0], `${meth('cours')}\n\nPuis autoévalue ta copie avec la grille en quatre questions.`, 25))] },
      { id: 'atelier-1', title: at[0].titre || plan[1].activite, kind: 'exercises', durationMin: m(1), timedExam: false, blocks: [ex(openFrom(at[0], meth('atelier1'), m(1)))] },
      { id: 'atelier-2', title: at[1].titre || plan[2].activite.split('•')[0].trim(), kind: 'exercises', durationMin: m(2), timedExam: false, blocks: [ex(openFrom(at[1], meth('atelier2'), m(2)))] },
      { id: 'variante', title: 'Application nouvelle', kind: 'exercises', durationMin: m(3), timedExam: false, blocks: [ex(openFrom(tr[0], meth('variante'), m(3)))] },
      { id: 'rappel', title: 'Rappel actif', kind: 'synthesis', durationMin: m(4), timedExam: false, blocks: j.cartes.map((c) => ex({ id: c.id, notions: [], difficulty: 1, points: 1, type: 'flashcard', front: c.recto, back: c.verso })) },
    ];
    sessions.push({
      id: j.id,
      week: j.semaine,
      day: j.jour,
      order: 1,
      subject: subject || 'methodologie',
      title: `${j.code} · ${j.titre}`,
      summary: `${j.parcours} · ${j.matiere}. Journée guidée de ${plan.reduce((a, b) => a + b.minutes, 0)} min (cahier S02–S05).`,
      durationMin: pages.reduce((a, p) => a + p.durationMin, 0),
      optional: false,
      track: 'prepa-s02-s05',
      goal,
      prerequisites: [],
      notions: [],
      exams: [],
      status: 'provisoire',
      version: 1,
      sources: j.sources.map((c) => sourceOf(c, pack)),
      pages,
    });
    const first = new Date(firstDate + 'T12:00:00Z');
    first.setUTCDate(first.getUTCDate() + index);
    const echo = j.cartes.filter((c) => normalize(c.recto) === normalize(trou[0].question)).map((c) => c.id);
    days.push({
      id: j.id,
      code: j.code,
      index,
      week: j.semaine,
      day: j.jour,
      parcours: j.parcours,
      matiere: j.matiere,
      title: j.titre,
      indicativeDate: ISO(first),
      goal,
      refs,
      blocks: [
        { kind: 'cours', minutes: m(0), label: j.titre, pageIds: ['cours', 'tests', 'production'], exerciseIds: plan[0].ids.slice(1), goal, needsExternal: false },
        { kind: 'atelier1', minutes: m(1), label: plan[1].activite, pageIds: ['atelier-1'], exerciseIds: plan[1].ids, goal: blockGoal(plan[1].activite, goal), needsExternal: EXTERNAL_RE.test(at[0].question) },
        { kind: 'atelier2', minutes: m(2), label: plan[2].activite, pageIds: ['atelier-2'], exerciseIds: plan[2].ids, goal: blockGoal(plan[2].activite, goal), needsExternal: EXTERNAL_RE.test(at[1].question) },
        { kind: 'variante', minutes: m(3), label: 'Application nouvelle', pageIds: ['variante'], exerciseIds: plan[3].ids, goal, needsExternal: false },
        { kind: 'rappel', minutes: m(4), label: 'Rappel actif', pageIds: ['rappel'], exerciseIds: plan[4].ids, goal, needsExternal: false },
      ],
      autoIds: [...qcm.map((q) => q.id), trou[0].id],
      cardIds: j.cartes.map((c) => c.id),
      echoCardIds: echo,
      productionId: prod[0].id,
    });
  });

  const cases: Programme['cases'] = pack.cas.map((c) => {
    const week = Number(c.id.match(/CAS(\d+)$/)?.[1] || 0);
    if (!pack.semaines.includes(week)) errors.push(`${c.id} : semaine introuvable`);
    const parcours = c.titre.split('•')[0].trim();
    return { id: c.id, week, title: c.titre, parcours, pieces: c.pieces, question: c.question, correction: c.correction, bareme: c.bareme, minutes: c.minutes, sources: c.sources, goal: /Banque/.test(parcours) ? 'bdf-dossier' : /INET/.test(parcours) ? 'inet' : /Sciences Po/.test(parcours) ? GOAL_IEP : GOAL_AUTRES };
  });

  if (errors.length) throw new Error('Pack S02–S05 incohérent :\n' + errors.join('\n'));

  const content: ContentPack = {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'prepa-s02-s05',
    title: 'Cap Prépa — semaines 2 à 5 (28 journées guidées)',
    version: 1,
    createdAt: '2026-12-27',
    author: 'ChatGPT (cahier S02–S05), adapté par Claude',
    notes: pack.origine,
    sessions,
  };
  const programme: Programme = {
    type: 'prepa-programme',
    id: 'prepa-s02-s05',
    title: 'Semaines 2 à 5 — Du chiffre à la décision',
    sourceVersion: pack.version,
    days,
    cases,
    sources: Object.entries(pack.sources).map(([code, s]) => ({ code, title: s.titre, url: s.url })),
    reperes,
    method: METHOD,
    grid: GRID,
  };
  return { pack: content, programme, counts: countOf(pack) };
}

export function countOf(pack: PrepaPackIn): Counts {
  const all = pack.journees.flatMap((j) => j.exercices);
  const n = (t: string) => all.filter((e) => e.type === t).length;
  return { cours: pack.journees.length, qcm: n('qcm'), trous: n('trou'), productions: n('production'), ateliers: n('atelier'), variantes: n('transfert'), cartes: pack.journees.reduce((a, j) => a + j.cartes.length, 0), cas: pack.cas.length, references: Object.keys(pack.sources).length };
}

/* ---------------- Simulation d'import : collisions et ressemblances ---------------- */

export interface ImportSimulation {
  added: string[];
  unchanged: string[];
  collisions: { id: string; where: string }[];
  similar: { id: string; other: string; score: number }[];
}

function textsOf(s: Session): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  for (const p of s.pages)
    for (const b of p.blocks) {
      if (b.type !== 'exercise') continue;
      const e = b.exercise;
      const t = e.type === 'mcq' || e.type === 'numeric' ? e.question : e.type === 'fill' ? e.text : e.type === 'open' ? e.prompt : e.type === 'flashcard' ? e.front : e.type === 'truefalse' ? e.statement : e.instructions || '';
      out.push({ id: e.id, text: t });
    }
  return out;
}

const tokens = (s: string) => new Set(normalize(s).replace(/\[\[[^\]]*\]\]/g, ' ').split(/[^a-z0-9]+/).filter((w) => w.length > 3));
export function jaccard(a: string, b: string): number {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let i = 0;
  A.forEach((w) => B.has(w) && i++);
  return i / (A.size + B.size - i);
}

/** Compare le pack adapté au contenu existant (séances intégrées ou importées) sans rien modifier. */
export function simulateImport(existing: Session[], incoming: ContentPack, threshold = 0.6): ImportSimulation {
  const sim: ImportSimulation = { added: [], unchanged: [], collisions: [], similar: [] };
  const byId = new Map(existing.map((s) => [s.id, s]));
  const exIds = new Map<string, string>();
  for (const s of existing) for (const t of textsOf(s)) exIds.set(t.id, s.id);
  const others = existing.filter((s) => s.track !== incoming.packId && !incoming.sessions.some((x) => x.id === s.id)).flatMap(textsOf);
  for (const s of incoming.sessions) {
    const cur = byId.get(s.id);
    if (cur) {
      if (JSON.stringify(cur) === JSON.stringify(s)) sim.unchanged.push(s.id);
      else if (cur.track !== s.track) sim.collisions.push({ id: s.id, where: `séance existante « ${cur.title} »` });
      else sim.unchanged.push(s.id);
    } else sim.added.push(s.id);
    for (const t of textsOf(s)) {
      const owner = exIds.get(t.id);
      if (owner && owner !== s.id) sim.collisions.push({ id: t.id, where: `exercice de ${owner}` });
      for (const o of others) {
        const sc = jaccard(t.text, o.text);
        if (sc >= threshold) sim.similar.push({ id: t.id, other: o.id, score: Math.round(sc * 100) / 100 });
      }
    }
  }
  return sim;
}

/** Intégration idempotente d'un pack dans une liste de packs (même packId : remplacé, jamais dupliqué). */
export function integratePack(packs: ContentPack[], incoming: ContentPack): ContentPack[] {
  const i = packs.findIndex((p) => p.packId === incoming.packId);
  if (i < 0) return [...packs, incoming];
  if (packs[i].version > incoming.version) return packs;
  const next = packs.slice();
  next[i] = incoming;
  return next;
}

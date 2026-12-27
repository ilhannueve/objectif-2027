/**
 * Schémas de données d'Objectif 2027 (source unique de vérité).
 * Les fichiers chatgpt/CONTENT_SCHEMA.json et chatgpt/PROGRESS_SCHEMA.json
 * sont générés à partir de ce fichier (npm run content).
 */
import { z } from 'zod';

export const CONTENT_SCHEMA_VERSION = '1.0';
export const PROGRESS_SCHEMA_VERSION = '1.1';

const id = z.string().min(1).regex(/^[a-z0-9][a-z0-9._-]*$/i, 'Identifiant : lettres, chiffres, . _ - uniquement');
const text = z.string().min(1);

export const SourceSchema = z.object({
  label: text.describe('Nom de la source (ex. « Constitution du 4 octobre 1958, art. 34 »)'),
  url: z.string().url().optional(),
  kind: z.enum(['officiel', 'institutionnel', 'academique', 'manuel', 'autre']).default('autre'),
  verified: z.boolean().default(false).describe('true uniquement si la référence a été vérifiée sur la source'),
});

/* ---------------- Exercices ---------------- */

const exerciseBase = {
  id,
  notions: z.array(id).default([]).describe('Identifiants de notions du CURRICULUM'),
  difficulty: z.number().int().min(1).max(3).default(2),
  points: z.number().positive().default(1),
  chapter: z.string().nullable().optional().describe('Chapitre de révision (ex. « Thème 2 — La procédure budgétaire ») : permet les QCM par chapitre'),
};

export const McqSchema = z.object({
  ...exerciseBase,
  type: z.literal('mcq'),
  question: text,
  options: z.array(text).min(2),
  correct: z.array(z.number().int().min(0)).min(1).describe('Index (0-based) des bonnes réponses'),
  multiple: z.boolean().default(false),
  explanation: text,
});

export const TrueFalseSchema = z.object({
  ...exerciseBase,
  type: z.literal('truefalse'),
  statement: text,
  answer: z.boolean(),
  explanation: text,
});

export const FillSchema = z.object({
  ...exerciseBase,
  type: z.literal('fill'),
  instructions: z.string().optional(),
  text: text.describe('Texte avec trous notés [[réponse]] ou [[réponse|variante|variante]]'),
  explanation: text,
});

export const MatchSchema = z.object({
  ...exerciseBase,
  type: z.literal('match'),
  instructions: z.string().optional(),
  pairs: z.array(z.object({ left: text, right: text })).min(2),
  explanation: text,
});

export const OrderSchema = z.object({
  ...exerciseBase,
  type: z.literal('order'),
  instructions: text,
  items: z.array(text).min(2).describe('Éléments dans le BON ordre (mélangés à l’affichage)'),
  explanation: text,
});

export const NumericSchema = z.object({
  ...exerciseBase,
  type: z.literal('numeric'),
  question: text,
  answer: z.number(),
  tolerance: z.number().min(0).default(0),
  unit: z.string().optional(),
  explanation: text,
});

export const OpenSchema = z.object({
  ...exerciseBase,
  type: z.literal('open'),
  kind: z
    .enum(['question', 'dissertation', 'note-synthese', 'note-operationnelle', 'simulation', 'analyse-document', 'oral'])
    .default('question'),
  prompt: text,
  document: z.string().optional().describe('Document à analyser (texte)'),
  guidance: z.string().optional().describe('Conseils de méthode affichés avant la rédaction'),
  modelAnswer: z.string().optional().describe('Éléments de corrigé affichés APRÈS la tentative'),
  expectedMinutes: z.number().positive().optional(),
});

export const FlashcardSchema = z.object({
  ...exerciseBase,
  type: z.literal('flashcard'),
  front: text,
  back: text,
});

export const ExerciseSchema = z.discriminatedUnion('type', [
  McqSchema,
  TrueFalseSchema,
  FillSchema,
  MatchSchema,
  OrderSchema,
  NumericSchema,
  OpenSchema,
  FlashcardSchema,
]);

/* ---------------- Blocs de contenu ---------------- */

export const BlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), text }),
  z.object({ type: z.literal('paragraph'), text: text.describe('Markdown léger : **gras**, *italique*') }),
  z.object({ type: z.literal('list'), ordered: z.boolean().default(false), items: z.array(text).min(1) }),
  z.object({ type: z.literal('definition'), term: text, text, notion: id.optional() }),
  z.object({
    type: z.literal('callout'),
    variant: z.enum(['info', 'tip', 'warning', 'exam', 'pro', 'method']).default('info'),
    title: z.string().optional(),
    text,
  }),
  z.object({ type: z.literal('example'), title: z.string().optional(), text }),
  z.object({ type: z.literal('formula'), expr: text, explanation: z.string().optional() }),
  z.object({ type: z.literal('table'), caption: z.string().optional(), headers: z.array(z.string()), rows: z.array(z.array(z.string())) }),
  z.object({
    type: z.literal('timeline'),
    title: z.string().optional(),
    events: z.array(z.object({ date: text, label: text, text: z.string().optional() })).min(2),
  }),
  z.object({
    type: z.literal('mindmap'),
    center: text,
    branches: z.array(z.object({ label: text, children: z.array(z.string()).default([]) })).min(2),
  }),
  z.object({
    type: z.literal('flow'),
    title: z.string().optional(),
    steps: z.array(z.object({ label: text, text: z.string().optional() })).min(2),
  }),
  z.object({
    type: z.literal('pyramid'),
    title: z.string().optional(),
    levels: z.array(z.object({ label: text, text: z.string().optional() })).min(2).describe('Du sommet vers la base'),
  }),
  z.object({
    type: z.literal('chart'),
    chart: z.enum(['bar', 'line']),
    title: text,
    labels: z.array(z.string()).min(1),
    series: z.array(z.object({ name: z.string(), data: z.array(z.number()) })).min(1),
    unit: z.string().optional(),
    note: z.string().optional().describe('Nature des données : illustratives ou réelles + source'),
  }),
  z.object({
    type: z.literal('author'),
    name: text,
    dates: z.string().optional(),
    work: z.string().optional(),
    idea: text,
    subjects: z.array(z.string()).default([]),
  }),
  z.object({
    type: z.literal('case'),
    name: text.describe('Ex. « CE, Ass., 20 octobre 1989, Nicolo »'),
    court: z.string().optional(),
    date: z.string().optional(),
    principle: text,
    verified: z.boolean().default(false),
  }),
  z.object({
    type: z.literal('keyfigure'),
    label: text,
    value: text,
    year: z.string().optional(),
    source: text,
    verified: z.boolean().default(false),
  }),
  z.object({ type: z.literal('argument'), thesis: text, arguments: z.array(text).min(1), examples: z.array(z.string()).default([]) }),
  z.object({
    type: z.literal('dialogue'),
    title: z.string().optional(),
    lang: z.string().default('ar-MA').describe('Langue pour la synthèse vocale'),
    lines: z.array(z.object({ speaker: z.string().optional(), ar: z.string().optional(), latin: text, fr: text })).min(1),
  }),
  z.object({ type: z.literal('exercise'), exercise: ExerciseSchema }),
  z.object({ type: z.literal('chatgpt'), prompt: text.describe('Suggestion d’échange avec ChatGPT') }),
]);

export const PageKindSchema = z.enum([
  'intro',
  'definitions',
  'lesson',
  'explanation',
  'examples',
  'diagram',
  'mechanisms',
  'authors',
  'deepening',
  'exercises',
  'quiz',
  'open',
  'synthesis',
  'chatgpt',
  'exam',
]);

export const PageSchema = z.object({
  id,
  title: text,
  kind: PageKindSchema,
  durationMin: z.number().positive().describe('Durée pédagogique estimée en minutes'),
  timedExam: z.boolean().default(false).describe('Page d’examen blanc chronométré'),
  blocks: z.array(BlockSchema).min(1),
});

export const SessionSchema = z.object({
  id,
  week: z.number().int().min(1),
  day: z.number().int().min(1).max(7).describe('1 = lundi … 7 = dimanche'),
  order: z.number().int().min(1).default(1),
  subject: id.describe('Identifiant de matière du CURRICULUM'),
  title: text,
  summary: z.string().optional(),
  durationMin: z.number().positive(),
  optional: z.boolean().default(false),
  track: z.string().optional().describe('Parcours spécifique : tage-mage, iae-message, toeic…'),
  goal: z.string().optional().describe('Objectif de planification auquel le temps est imputé (ex. inet, bdf-dossier, partiel-fp, darija)'),
  prerequisites: z.array(id).default([]).describe('Identifiants de séances à terminer avant'),
  notions: z.array(id).default([]),
  exams: z.array(id).default([]),
  status: z.enum(['verifie', 'provisoire']).default('provisoire'),
  version: z.number().int().min(1).default(1),
  sources: z.array(SourceSchema).default([]),
  pages: z.array(PageSchema).min(1),
});

export const ContentPackSchema = z.object({
  type: z.literal('content'),
  schemaVersion: z.string(),
  packId: id,
  title: text,
  version: z.number().int().min(1),
  createdAt: z.string(),
  author: z.string().default('ChatGPT'),
  notes: z.string().optional(),
  sessions: z.array(SessionSchema).min(1),
});

/* ---------------- Référentiel ---------------- */

export const CurriculumSchema = z.object({
  type: z.literal('curriculum'),
  schemaVersion: z.string(),
  version: z.number().int(),
  updatedAt: z.string(),
  exams: z.array(
    z.object({
      id,
      name: text,
      sector: z.enum(['public', 'prive']),
      priority: z.number().int().min(1).max(5),
      officialUrl: z.string().url().optional(),
      programStatus: z.enum(['verifie', 'a-verifier']),
      notes: z.string().optional(),
    }),
  ),
  subjects: z.array(
    z.object({
      id,
      name: text,
      color: z.string(),
      group: z.string(),
      chapters: z.array(
        z.object({
          id,
          name: text,
          notions: z.array(z.object({ id, name: text, exams: z.array(id).default([]) })),
        }),
      ),
    }),
  ),
  tracks: z.array(z.object({ id, name: text, exam: id, categories: z.array(z.object({ id, name: text, subject: id, notions: z.array(id) })) })),
});

/* ---------------- Calendrier ---------------- */

export const CalendarEventSchema = z.object({
  id,
  exam: z.string(),
  name: text,
  sector: z.enum(['public', 'prive']),
  priority: z.number().int().min(1).max(5).default(3),
  registrationOpen: z.string().optional(),
  registrationClose: z.string().optional(),
  examDates: z.array(z.object({ label: z.string(), date: z.string() })).default([]),
  dateStatus: z.enum(['confirmee', 'estimation', 'inconnue']),
  conditions: z.string().optional(),
  location: z.string().optional(),
  officialUrl: z.string().url().optional(),
  lastVerified: z.string().nullable().default(null),
  notes: z.string().optional(),
  registrationState: z.enum(['non-publie', 'a-venir', 'ouverte', 'cloturee']).optional(),
  diplomas: z.string().optional(),
  program: z.string().optional(),
  posts: z.string().optional(),
  links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
});

export const CalendarPackSchema = z.object({
  type: z.literal('calendar'),
  schemaVersion: z.string(),
  updatedAt: z.string(),
  events: z.array(CalendarEventSchema),
});

/* ---------------- Progression (données personnelles, restent sur l’appareil) ---------------- */

export const TimeEntrySchema = z.object({
  id: z.string(),
  start: z.number().describe('Horodatage ms'),
  end: z.number(),
  seconds: z.number().min(0),
  sessionId: z.string().nullable(),
  pageId: z.string().nullable(),
  subject: z.string().nullable(),
  manual: z.boolean().default(false),
  note: z.string().optional(),
  goal: z.string().nullable().optional().describe('Objectif imputé (planning)'),
  activity: z.enum(['cours', 'exercices', 'memorisation', 'revision', 'examen', 'redaction', 'autre']).optional(),
});

export const AttemptSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  sessionId: z.string().nullable(),
  pageId: z.string().nullable(),
  subject: z.string().nullable(),
  notions: z.array(z.string()).default([]),
  type: z.string(),
  answer: z.unknown(),
  correct: z.boolean().nullable().describe('null pour les réponses ouvertes (non évaluées automatiquement)'),
  score: z.number().min(0).max(1).nullable(),
  at: z.number(),
  context: z.enum(['seance', 'revision', 'examen']).default('seance'),
});

export const SessionProgressSchema = z.object({
  sessionId: z.string(),
  status: z.enum(['non-commencee', 'en-cours', 'terminee']),
  lastPageIndex: z.number().int().min(0).default(0),
  visitedPages: z.array(z.string()).default([]),
  startedAt: z.number().nullable().default(null),
  completedAt: z.number().nullable().default(null),
  completions: z.number().int().min(0).default(0),
  prerequisiteOverride: z.boolean().default(false),
  difficulty: z.string().optional().describe('Difficulté exprimée par l’utilisateur'),
  contentVersion: z.number().int().optional(),
});

export const NotionStateSchema = z.object({
  notionId: z.string(),
  level: z.number().int().min(0).max(3).describe('0 non étudié, 1 compris avec assistance, 2 expliqué sans assistance, 3 maîtrisé et applicable'),
  consulted: z.boolean().default(false),
  reviewStage: z.number().int().min(0).max(5).default(0).describe('Index dans [J+1, J+3, J+7, J+15, J+30]'),
  nextReview: z.number().nullable().default(null),
  lastReviewed: z.number().nullable().default(null),
  history: z.array(z.object({ at: z.number(), level: z.number(), source: z.string() })).default([]),
});

export const ErrorNoteSchema = z.object({
  id: z.string(),
  at: z.number(),
  exerciseId: z.string().nullable(),
  subject: z.string().nullable(),
  notions: z.array(z.string()).default([]),
  text: z.string(),
  resolved: z.boolean().default(false),
});

export const PlanItemSchema = z.object({ subject: z.string(), minutes: z.number().min(0), label: z.string().optional() });

export const SettingsSchema = z.object({
  theme: z.enum(['clair', 'sombre', 'systeme']).default('clair'),
  fontScale: z.number().min(0.8).max(1.6).default(1),
  mode: z.enum(['minimum', 'normal', 'intensif']).default('normal'),
  startDate: z.string().describe('Date ISO (AAAA-MM-JJ) du début de la préparation'),
  weeklyPlan: z.array(z.array(PlanItemSchema)).length(7).describe('Index 0 = lundi'),
  autoStartTimer: z.boolean().default(true),
  pauseReminderMin: z.number().min(0).default(50),
  includeSaturday: z.boolean().default(true),
});

export const ApplicationStatusSchema = z.object({
  eventId: z.string(),
  status: z.enum(['a-etudier', 'interesse', 'inscrit', 'dossier-envoye', 'admissible', 'admis', 'abandonne']),
  note: z.string().optional(),
});

/* ---------------- Planification par objectifs ---------------- */

export const GoalSchema = z.object({
  id: z.string(),
  name: z.string(),
  track: z.enum(['partiels', 'bdf', 'inet', 'perso', 'autre']),
  hours: z.number().min(0).describe('Volume cible (heures)'),
  startDate: z.string().describe('AAAA-MM-JJ'),
  deadline: z.string().describe('AAAA-MM-JJ : le travail doit être fini la veille'),
  priority: z.number().int().min(1).max(5).default(3),
  active: z.boolean().default(true),
  inCapacity: z.boolean().default(true).describe('false = matière personnelle qui ne prend pas sur le temps des concours'),
  color: z.string().optional(),
  notes: z.string().optional(),
});

export const UniExamSchema = z.object({
  id: z.string(),
  subject: z.string(),
  date: z.string().describe('AAAA-MM-JJ'),
  start: z.string().nullable().default(null).describe('HH:MM ou null si non communiqué'),
  end: z.string().nullable().default(null),
  kind: z.enum(['ecrit', 'oral']).default('ecrit'),
  goalId: z.string(),
  note: z.string().optional(),
  checklist: z.record(z.boolean()).default({}),
  chapters: z.array(z.string()).default([]).describe('Chapitres du cours à réviser, dans l’ordre'),
});

export const AvailabilitySchema = z.object({
  weekly: z.array(z.number().min(0)).length(7).describe('Minutes disponibles par jour, index 0 = lundi'),
  exceptions: z.array(z.object({ date: z.string(), minutes: z.number().min(0), note: z.string().optional() })).default([]),
});

export const PlanSnapshotSchema = z.object({
  createdAt: z.number(),
  days: z.array(z.object({ date: z.string(), items: z.array(z.object({ goal: z.string(), minutes: z.number() })) })),
});

export const CardStateSchema = z.object({
  box: z.number().int().min(0).max(6).default(0),
  due: z.number().default(0),
  reps: z.number().int().default(0),
  lapses: z.number().int().default(0),
  last: z.number().nullable().default(null),
  history: z.array(z.object({ at: z.number(), grade: z.number() })).default([]),
});

export const CorrectionSchema = z.object({
  note: z.number().min(0).max(20).nullable().default(null),
  comments: z.string().default(''),
  errors: z.string().default(''),
  improvements: z.string().default(''),
  model: z.string().default(''),
  date: z.string().default(''),
});

export const WritingSchema = z.object({
  id: z.string(),
  type: z.enum(['qrc', 'dissertation', 'note-synthese', 'cas-pratique', 'synthese-dossier', 'etude-dossier', 'autre']),
  title: z.string(),
  subject: z.string().nullable().default(null),
  goal: z.string().nullable().default(null),
  prompt: z.string().default(''),
  text: z.string().default(''),
  createdAt: z.number(),
  updatedAt: z.number(),
  seconds: z.number().default(0),
  limitMin: z.number().nullable().default(null),
  versions: z.array(z.object({ at: z.number(), text: z.string() })).default([]),
  correction: CorrectionSchema.nullable().default(null),
});

export const AptitudeRunSchema = z.object({
  id: z.string(),
  at: z.number(),
  mode: z.string(),
  total: z.number(),
  correct: z.number(),
  points: z.number(),
  seconds: z.number(),
  byType: z.record(z.object({ n: z.number(), ok: z.number() })).default({}),
  mistakes: z.array(z.object({ type: z.string(), prompt: z.string(), answer: z.string(), expected: z.string() })).default([]),
});

/* ---------------- Bibliothèque modifiable sans programmation ---------------- */

const libMeta = {
  subject: z.string(),
  chapter: z.string().nullable().default(null),
  subchapter: z.string().nullable().default(null),
};

export const LibQuestionSchema = z.intersection(ExerciseSchema, z.object({ ...libMeta, keywords: z.array(z.string()).default([]), source: z.string().optional() }));

export const LibCardSchema = z.object({
  id,
  ...libMeta,
  front: text,
  back: text,
  kind: z.enum(['definition', 'comparaison', 'application', 'raisonnement', 'vocabulaire', 'autre']).default('definition'),
  difficulty: z.number().int().min(1).max(3).default(2),
  keywords: z.array(z.string()).default([]),
});

export const LibCourseSchema = z.object({
  id,
  ...libMeta,
  title: text,
  kind: z.enum(['cours', 'fiche']).default('cours'),
  body: z.string().describe('Markdown simple : # titres, - listes, **gras**'),
  minutes: z.number().min(0).nullable().default(null),
  updatedAt: z.string().default(''),
});

export const LibResourceSchema = z.object({
  id,
  ...libMeta,
  title: text,
  author: z.string().default(''),
  org: z.string().default(''),
  type: z.enum(['video', 'conference', 'podcast', 'article', 'rapport', 'publication', 'statistiques', 'texte-juridique', 'document', 'site']).default('site'),
  minutes: z.number().min(0).nullable().default(null),
  level: z.number().int().min(1).max(3).default(2),
  interest: z.string().default(''),
  url: z.string().url(),
  publishedAt: z.string().default(''),
  category: z.enum(['indispensable', 'complementaire', 'approfondissement', 'actualite']).default('complementaire'),
});

export const LibSubjectSchema = z.object({
  id,
  name: text,
  color: z.string().default('#64748b'),
  group: z.string().default('autre'),
  track: z.string().optional(),
  chapters: z.array(z.object({ id, name: text, subchapters: z.array(z.object({ id, name: text })).default([]) })).default([]),
});

export const DOSSIER_SECTIONS = [
  ['introduction', 'Introduction'],
  ['contexte', 'Contexte historique'],
  ['economie', 'Analyse économique'],
  ['politique', 'Analyse politique'],
  ['geopolitique', 'Analyse géopolitique'],
  ['acteurs', 'Acteurs'],
  ['enjeux', 'Enjeux'],
  ['donnees', 'Données statistiques'],
  ['exemples', 'Exemples'],
  ['debats', 'Débats et controverses'],
  ['perspectives', 'Perspectives'],
  ['sources', 'Sources'],
  ['questions', 'Questions de réflexion'],
  ['exercices', 'Exercices'],
] as const;

export const LibDossierSchema = z.object({
  id,
  title: text,
  date: z.string().describe('Date de rédaction / mise à jour (AAAA-MM-JJ)'),
  theme: z.string().default('economie'),
  subject: z.string().default('geopolitique'),
  status: z.enum(['provisoire', 'verifie']).default('provisoire'),
  sections: z.record(z.string()).default({}),
  exercises: z.array(ExerciseSchema).default([]),
});

export const LibFileSchema = z.object({ id: z.string(), ...libMeta, name: z.string(), size: z.number(), mime: z.string(), addedAt: z.number() });

export const LibraryItemsSchema = z.object({
  subjects: z.array(LibSubjectSchema).default([]),
  courses: z.array(LibCourseSchema).default([]),
  questions: z.array(LibQuestionSchema).default([]),
  cards: z.array(LibCardSchema).default([]),
  resources: z.array(LibResourceSchema).default([]),
  dossiers: z.array(LibDossierSchema).default([]),
  files: z.array(LibFileSchema).default([]),
});

export const LibraryPackSchema = z.object({
  type: z.literal('library'),
  schemaVersion: z.string(),
  title: z.string().optional(),
  items: LibraryItemsSchema.partial(),
});

export const LibraryStateSchema = z.object({ items: LibraryItemsSchema, hidden: z.array(z.string()).default([]) });

export const CorrectionPackSchema = z.object({
  type: z.literal('correction'),
  schemaVersion: z.string(),
  writingId: z.string(),
  correction: CorrectionSchema,
});

/* ---------------- Journées guidées (programme S02–S05) ---------------- */

const dayKeyStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const GuidedStateSchema = z.object({
  settings: z
    .object({
      minutes: z.array(z.number().int().min(5).max(180)).length(5).default([90, 60, 45, 30, 15]).describe('Durée des cinq blocs (total plafonné à 240 min)'),
      restDays: z.array(z.number().int().min(0).max(6)).default([]).describe('Jours sans journée guidée (0 = lundi)'),
      startOverride: dayKeyStr.nullable().default(null),
      engine: z.enum(['calendrier', 'sequence']).default('calendrier').describe('calendrier = planning daté 2027 ; sequence = 28 journées S02–S05 à la suite'),
      calStart: dayKeyStr.nullable().default(null).describe('Premier jour du calendrier réellement utilisé : aucun retard compté avant'),
      langue: z.string().default('anglais').describe('Langue des exercices (anglais par défaut)'),
      majeure: z.string().default('').describe('Majeure choisie (vide = non choisie)'),
    })
    .default({}),
  days: z
    .record(
      z.object({
        startedOn: dayKeyStr,
        current: z.number().int().min(0).max(5).default(0),
        done: z.array(z.number().int().min(0).max(4)).default([]),
        skipped: z.array(z.number().int().min(0).max(4)).default([]),
        completedOn: dayKeyStr.nullable().default(null),
      }),
    )
    .default({}),
  selfEval: z.record(z.array(z.number().int().min(0).max(2)).length(4)).default({}).describe('Grille de copie (0, 1 ou 2 par critère) : autoévaluation, jamais une note de concours'),
  swaps: z.record(z.object({ dayId: z.string(), caseId: z.string(), at: z.number() })).default({}).describe('Clé = numéro de semaine'),
  cases: z
    .record(z.object({ startedAt: z.number(), submittedAt: z.number().nullable().default(null), answer: z.string().default(''), grid: z.array(z.number().int().min(0).max(2)).default([]) }))
    .default({}),
  reserve: z
    .array(z.object({ exerciseId: z.string(), dayId: z.string(), reason: z.enum(['cas', 'document-manquant', 'oral']), at: z.number(), doneAt: z.number().nullable().default(null) }))
    .default([]),
  cal: z
    .record(
      z.object({
        startedOn: dayKeyStr,
        plan: z.array(
          z.object({
            minutes: z.number().int().min(0),
            key: z.string(),
            kind: z.enum(['rappel', 'module', 'blanc', 'web', 'reserve', 'lecture', 'simulation']),
            text: z.string(),
            formalite: z.object({ codes: z.array(z.string()), text: z.string() }).nullable().default(null),
            origin: z.object({ date: dayKeyStr, index: z.number().int() }).nullable().default(null).describe('Bloc rattrapé (date et rang d’origine)'),
            note: z.string().default('').describe('Arbitrage affiché'),
          }),
        ),
        done: z.array(z.number().int().min(0)).default([]),
        skipped: z.array(z.number().int().min(0)).default([]),
      }),
    )
    .default({})
    .describe('Journées du calendrier 2027 (clé = date) : composition figée au démarrage'),
  parcours: z.record(z.enum(['oui', 'non'])).default({}).describe('Confirmation par parcours (ECR, TSM, A, B, LI, INET, L) : jamais déduite'),
  convocations: z.array(z.object({ id: z.string(), date: dayKeyStr, label: z.string() })).default([]),
  dateOverrides: z.record(z.object({ debut: dayKeyStr.nullable(), fin: dayKeyStr.nullable(), at: z.number() })).default({}).describe('Mises à jour manuelles des dates officielles (clé = libellé)'),
  lyon: z.object({ date: dayKeyStr.nullable().default(null), livre: z.string().default('') }).default({}),
  annalesUsed: z.array(z.object({ epreuve: z.string(), ref: z.string(), date: dayKeyStr })).default([]),
  reviews: z
    .record(
      z.object({
        dayId: z.string(),
        kind: z.enum(['carte', 'erreur', 'reecriture']),
        stage: z.number().int().min(0).max(5).default(0),
        due: dayKeyStr,
        lapses: z.number().int().min(0).default(0),
        graduated: z.boolean().default(false),
        history: z.array(z.object({ day: dayKeyStr, ok: z.boolean() })).default([]),
      }),
    )
    .default({}),
});
export type GuidedState = z.infer<typeof GuidedStateSchema>;

export const ProgressSchema = z.object({
  type: z.literal('progress'),
  schemaVersion: z.string(),
  exportedAt: z.string().optional(),
  settings: SettingsSchema,
  sessions: z.record(SessionProgressSchema),
  notions: z.record(NotionStateSchema),
  timeEntries: z.array(TimeEntrySchema),
  attempts: z.array(AttemptSchema),
  errors: z.array(ErrorNoteSchema),
  applications: z.record(ApplicationStatusSchema).default({}),
  calendarOverrides: z.array(CalendarEventSchema).default([]),
  rewards: z.array(z.object({ id: z.string(), at: z.number() })).default([]),
  lastLocation: z.object({ sessionId: z.string(), pageIndex: z.number().int() }).nullable().default(null),
  dataVersion: z.number().int().default(1),
  goals: z.array(z.lazy(() => GoalSchema)).default([]),
  uniExams: z.array(z.lazy(() => UniExamSchema)).default([]),
  availability: z.lazy(() => AvailabilitySchema).default({ weekly: [120, 120, 120, 120, 120, 0, 0], exceptions: [] }),
  initialPlan: z.lazy(() => PlanSnapshotSchema).nullable().default(null),
  cardStates: z.record(z.lazy(() => CardStateSchema)).default({}),
  writings: z.array(z.lazy(() => WritingSchema)).default([]),
  aptitudeRuns: z.array(z.lazy(() => AptitudeRunSchema)).default([]),
  guided: z.lazy(() => GuidedStateSchema).default({}),
});

export const BackupSchema = z.object({
  type: z.literal('backup'),
  schemaVersion: z.string(),
  exportedAt: z.string(),
  app: z.literal('objectif-2027'),
  progress: ProgressSchema,
  packs: z.array(ContentPackSchema).default([]),
  library: LibraryStateSchema.optional(),
  files: z.record(z.string()).default({}).describe('Fichiers (PDF) encodés en data URL'),
});

export type Source = z.infer<typeof SourceSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type Block = z.infer<typeof BlockSchema>;
export type Page = z.infer<typeof PageSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type ContentPack = z.infer<typeof ContentPackSchema>;
export type Curriculum = z.infer<typeof CurriculumSchema>;
export type CalendarEvent = z.infer<typeof CalendarEventSchema>;
export type CalendarPack = z.infer<typeof CalendarPackSchema>;
export type TimeEntry = z.infer<typeof TimeEntrySchema>;
export type Attempt = z.infer<typeof AttemptSchema>;
export type SessionProgress = z.infer<typeof SessionProgressSchema>;
export type NotionState = z.infer<typeof NotionStateSchema>;
export type ErrorNote = z.infer<typeof ErrorNoteSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type PlanItem = z.infer<typeof PlanItemSchema>;
export type Progress = z.infer<typeof ProgressSchema>;
export type Backup = z.infer<typeof BackupSchema>;
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type UniExam = z.infer<typeof UniExamSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type PlanSnapshot = z.infer<typeof PlanSnapshotSchema>;
export type CardState = z.infer<typeof CardStateSchema>;
export type Writing = z.infer<typeof WritingSchema>;
export type Correction = z.infer<typeof CorrectionSchema>;
export type AptitudeRun = z.infer<typeof AptitudeRunSchema>;
export type LibQuestion = z.infer<typeof LibQuestionSchema>;
export type LibCard = z.infer<typeof LibCardSchema>;
export type LibCourse = z.infer<typeof LibCourseSchema>;
export type LibResource = z.infer<typeof LibResourceSchema>;
export type LibSubject = z.infer<typeof LibSubjectSchema>;
export type LibDossier = z.infer<typeof LibDossierSchema>;
export type LibFile = z.infer<typeof LibFileSchema>;
export type LibraryItems = z.infer<typeof LibraryItemsSchema>;
export type LibraryState = z.infer<typeof LibraryStateSchema>;
export type LibraryPack = z.infer<typeof LibraryPackSchema>;
export type Activity = NonNullable<TimeEntry['activity']>;

/** Résumé lisible d’erreurs zod */
export function formatZodError(err: z.ZodError, max = 8): string {
  return err.issues
    .slice(0, max)
    .map((i) => `• ${i.path.join('.') || '(racine)'} : ${i.message}`)
    .join('\n') + (err.issues.length > max ? `\n… et ${err.issues.length - max} autre(s) erreur(s)` : '');
}

/**
 * Schémas de données d'Objectif 2027 (source unique de vérité).
 * Les fichiers chatgpt/CONTENT_SCHEMA.json et chatgpt/PROGRESS_SCHEMA.json
 * sont générés à partir de ce fichier (npm run content).
 */
import { z } from 'zod';

export const CONTENT_SCHEMA_VERSION = '1.0';
export const PROGRESS_SCHEMA_VERSION = '1.0';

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
  theme: z.enum(['clair', 'sombre', 'systeme']).default('systeme'),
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
});

export const BackupSchema = z.object({
  type: z.literal('backup'),
  schemaVersion: z.string(),
  exportedAt: z.string(),
  app: z.literal('objectif-2027'),
  progress: ProgressSchema,
  packs: z.array(ContentPackSchema).default([]),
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

/** Résumé lisible d’erreurs zod */
export function formatZodError(err: z.ZodError, max = 8): string {
  return err.issues
    .slice(0, max)
    .map((i) => `• ${i.path.join('.') || '(racine)'} : ${i.message}`)
    .join('\n') + (err.issues.length > max ? `\n… et ${err.issues.length - max} autre(s) erreur(s)` : '');
}

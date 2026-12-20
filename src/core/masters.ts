/**
 * Masters et IAE (lot 1A) — modèle de données, recherche, échéances, conditions d'accès et import.
 * Fonctions pures et déterministes : la date du jour est toujours passée en paramètre.
 * Le catalogue (données publiques vérifiées) et les données personnelles (favoris, suivi, notes,
 * profil) sont deux formats distincts, versionnés séparément.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Schémas — catalogue
// ---------------------------------------------------------------------------

export const MASTERS_FORMAT = 'cap-prepa.masters';
export const MASTERS_VERSION = 1;
export const PERSO_FORMAT = 'cap-prepa.masters-perso';
export const PERSO_VERSION = 1;

const ID = z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, 'identifiant : minuscules, chiffres, points et tirets');
const DAY = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date au format AAAA-MM-JJ')
  .refine((d) => isRealDay(d), 'date inexistante');
const TIME = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'heure au format HH:MM');
/** Seuls les liens web https (ou http) sont acceptés : pas de javascript:, data:, file:… */
export const SafeUrl = z.string().max(2000).refine((u) => isSafeUrl(u), 'lien refusé : seule une adresse http(s) complète est acceptée');
const TXT = z.string().max(2000);

export const Tri = z.enum(['oui', 'non', 'inconnu']);
export type Tri = z.infer<typeof Tri>;

export const SourceSchema = z.object({
  id: ID,
  url: SafeUrl,
  titre: TXT,
  consulteLe: DAY.nullable(),
});

export const ConditionSchema = z.object({
  id: ID,
  type: z.enum(['diplome', 'discipline', 'langue', 'test', 'dossier', 'autre']),
  libelle: TXT,
  /** confirmee : lue sur la source officielle ; a-verifier : à contrôler. */
  statut: z.enum(['confirmee', 'a-verifier']),
  obligatoire: z.boolean().nullable(),
  /** Exigence comparable au profil (diplômes uniquement). */
  exige: z.object({ niveau: z.enum(['bac+3', 'bac+4', 'bac+5']).nullable().default(null), ects: z.number().int().positive().nullable().default(null) }).nullable().default(null),
  note: TXT.nullable().default(null),
  sourceId: ID.nullable().default(null),
});

export const EcheanceSchema = z.object({
  id: ID,
  type: z.enum(['ouverture', 'cloture', 'scores', 'ecrits', 'entretiens', 'resultats', 'autre']),
  libelle: TXT.nullable().default(null),
  /** null = date non connue : jamais de compte à rebours. */
  date: DAY.nullable(),
  /** Fin d'une période (ex. entretiens du … au …). */
  dateFin: DAY.nullable().default(null),
  /** Heure limite, seulement si elle est écrite sur la source. */
  heure: TIME.nullable().default(null),
  precision: z.enum(['jour', 'periode', 'mois', 'inconnue']),
  statut: z.enum(['confirmee', 'a-verifier']),
  sourceId: ID.nullable().default(null),
});

export const TestSchema = z.object({
  nom: TXT,
  statut: z.enum(['exige', 'facultatif', 'inconnu']),
  dispense: TXT.nullable().default(null),
  note: TXT.nullable().default(null),
});

const Frais = z.object({ montant: z.number().nonnegative().nullable(), note: TXT.nullable().default(null) });

export const FormationSchema = z.object({
  /** Identifiant stable : établissement.parcours.campus.année-d’entrée.voie.campagne */
  id: ID,
  etablissement: z.object({ id: ID, nom: TXT, type: z.enum(['iae', 'universite', 'ecole', 'ipag', 'iep', 'institut', 'autre']).nullable().default(null) }),
  parcours: z.object({ id: ID, intitule: TXT, mention: TXT.nullable().default(null) }),
  campus: z.object({ ville: TXT.nullable(), region: TXT.nullable() }),
  /** Année dans laquelle on entre (M1, M2, AST2, 4e année d’IEP…) — distincte du niveau final. */
  anneeEntree: z.enum(['M1', 'M2', 'AST1', 'AST2', 'IEP-4A', 'IEP-cycle-master', 'autre']),
  niveauFinal: z.enum(['bac+5', 'bac+6', 'autre']).nullable(),
  diplome: z.object({ type: z.enum(['master-national', 'grade-master', 'autre-titre', 'a-verifier']), libelle: TXT.nullable().default(null) }),
  voie: z.enum(['initiale', 'alternance', 'continue', 'plusieurs']).nullable(),
  campagne: z.string().regex(/^\d{4}$/),
  domaines: z.array(TXT).default([]),
  acces: z.object({
    externe: z.enum(['ouvert', 'ferme', 'inconnu']),
    modalites: TXT.nullable().default(null),
    disciplinesAdmises: z.array(TXT).nullable().default(null),
    disciplinesNote: TXT.nullable().default(null),
    conditions: z.array(ConditionSchema).default([]),
  }),
  /** Alternance par année du diplôme : { "M1": "non", "M2": "oui" }. Absent = inconnu. */
  alternance: z.record(z.enum(['M1', 'M2']), Tri).default({}),
  frais: z.object({ candidature: Frais, scolarite: Frais }).default({ candidature: { montant: null, note: null }, scolarite: { montant: null, note: null } }),
  tests: z.array(TestSchema).default([]),
  portail: z.object({ nom: TXT.nullable(), url: SafeUrl.nullable().default(null), note: TXT.nullable().default(null) }).default({ nom: null, url: null, note: null }),
  /** Lien direct vers la candidature : seulement s'il est connu. */
  lienCandidature: SafeUrl.nullable().default(null),
  echeances: z.array(EcheanceSchema).default([]),
  sources: z.array(SourceSchema).min(1, 'au moins une source officielle'),
  verifieLe: DAY.nullable(),
  statutFiche: z.enum(['controlee', 'a-completer']),
  remarques: TXT.nullable().default(null),
});
export type Formation = z.infer<typeof FormationSchema>;
export type Echeance = z.infer<typeof EcheanceSchema>;
export type Condition = z.infer<typeof ConditionSchema>;

export const CatalogueSchema = z.object({
  format: z.literal(MASTERS_FORMAT),
  version: z.literal(MASTERS_VERSION),
  campagne: z.string().regex(/^\d{4}$/).nullable().default(null),
  exporteLe: DAY.nullable().default(null),
  description: TXT.nullable().default(null),
  formations: z.array(FormationSchema),
});
export type Catalogue = z.infer<typeof CatalogueSchema>;

// ---------------------------------------------------------------------------
// Schémas — données personnelles (jamais dans le catalogue)
// ---------------------------------------------------------------------------

export const SUIVI_STATUTS = ['a-etudier', 'dossier-prepare', 'depose', 'entretien', 'admis', 'refuse', 'abandonne'] as const;
export const SUIVI_LABELS: Record<(typeof SUIVI_STATUTS)[number], string> = {
  'a-etudier': 'À étudier',
  'dossier-prepare': 'Dossier préparé',
  depose: 'Déposé',
  entretien: 'Entretien',
  admis: 'Admis',
  refuse: 'Refusé',
  abandonne: 'Abandonné',
};
export type SuiviStatut = (typeof SUIVI_STATUTS)[number];

export const ProfilSchema = z.object({
  /** Plus haut niveau validé (diplôme obtenu). null = non renseigné. */
  niveauValide: z.enum(['bac+2', 'bac+3', 'bac+4', 'bac+5']).nullable().default(null),
  /** Année en cours de préparation, ex. bac+4 pour un M1 en cours. */
  niveauEnCours: z.enum(['bac+3', 'bac+4', 'bac+5']).nullable().default(null),
});
export type Profil = z.infer<typeof ProfilSchema>;

export const PersoSchema = z.object({
  format: z.literal(PERSO_FORMAT),
  version: z.literal(PERSO_VERSION),
  profil: ProfilSchema.default({}),
  favoris: z.record(z.string(), z.object({ ajouteLe: z.number() })).default({}),
  suivi: z
    .record(
      z.string(),
      z.object({
        statut: z.enum(SUIVI_STATUTS).default('a-etudier'),
        note: z.string().max(20000).default(''),
        pieces: z.array(z.object({ id: z.string(), libelle: z.string().max(300), fait: z.boolean() })).default([]),
        majLe: z.number().default(0),
      }),
    )
    .default({}),
  /** Formations importées par l'utilisateur (le catalogue intégré reste dans l'application). */
  catalogueImporte: z.array(FormationSchema).default([]),
  dernierImport: z.number().nullable().default(null),
});
export type Perso = z.infer<typeof PersoSchema>;

export function emptyPerso(): Perso {
  return PersoSchema.parse({ format: PERSO_FORMAT, version: PERSO_VERSION });
}

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------

export function isRealDay(d: string): boolean {
  const [y, m, dd] = d.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, dd));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === dd;
}

export function isSafeUrl(u: string): boolean {
  if (/[\s<>"']/.test(u)) return false;
  try {
    const url = new URL(u);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !!url.hostname && url.hostname.includes('.') && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Jour civil à Paris (AAAA-MM-JJ) pour un instant donné. */
export function parisDay(ts: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts));
}

/** Nombre de jours civils de a à b (AAAA-MM-JJ). */
export function dayDiff(a: string, b: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** Recherche sans accents ni casse. */
export function norm(s: string | null | undefined): string {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .toLowerCase()
    .trim();
}

// ---------------------------------------------------------------------------
// Catalogue effectif = intégré + importé (l'import remplace une fiche de même identifiant)
// ---------------------------------------------------------------------------

export function effectiveCatalogue(builtin: Formation[], imported: Formation[]): Formation[] {
  const map = new Map(builtin.map((f) => [f.id, f]));
  for (const f of imported) map.set(f.id, f);
  return [...map.values()];
}

// ---------------------------------------------------------------------------
// Campagne et échéances
// ---------------------------------------------------------------------------

export type CampaignState = 'a-venir' | 'ouverte' | 'close' | 'inconnu';
export const CAMPAIGN_LABELS: Record<CampaignState, string> = { 'a-venir': 'À venir', ouverte: 'Ouverte', close: 'Close', inconnu: 'Dates à vérifier' };

/** État des candidatures, d'après les dates d'ouverture et de clôture (jour de clôture inclus). */
export function campaignState(f: Formation, today: string): CampaignState {
  const open = f.echeances.find((e) => e.type === 'ouverture' && e.date);
  const close = f.echeances.find((e) => e.type === 'cloture' && e.date);
  if (!open && !close) return 'inconnu';
  if (close && today > close.date!) return 'close';
  if (open && today < open.date!) return 'a-venir';
  if (open && close) return 'ouverte';
  // une seule borne connue
  if (open && !close) return today >= open.date! ? 'inconnu' : 'a-venir';
  return 'inconnu';
}

export type Urgency = 'jour-meme' | 'j-1' | 'j-2' | 'j-7' | 'j-30' | null;
/** Paliers d'alerte J−30, J−7, J−2, J−1 et le jour même. Aucune alerte sans date. */
export function urgencyOf(date: string | null, today: string): { days: number | null; level: Urgency } {
  if (!date) return { days: null, level: null };
  const d = dayDiff(today, date);
  if (d < 0) return { days: d, level: null };
  const level: Urgency = d === 0 ? 'jour-meme' : d === 1 ? 'j-1' : d === 2 ? 'j-2' : d <= 7 ? 'j-7' : d <= 30 ? 'j-30' : null;
  return { days: d, level };
}
export const URGENCY_LABELS: Record<Exclude<Urgency, null>, string> = { 'jour-meme': 'Aujourd’hui', 'j-1': 'Demain (J−1)', 'j-2': 'J−2', 'j-7': 'Moins de 7 jours', 'j-30': 'Moins de 30 jours' };

export const ECHEANCE_LABELS: Record<Echeance['type'], string> = {
  ouverture: 'Ouverture des candidatures',
  cloture: 'Clôture des candidatures',
  scores: 'Remise des scores',
  ecrits: 'Écrits',
  entretiens: 'Entretiens',
  resultats: 'Résultats',
  autre: 'Autre échéance',
};

export interface CalendarItem { formation: Formation; echeance: Echeance; days: number | null; level: Urgency }

/** Calendrier commun : dates connues triées, et à part les dates à vérifier. */
export function calendarOf(list: Formation[], today: string): { dated: CalendarItem[]; toVerify: { formation: Formation; echeance: Echeance | null }[] } {
  const dated: CalendarItem[] = [];
  const toVerify: { formation: Formation; echeance: Echeance | null }[] = [];
  for (const f of list) {
    for (const e of f.echeances) {
      if (e.date) dated.push({ formation: f, echeance: e, ...urgencyOf(e.date, today) });
      else toVerify.push({ formation: f, echeance: e });
    }
    if (!f.echeances.some((e) => e.date)) {
      if (!f.echeances.length) toVerify.push({ formation: f, echeance: null });
    }
  }
  dated.sort((a, b) => a.echeance.date!.localeCompare(b.echeance.date!) || a.formation.parcours.intitule.localeCompare(b.formation.parcours.intitule));
  return { dated, toVerify };
}

/** Prochaine échéance datée, aujourd'hui inclus. */
export function nextDeadline(f: Formation, today: string): Echeance | null {
  return f.echeances.filter((e) => e.date && e.date >= today).sort((a, b) => a.date!.localeCompare(b.date!))[0] ?? null;
}

/** Bloc « Prochaines échéances » : les trois actions datées les plus proches parmi les favoris. */
export function upcomingForFavorites(list: Formation[], perso: Perso, today: string, n = 3): { state: 'aucun-favori' | 'aucune-date' | 'ok'; items: CalendarItem[] } {
  const favs = list.filter((f) => perso.favoris[f.id]);
  if (!favs.length) return { state: 'aucun-favori', items: [] };
  const items = favs
    .flatMap((f) => f.echeances.filter((e) => e.date && e.date >= today).map((e) => ({ formation: f, echeance: e, ...urgencyOf(e.date, today) })))
    .sort((a, b) => a.echeance.date!.localeCompare(b.echeance.date!))
    .slice(0, n);
  return { state: items.length ? 'ok' : 'aucune-date', items };
}

// ---------------------------------------------------------------------------
// Puis-je candidater ? — aucune probabilité, seulement des conditions explicites
// ---------------------------------------------------------------------------

const LEVEL: Record<string, number> = { 'bac+2': 2, 'bac+3': 3, 'bac+4': 4, 'bac+5': 5 };
const ECTS_OF: Record<string, number> = { 'bac+2': 120, 'bac+3': 180, 'bac+4': 240, 'bac+5': 300 };

export type CondEval = 'remplie' | 'sous-reserve' | 'a-verifier' | 'non-remplie';
export interface ConditionResult { condition: Condition; result: CondEval; explication: string }

export function evaluateCondition(c: Condition, profil: Profil): ConditionResult {
  if (c.type !== 'diplome' || !c.exige || (!c.exige.niveau && !c.exige.ects)) {
    return { condition: c, result: 'a-verifier', explication: c.statut === 'a-verifier' ? 'Condition à vérifier sur la source officielle.' : 'À vérifier dans votre dossier : l’application ne peut pas le confirmer.' };
  }
  const needLevel = Math.max(c.exige.niveau ? LEVEL[c.exige.niveau] : 0, c.exige.ects ? Math.ceil(c.exige.ects / 60) : 0);
  const label = [c.exige.niveau, c.exige.ects ? `${c.exige.ects} ECTS` : null].filter(Boolean).join(' et ');
  if (!profil.niveauValide && !profil.niveauEnCours) {
    return { condition: c, result: 'a-verifier', explication: `Exige ${label}. Renseignez votre niveau dans « Mon profil » pour comparer.` };
  }
  const valide = profil.niveauValide ? LEVEL[profil.niveauValide] : 0;
  const enCours = profil.niveauEnCours ? LEVEL[profil.niveauEnCours] : 0;
  if (valide >= needLevel) return { condition: c, result: 'remplie', explication: `Exige ${label} : niveau validé indiqué dans votre profil (${profil.niveauValide}${profil.niveauValide ? `, ${ECTS_OF[profil.niveauValide]} ECTS` : ''}). À justifier par vos relevés.` };
  if (enCours >= needLevel) return { condition: c, result: 'sous-reserve', explication: `Exige ${label} : votre année en cours doit être validée. Candidature possible seulement sous réserve de cette validation.` };
  return { condition: c, result: 'non-remplie', explication: `Exige ${label} : niveau non atteint d’après votre profil.` };
}

export type Verdict = 'incompatible' | 'sous-reserve' | 'a-verifier' | 'compatible-sur-pieces';
export const VERDICT_LABELS: Record<Verdict, string> = {
  incompatible: 'Incompatible en l’état',
  'sous-reserve': 'Possible sous réserve',
  'a-verifier': 'À vérifier',
  'compatible-sur-pieces': 'Compatible sur pièces',
};

export interface Eligibility { verdict: Verdict; results: ConditionResult[]; motifs: string[]; manque: string[] }

export function eligibility(f: Formation, profil: Profil): Eligibility {
  const results = f.acces.conditions.map((c) => evaluateCondition(c, profil));
  const motifs: string[] = [];
  const manque: string[] = [];
  if (f.acces.externe === 'ferme') motifs.push('Accès fermé aux candidats extérieurs à l’établissement.');
  for (const r of results) {
    if (r.result === 'non-remplie') motifs.push(`${r.condition.libelle} — ${r.explication}`);
    if (r.result === 'sous-reserve') manque.push(`${r.condition.libelle} — à valider avant l’inscription.`);
    if (r.result === 'a-verifier') manque.push(`${r.condition.libelle} — à vérifier.`);
  }
  if (f.acces.externe === 'inconnu') manque.push('Ouverture aux candidats extérieurs à vérifier.');
  if (f.acces.disciplinesAdmises === null && !f.acces.conditions.some((c) => c.type === 'discipline')) manque.push('Disciplines admises à vérifier.');
  const verdict: Verdict = motifs.length ? 'incompatible' : results.some((r) => r.result === 'sous-reserve') ? 'sous-reserve' : manque.length ? 'a-verifier' : 'compatible-sur-pieces';
  return { verdict, results, motifs, manque };
}

/** Prochaine étape conseillée, sans jamais confondre suivi personnel et inscription officielle. */
export function nextStep(f: Formation, perso: Perso, today: string): string {
  const st = campaignState(f, today);
  const suivi = perso.suivi[f.id]?.statut ?? 'a-etudier';
  if (['admis', 'refuse', 'abandonne'].includes(suivi)) return 'Candidature terminée dans votre suivi.';
  if (st === 'close') return 'Candidatures closes pour cette campagne d’après les dates enregistrées.';
  if (st === 'inconnu') return 'Vérifier les dates de candidature sur la source officielle.';
  const next = nextDeadline(f, today);
  if (suivi === 'depose' || suivi === 'entretien') return next ? `Suivre la prochaine échéance : ${ECHEANCE_LABELS[next.type].toLowerCase()} le ${frDay(next.date!)}.` : 'Suivre la réponse de l’établissement.';
  if (st === 'a-venir') return next ? `Préparer le dossier avant l’ouverture du ${frDay(next.date!)}.` : 'Préparer le dossier.';
  const close = f.echeances.find((e) => e.type === 'cloture' && e.date);
  return close ? `Déposer la candidature sur le portail officiel avant le ${frDay(close.date!)}${close.heure ? ` à ${close.heure}` : ''}.` : 'Déposer la candidature sur le portail officiel.';
}

export function frDay(d: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  const [y, m, dd] = d.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, dd)));
}

// ---------------------------------------------------------------------------
// Recherche et filtres
// ---------------------------------------------------------------------------

export interface Filters {
  q: string;
  region: string;
  ville: string;
  ecole: string;
  discipline: string;
  annee: '' | 'M1' | 'M2' | 'autre';
  externe: '' | 'ouvert';
  alternance: '' | 'oui';
  test: '' | 'sans-test-exige' | 'test-exige';
  coutConnu: '' | 'oui';
  suivi: '' | SuiviStatut | 'non-suivi';
  campagne: '' | CampaignState;
  favoris: boolean;
}
export const EMPTY_FILTERS: Filters = { q: '', region: '', ville: '', ecole: '', discipline: '', annee: '', externe: '', alternance: '', test: '', coutConnu: '', suivi: '', campagne: '', favoris: false };

function entryYear(f: Formation): 'M1' | 'M2' | null {
  return f.anneeEntree === 'M1' || f.anneeEntree === 'M2' ? f.anneeEntree : null;
}

export function searchText(f: Formation): string {
  return norm([f.parcours.intitule, f.parcours.mention, f.etablissement.nom, f.campus.ville, f.campus.region, f.diplome.libelle, ...f.domaines, ...(f.acces.disciplinesAdmises ?? [])].join(' '));
}

export function matches(f: Formation, flt: Filters, perso: Perso, today: string): boolean {
  if (flt.q) {
    const hay = searchText(f);
    if (!norm(flt.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (flt.region && norm(f.campus.region) !== norm(flt.region)) return false;
  if (flt.ville && norm(f.campus.ville) !== norm(flt.ville)) return false;
  if (flt.ecole && norm(f.etablissement.nom) !== norm(flt.ecole)) return false;
  if (flt.discipline && !f.domaines.some((d) => norm(d) === norm(flt.discipline)) && !(f.acces.disciplinesAdmises ?? []).some((d) => norm(d) === norm(flt.discipline))) return false;
  if (flt.annee) {
    const y = entryYear(f);
    if (flt.annee === 'autre' ? y !== null : y !== flt.annee) return false;
  }
  if (flt.externe && f.acces.externe !== 'ouvert') return false;
  if (flt.alternance) {
    const y = entryYear(f);
    if (!y || f.alternance[y] !== 'oui') return false;
  }
  if (flt.test === 'test-exige' && !f.tests.some((t) => t.statut === 'exige')) return false;
  if (flt.test === 'sans-test-exige' && f.tests.some((t) => t.statut === 'exige')) return false;
  if (flt.coutConnu && f.frais.candidature.montant === null && f.frais.scolarite.montant === null) return false;
  if (flt.suivi) {
    const s = perso.suivi[f.id]?.statut;
    if (flt.suivi === 'non-suivi' ? !!s : s !== flt.suivi) return false;
  }
  if (flt.campagne && campaignState(f, today) !== flt.campagne) return false;
  if (flt.favoris && !perso.favoris[f.id]) return false;
  return true;
}

export type SortKey = 'echeance' | 'nom';
export function sortFormations(list: Formation[], key: SortKey, today: string): Formation[] {
  const name = (f: Formation) => `${f.parcours.intitule} ${f.etablissement.nom}`;
  if (key === 'nom') return [...list].sort((a, b) => name(a).localeCompare(name(b), 'fr'));
  return [...list].sort((a, b) => {
    const da = nextDeadline(a, today)?.date ?? '9999-99-99';
    const db = nextDeadline(b, today)?.date ?? '9999-99-99';
    return da.localeCompare(db) || name(a).localeCompare(name(b), 'fr');
  });
}

export function filterOptions(list: Formation[]) {
  const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'fr'));
  return {
    regions: uniq(list.map((f) => f.campus.region)),
    villes: uniq(list.map((f) => f.campus.ville)),
    ecoles: uniq(list.map((f) => f.etablissement.nom)),
    disciplines: uniq(list.flatMap((f) => [...f.domaines, ...(f.acces.disciplinesAdmises ?? [])])),
  };
}

// ---------------------------------------------------------------------------
// Import du catalogue : validation, aperçu, application (sans toucher aux données personnelles)
// ---------------------------------------------------------------------------

export interface ImportPreview {
  ok: boolean;
  errors: string[];
  warnings: string[];
  creations: Formation[];
  changements: { avant: Formation; apres: Formation; champs: string[] }[];
  identiques: Formation[];
  doublons: { id: string; autreId: string; raison: string }[];
  conflits: { id: string; raison: string }[];
  incoming: Formation[];
}

function naturalKey(f: Formation): string {
  return [f.etablissement.id, f.parcours.id, norm(f.campus.ville), f.anneeEntree, f.voie ?? '', f.campagne].join('|');
}

function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

export function previewImport(text: string, current: Formation[]): ImportPreview {
  const empty: ImportPreview = { ok: false, errors: [], warnings: [], creations: [], changements: [], identiques: [], doublons: [], conflits: [], incoming: [] };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ...empty, errors: ['Le fichier n’est pas un JSON valide.'] };
  }
  const r = CatalogueSchema.safeParse(raw);
  if (!r.success) {
    return { ...empty, errors: r.error.issues.slice(0, 20).map((i) => `${i.path.join(' › ') || 'fichier'} : ${i.message}`) };
  }
  const incoming = r.data.formations;
  const errors: string[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  for (const f of incoming) {
    if (seen.has(f.id)) errors.push(`Identifiant en double dans le fichier : ${f.id}`);
    seen.add(f.id);
    const srcIds = new Set(f.sources.map((s) => s.id));
    for (const c of f.acces.conditions) if (c.sourceId && !srcIds.has(c.sourceId)) errors.push(`${f.id} : la condition « ${c.id} » cite une source absente (${c.sourceId}).`);
    for (const e of f.echeances) {
      if (e.sourceId && !srcIds.has(e.sourceId)) errors.push(`${f.id} : l’échéance « ${e.id} » cite une source absente (${e.sourceId}).`);
      if (e.date && e.dateFin && e.dateFin < e.date) errors.push(`${f.id} : l’échéance « ${e.id} » se termine avant de commencer.`);
      if (!e.date && e.heure) errors.push(`${f.id} : l’échéance « ${e.id} » a une heure sans date.`);
      if (e.date && e.statut === 'confirmee' && !e.sourceId) warnings.push(`${f.id} : l’échéance « ${e.id} » est confirmée sans source rattachée.`);
    }
    const open = f.echeances.find((e) => e.type === 'ouverture' && e.date);
    const close = f.echeances.find((e) => e.type === 'cloture' && e.date);
    if (open && close && close.date! < open.date!) errors.push(`${f.id} : la clôture précède l’ouverture.`);
    for (const e of f.echeances) if (e.date && e.date.slice(0, 4) < String(Number(f.campagne) - 1)) warnings.push(`${f.id} : la date ${e.date} semble appartenir à une campagne antérieure à ${f.campagne}.`);
  }
  if (errors.length) return { ...empty, errors };

  const byId = new Map(current.map((f) => [f.id, f]));
  const byKey = new Map(current.map((f) => [naturalKey(f), f]));
  const out: ImportPreview = { ...empty, ok: true, warnings, incoming };
  for (const f of incoming) {
    const before = byId.get(f.id);
    if (!before) {
      const twin = byKey.get(naturalKey(f));
      if (twin) out.doublons.push({ id: f.id, autreId: twin.id, raison: 'Même établissement, parcours, campus, année d’entrée, voie et campagne qu’une fiche existante.' });
      out.creations.push(f);
      continue;
    }
    if (stable(before) === stable(f)) {
      out.identiques.push(f);
      continue;
    }
    const champs = Object.keys(f).filter((k) => stable((before as Record<string, unknown>)[k]) !== stable((f as Record<string, unknown>)[k]));
    out.changements.push({ avant: before, apres: f, champs });
    if (before.verifieLe && f.verifieLe && f.verifieLe < before.verifieLe) out.conflits.push({ id: f.id, raison: `Le fichier importé a été vérifié le ${f.verifieLe}, avant la fiche actuelle (${before.verifieLe}).` });
    for (const e of before.echeances) {
      const n = f.echeances.find((x) => x.id === e.id);
      if (e.date && n && !n.date) out.conflits.push({ id: f.id, raison: `L’échéance « ${e.id} » perd sa date (${e.date}).` });
    }
  }
  if (out.doublons.length) out.warnings.push(`${out.doublons.length} doublon(s) possible(s) : vérifiez avant de confirmer.`);
  return out;
}

/** Applique un aperçu valide : remplace ou ajoute les fiches importées. Favoris, notes et suivi ne sont jamais touchés. */
export function applyImport(perso: Perso, preview: ImportPreview, now: number, opts: { skipDoublons?: boolean } = {}): Perso {
  if (!preview.ok) return perso;
  const skip = new Set(opts.skipDoublons ? preview.doublons.map((d) => d.id) : []);
  const map = new Map(perso.catalogueImporte.map((f) => [f.id, f]));
  for (const f of preview.incoming) if (!skip.has(f.id)) map.set(f.id, f);
  return { ...perso, catalogueImporte: [...map.values()], dernierImport: now };
}

// ---------------------------------------------------------------------------
// Sauvegarde personnelle
// ---------------------------------------------------------------------------

export function exportPerso(perso: Perso, now: number): string {
  return JSON.stringify({ ...perso, exporteLe: new Date(now).toISOString() }, null, 2);
}

export interface RestorePreview { ok: boolean; errors: string[]; perso: Perso | null; resume: string[]; ancien: boolean }

export function previewRestore(text: string, current: Perso): RestorePreview {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['Le fichier n’est pas un JSON valide.'], perso: null, resume: [], ancien: false };
  }
  const obj = raw as { exporteLe?: string };
  const r = PersoSchema.safeParse(raw);
  if (!r.success) return { ok: false, errors: r.error.issues.slice(0, 10).map((i) => `${i.path.join(' › ') || 'fichier'} : ${i.message}`), perso: null, resume: [], ancien: false };
  const p = r.data;
  const lastLocal = Math.max(0, ...Object.values(current.suivi).map((s) => s.majLe), ...Object.values(current.favoris).map((f) => f.ajouteLe));
  const exported = obj.exporteLe ? Date.parse(obj.exporteLe) : NaN;
  const resume = [
    `${Object.keys(p.favoris).length} favori(s) (actuellement ${Object.keys(current.favoris).length})`,
    `${Object.keys(p.suivi).length} suivi(s) de candidature (actuellement ${Object.keys(current.suivi).length})`,
    `${p.catalogueImporte.length} fiche(s) importée(s) (actuellement ${current.catalogueImporte.length})`,
  ];
  return { ok: true, errors: [], perso: p, resume, ancien: Number.isFinite(exported) && exported < lastLocal };
}

// ---------------------------------------------------------------------------
// Comparaison : mêmes critères, même ordre
// ---------------------------------------------------------------------------

export const DIPLOME_LABELS: Record<Formation['diplome']['type'], string> = {
  'master-national': 'Diplôme national de master',
  'grade-master': 'Diplôme conférant le grade de master',
  'autre-titre': 'Autre titre (pas un master)',
  'a-verifier': 'Nature du diplôme à vérifier',
};
export const ENTREE_LABELS: Record<Formation['anneeEntree'], string> = { M1: 'Entrée en M1', M2: 'Entrée en M2', AST1: 'Admission sur titre 1re année', AST2: 'Admission sur titre 2e année', 'IEP-4A': 'Entrée en 4e année d’IEP', 'IEP-cycle-master': 'Entrée en cycle master d’IEP', autre: 'Autre entrée' };
export const TRI_LABELS: Record<Tri, string> = { oui: 'Oui (confirmé)', non: 'Non', inconnu: 'Non vérifié' };

export function triLabel(v: Tri | undefined): string {
  return TRI_LABELS[v ?? 'inconnu'];
}

export function money(m: number | null): string {
  return m === null ? 'Non vérifié' : m === 0 ? 'Gratuit' : `${m.toLocaleString('fr-FR')} €`;
}

export function compareRows(list: Formation[], perso: Perso, today: string): { critere: string; valeurs: string[]; bloquant?: boolean[] }[] {
  const el = list.map((f) => eligibility(f, perso.profil));
  return [
    { critere: 'Puis-je candidater ?', valeurs: el.map((e) => VERDICT_LABELS[e.verdict]), bloquant: el.map((e) => e.verdict === 'incompatible') },
    { critere: 'Motif bloquant', valeurs: el.map((e) => (e.motifs.length ? e.motifs.join(' ; ') : 'Aucun connu')), bloquant: el.map((e) => e.motifs.length > 0) },
    { critere: 'Établissement', valeurs: list.map((f) => f.etablissement.nom) },
    { critere: 'Campus', valeurs: list.map((f) => [f.campus.ville, f.campus.region].filter(Boolean).join(', ') || 'Non vérifié') },
    { critere: 'Année d’entrée', valeurs: list.map((f) => ENTREE_LABELS[f.anneeEntree]) },
    { critere: 'Diplôme', valeurs: list.map((f) => DIPLOME_LABELS[f.diplome.type]) },
    { critere: 'Accès extérieur', valeurs: list.map((f) => ({ ouvert: 'Ouvert', ferme: 'Fermé', inconnu: 'Non vérifié' })[f.acces.externe]) },
    { critere: 'Alternance (année d’entrée)', valeurs: list.map((f) => (entryYear(f) ? triLabel(f.alternance[entryYear(f)!]) : 'Non vérifié')) },
    { critere: 'Tests exigés', valeurs: list.map((f) => f.tests.filter((t) => t.statut === 'exige').map((t) => t.nom).join(', ') || (f.tests.length ? 'Aucun test exigé connu' : 'Non vérifié')) },
    { critere: 'Frais de candidature', valeurs: list.map((f) => money(f.frais.candidature.montant)) },
    { critere: 'Frais de scolarité', valeurs: list.map((f) => money(f.frais.scolarite.montant)) },
    { critere: 'Candidatures', valeurs: list.map((f) => CAMPAIGN_LABELS[campaignState(f, today)]) },
    { critere: 'Prochaine échéance', valeurs: list.map((f) => { const n = nextDeadline(f, today); return n ? `${ECHEANCE_LABELS[n.type]} : ${frDay(n.date!)}` : 'Aucune date connue'; }) },
    { critere: 'Mon suivi', valeurs: list.map((f) => SUIVI_LABELS[perso.suivi[f.id]?.statut ?? 'a-etudier']) },
    { critere: 'Vérifié le', valeurs: list.map((f) => (f.verifieLe ? frDay(f.verifieLe) : 'Non vérifié')) },
  ];
}

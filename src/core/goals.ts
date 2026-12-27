/**
 * Objectifs de préparation (volumes horaires + échéances), partiels universitaires,
 * disponibilités et migration des données sans perte.
 */
import type { Goal, Progress, Session, TimeEntry, UniExam, Activity, Page } from './schema';
import { DEFAULT_WEEKLY_PLAN, OLD_DEFAULT_WEEKLY_PLAN } from './defaults';

export const PARTIELS_START = '2026-12-05';
export const PARTIELS_END = '2026-12-17';
export const CONCOURS_RESTART = '2026-12-18';
export const BDF_DATE = '2027-03-20';

/** Heure « HH:MM », « 14h », « 14h30 » → minutes depuis minuit (null si absente ou illisible). */
export function parseHHMM(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = s.trim().match(/^(\d{1,2})\s*[:hH]\s*(\d{2})?$/);
  if (!m) return null;
  const h = Number(m[1]), mm = Number(m[2] || 0);
  return h < 24 && mm < 60 ? h * 60 + mm : null;
}

/**
 * Volume de révision recommandé pour une épreuve (minutes) :
 * écrit : 1 h de base + 1 h 15 par heure d'épreuve (2 h par défaut si la durée est inconnue) ; oral : 1 h 30.
 * C'est une recommandation de départ, modifiable matière par matière.
 */
export function recommendedMinutes(u: Pick<UniExam, 'kind' | 'start' | 'end'>): number {
  if (u.kind === 'oral') return 90;
  const s = parseHHMM(u.start), e = parseHHMM(u.end);
  const durH = s !== null && e !== null && e > s ? (e - s) / 60 : 2;
  return Math.round((60 + 75 * durH) / 15) * 15;
}

const OLD_PARTIEL_HOURS: Record<string, number> = { 'partiel-fp': 3, 'partiel-oral1': 2, 'partiel-ppse': 4.5, 'partiel-gp': 4.5, 'partiel-sfp': 3, 'partiel-eco': 5, 'partiel-gpac': 3.5, 'partiel-ns': 4, 'partiel-cn': 2, 'partiel-cmcag': 3, 'partiel-oral2': 2 };

const P = (id: string, name: string, hours: number, deadline: string, priority = 1): Goal => ({
  id, name, track: 'partiels', hours, startDate: PARTIELS_START, deadline, priority, active: true, inCapacity: true, color: '#DB2777',
});

const REC = (goalId: string) => recommendedMinutes(defaultUniExams().find((u) => u.goalId === goalId)!) / 60;

export function defaultGoals(): Goal[] {
  return [
    P('partiel-fp', 'Partiel — Finances publiques', REC('partiel-fp'), '2026-12-09'),
    P('partiel-oral1', 'Partiel — Exposé-discussion oral (9 déc.)', REC('partiel-oral1'), '2026-12-09'),
    P('partiel-ppse', 'Partiel — Problèmes politiques, sociaux et environnementaux', REC('partiel-ppse'), '2026-12-10'),
    P('partiel-gp', 'Partiel — Gestion publique', REC('partiel-gp'), '2026-12-11'),
    P('partiel-sfp', 'Partiel — Statut de la fonction publique', REC('partiel-sfp'), '2026-12-11'),
    P('partiel-eco', 'Partiel — Économie', REC('partiel-eco'), '2026-12-14'),
    P('partiel-gpac', 'Partiel — Grands problèmes administratifs contemporains', REC('partiel-gpac'), '2026-12-15'),
    P('partiel-ns', 'Partiel — Note de synthèse', REC('partiel-ns'), '2026-12-16'),
    P('partiel-cn', 'Partiel — Culture numérique', REC('partiel-cn'), '2026-12-16'),
    P('partiel-cmcag', 'Partiel — Conférences de méthodes en culture administrative générale', REC('partiel-cmcag'), '2026-12-17'),
    P('partiel-oral2', 'Partiel — Exposé-discussion oral (17 déc.)', REC('partiel-oral2'), '2026-12-17'),
    { id: 'bdf-aptitude', name: 'Banque de France — Tests d’aptitude', track: 'bdf', hours: 18, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-dossier', name: 'Banque de France — Étude de dossier', track: 'bdf', hours: 48, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-anglais', name: 'Banque de France — Anglais', track: 'bdf', hours: 24, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-eco', name: 'Banque de France — Économie et culture financière', track: 'bdf', hours: 8, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'bdf-consolidation', name: 'Banque de France — Examens blancs et consolidation', track: 'bdf', hours: 7, startDate: '2027-03-01', deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#1F5FA8' },
    { id: 'inet', name: 'INET — Préparation parallèle', track: 'inet', hours: 25, startDate: CONCOURS_RESTART, deadline: BDF_DATE, priority: 1, active: true, inCapacity: true, color: '#9673CE' },
    { id: 'inet-printemps', name: 'INET — Montée en puissance avant les écrits', track: 'inet', hours: 100, startDate: '2027-03-21', deadline: '2027-06-21', priority: 1, active: true, inCapacity: true, color: '#9673CE', notes: 'Volume estimé, à ajuster quand le calendrier officiel sera publié.' },
    { id: 'darija', name: 'Darija marocain (personnel)', track: 'perso', hours: 20, startDate: PARTIELS_START, deadline: '2027-06-30', priority: 4, active: true, inCapacity: false, color: '#C0392B', notes: 'Hors capacité : ne réduit pas le temps des concours.' },
  ];
}

/** Objectifs de suivi du temps passé sur les voies hors INET et Banque de France (journées guidées). */
export function guidedGoals(): Goal[] {
  return [
    { id: 'iep', name: 'Sciences Po Lyon, Lille et Aix — dossiers, écrits et oraux', track: 'autre', hours: 18, startDate: '2026-12-28', deadline: '2027-03-28', priority: 1, active: false, inCapacity: true, color: '#0E7C66', notes: 'Temps suivi par la journée guidée ; non réparti par le planning horaire.' },
    { id: 'autres-voies', name: 'Autres voies — écoles et IAE', track: 'autre', hours: 30, startDate: '2026-12-28', deadline: '2027-06-30', priority: 3, active: false, inCapacity: true, color: '#64748b', notes: 'Temps suivi par la journée guidée ; non réparti par le planning horaire.' },
  ];
}

/** Chapitres du cours de finances publiques fourni (cahier complet de révision M1). */
export const FP_M1_CHAPTERS = [
  'Thème 1 — Le consentement à l’impôt',
  'Thème 2 — La procédure budgétaire',
  'Thème 3 — Le pilotage des finances publiques',
  'Thème 4 — La contrainte budgétaire européenne',
  'Thème 5 — L’impact du budget sur les politiques publiques',
  'Thème 6 — L’évaluation des politiques publiques',
];

/** Chapitres des cours fournis (pack partiels de décembre 2026). */
export const COURSE_CHAPTERS: Record<string, string[]> = {
  'ue-ppse': [
    'Thème 1 — Frontières : contrôler sans isoler',
    'Thème 2 — Limites des organisations administratives',
    'Thème 3 — L’État, l’argent et les grandes fortunes',
    'Thème 4 — L’argent et le pouvoir',
    'Thème 5 — Géopolitique mondiale en 2026',
    'Thème 6 — Progrès technique et place de l’homme au travail',
    'Thème 7 — Les inégalités',
    'Méthode de la dissertation',
  ],
  'ue-gp': [
    'Thème 1 — Le millefeuille territorial',
    'Thème 2 — Les cycles budgétaires',
    'Thème 3 — Les ratios financiers',
    'Thème 4 — Le PPI : plan pluriannuel d’investissement',
    'Méthode de la QRC',
  ],
  'ue-sfp': [
    'Thème 1 — Retraites, pénibilité et usure professionnelle',
    'Thème 2 — La fonction publique de carrière après la loi du 6 août 2019',
    'Thème 3 — Les enjeux de la rémunération des agents publics',
    'Thème 4 — L’encadrement juridique nuit-il à l’attractivité ?',
  ],
  'ue-eco': [
    'Fiche 1 — Rareté, choix et méthodes économiques',
    'Fiche 2 — Les ménages et leurs arbitrages',
    'Fiche 3 — Les entreprises, la production et le circuit',
    'Fiche 4 — Le marché et la formation des prix',
    'Fiche 5 — Main invisible, concurrence et défaillances',
    'Fiche 6 — Les fonctions économiques de l’État',
    'Fiche 7 — La monnaie : fonctions, formes et confiance',
    'Fiche 8 — Création monétaire et financement',
    'Fiche 9 — Commerce international : mesurer et expliquer',
    'Fiche 10 — Mondialisation, nouvelles théories et protection',
    'Fiche 11 — Politiques budgétaire et fiscale (complément)',
    'Fiche 12 — Politique monétaire et change (complément)',
    'Fiche 13 — Croissance et fluctuations (complément)',
    'Fiche 14 — Chômage et inflation (complément)',
  ],
  'ue-cmcag': [
    'Thème 1 — Les sanctions disciplinaires des agents publics',
    'Thème 2 — Les administrations déconcentrées',
    'Thème 3 — Agriculture et politique agricole',
    'Thème 4 — Habitat, logement et rénovation urbaine',
    'Thème 5 — Agences publiques et opérateurs',
    'Thème 6 — La politique de sécurité intérieure',
  ],
  'ue-gpac': [
    'Axe 1 — Transformation de l’État et qualité du service',
    'Axe 2 — Transition écologique et action publique',
    'Axe 3 — Santé et protection sociale',
    'Axe 4 — Numérisation et confiance',
    'Axe 5 — Crises et résilience de l’État',
    'Axe 6 — Évaluation et responsabilité',
  ],
  'ue-ns': [
    'Étape 1 — Lire la commande et dépouiller le dossier',
    'Étape 2 — Construire le plan',
    'Étape 3 — Rédiger et gérer les 3 heures',
    'Erreurs coûteuses et auto-correction',
  ],
  'ue-cn': [
    'Fiche 1 — Le socle des compétences numériques',
    'Fiche 2 — Chercher, vérifier et organiser l’information',
    'Fiche 3 — Partager, collaborer et produire un document',
    'Fiche 4 — Dématérialisation et qualité du service public',
    'Fiche 5 — Données ouvertes, big data et réutilisation',
    'Fiche 6 — Cloud, souveraineté et dépendances',
    'Fiche 7 — Les acteurs et les règles de l’administration numérique',
    'Fiche 8 — RGPD : données, bases légales et principes',
    'Fiche 9 — Droits, sécurité et gestion des risques',
    'Fiche 10 — IA, algorithmes et IA générative',
    'Fiche 11 — IA et droits : les garanties à connaître',
    'Fiche 12 — Utiliser l’IA pour réviser et répondre au partiel',
  ],
};

const U = (id: string, subject: string, date: string, start: string | null, end: string | null, goalId: string, kind: 'ecrit' | 'oral' = 'ecrit'): UniExam => ({ id, subject, date, start, end, kind, goalId, checklist: {}, chapters: [] });

export function defaultUniExams(): UniExam[] {
  return withCourseChapters([
    { ...U('ue-fp', 'Finances publiques', '2026-12-09', '15:00', '16:00', 'partiel-fp'), chapters: [...FP_M1_CHAPTERS] },
    U('ue-oral1', 'Exposé-discussion oral', '2026-12-09', null, null, 'partiel-oral1', 'oral'),
    U('ue-ppse', 'Problèmes politiques, sociaux et environnementaux', '2026-12-10', '14:00', '17:00', 'partiel-ppse'),
    U('ue-gp', 'Gestion publique', '2026-12-11', '09:00', '12:00', 'partiel-gp'),
    U('ue-sfp', 'Statut de la fonction publique', '2026-12-11', '14:00', '16:00', 'partiel-sfp'),
    U('ue-eco', 'Économie', '2026-12-14', '09:00', '12:00', 'partiel-eco'),
    U('ue-gpac', 'Grands problèmes administratifs contemporains', '2026-12-15', '14:00', '16:00', 'partiel-gpac'),
    U('ue-ns', 'Note de synthèse', '2026-12-16', '09:00', '12:00', 'partiel-ns'),
    U('ue-cn', 'Culture numérique', '2026-12-16', '14:00', '15:00', 'partiel-cn'),
    U('ue-cmcag', 'Conférences de méthodes en culture administrative générale', '2026-12-17', '14:00', '16:00', 'partiel-cmcag'),
    U('ue-oral2', 'Exposé-discussion oral', '2026-12-17', null, null, 'partiel-oral2', 'oral'),
  ]);
}

function withCourseChapters(list: UniExam[]): UniExam[] {
  return list.map((u) => (COURSE_CHAPTERS[u.id] && !u.chapters.length ? { ...u, chapters: [...COURSE_CHAPTERS[u.id]] } : u));
}

export const REVISION_STEPS: [string, string][] = [
  ['cours', 'Révision du cours'],
  ['comprehension', 'Compréhension des notions'],
  ['memorisation', 'Mémorisation (fiches, flashcards)'],
  ['qcm', 'QCM'],
  ['reflexion', 'Questions de réflexion'],
  ['exercices', 'Exercices'],
  ['chrono', 'Entraînement chronométré'],
  ['finale', 'Révision finale'],
];

/* ---------------- Migration ---------------- */

export const DATA_VERSION = 9;

/** Migre une progression ancienne : ajoute les nouveautés sans rien supprimer. */
export function migrateProgress(p: Progress): { progress: Progress; changed: boolean; notes: string[] } {
  const notes: string[] = [];
  if ((p.dataVersion ?? 1) >= DATA_VERSION) return { progress: p, changed: false, notes };
  const next: Progress = { ...p, settings: { ...p.settings } };
  if (!next.goals?.length) {
    next.goals = defaultGoals();
    notes.push('Objectifs créés : partiels, Banque de France (105 h), INET, darija.');
  }
  if (!next.uniExams?.length) {
    next.uniExams = defaultUniExams();
    notes.push('Calendrier des partiels de décembre 2026 intégré.');
  }
  next.availability = next.availability ?? { weekly: [120, 120, 120, 120, 120, 0, 0], exceptions: [] };
  const wasDefault = JSON.stringify(p.settings.weeklyPlan) === JSON.stringify(OLD_DEFAULT_WEEKLY_PLAN);
  if (wasDefault) {
    next.settings.weeklyPlan = DEFAULT_WEEKLY_PLAN.map((d) => d.map((i) => ({ ...i })));
    next.settings.includeSaturday = false;
    notes.push('Objectif quotidien porté de 1 h 30 à 2 h, 5 jours par semaine.');
  }
  // v3 : volume de révision calculé matière par matière (au lieu d'une répartition générale)
  let recalculated = 0;
  next.goals = next.goals.map((g) => {
    const u = next.uniExams.find((x) => x.goalId === g.id);
    if (!u || g.track !== 'partiels' || OLD_PARTIEL_HOURS[g.id] !== g.hours) return g;
    recalculated++;
    return { ...g, hours: recommendedMinutes(u) / 60 };
  });
  if (recalculated) notes.push('Partiels : volume de révision recalculé matière par matière selon la durée et le type de chaque épreuve.');
  // v4 : chapitres du cours de finances publiques (uniquement si aucun chapitre n'a été saisi)
  let fpFilled = false;
  next.uniExams = next.uniExams.map((u) => {
    if (u.id !== 'ue-fp' || (u.chapters?.length ?? 0) > 0) return u;
    fpFilled = true;
    return { ...u, chapters: [...FP_M1_CHAPTERS] };
  });
  if (fpFilled) notes.push('Finances publiques : les 6 thèmes de votre cours ont été ajoutés comme chapitres du partiel.');
  // v5 : nouveau thème clair (fond blanc) par défaut ; le thème sombre choisi explicitement est conservé
  if ((p.dataVersion ?? 1) < 5 && next.settings.theme === 'systeme') {
    next.settings.theme = 'clair';
    notes.push('Nouvel affichage clair : fond blanc et texte bleu marine (modifiable dans Réglages).');
  }
  // v6/v7 : chapitres des cours du pack de partiels et du master (uniquement pour les matières sans chapitre saisi)
  const filled: string[] = [];
  next.uniExams = next.uniExams.map((u) => {
    if (!COURSE_CHAPTERS[u.id] || (u.chapters?.length ?? 0) > 0) return u;
    filled.push(u.subject);
    return { ...u, chapters: [...COURSE_CHAPTERS[u.id]] };
  });
  if (filled.length) notes.push(`Chapitres de vos cours ajoutés : ${filled.join(', ')}.`);
  // v8 : programme guidé S02–S05 — deux objectifs de suivi du temps (non planifiés par la répartition horaire)
  const extra = guidedGoals().filter((g) => !next.goals.some((x) => x.id === g.id));
  if (extra.length) {
    next.goals = [...next.goals, ...extra];
    notes.push('Semaines 2 à 5 intégrées : 28 journées guidées de 4 h (rubrique « Ma journée »). Vos cours, votre semaine 1, vos partiels et votre progression sont conservés.');
  }
  // v9 : calendrier des écrits 2027 — voies IRA, DGFiP, INSP, magistratures et INSEE retirées du planning (données conservées)
  if ((p.dataVersion ?? 1) < 9) {
    next.goals = next.goals.map((g) => (g.id === 'autres-voies' && /IRA|DGFiP|INSP/.test(g.name) ? { ...g, name: 'Autres voies — écoles et IAE' } : g));
    notes.push('Calendrier des écrits 2027 intégré (rubrique « Ma journée ») : 21 chapitres enrichis, 2 examens blancs. Les voies IRA, DGFiP, INSP, magistratures et INSEE sont retirées du planning ; tes cours, résultats, partiels et cartes sont conservés.');
  }
  next.dataVersion = DATA_VERSION;
  return { progress: next, changed: true, notes };
}

/* ---------------- Imputation du temps aux objectifs ---------------- */

/** Correspondance par défaut séance → objectif (le temps peut aussi être imputé manuellement). */
export function goalOfSession(s: Session | undefined): string | null {
  if (!s) return null;
  if (s.goal) return s.goal;
  if (s.subject === 'darija') return 'darija';
  if (['culture-financiere'].includes(s.subject)) return 'bdf-eco';
  if (['etude-dossier'].includes(s.subject)) return 'bdf-dossier';
  if (['aptitude', 'logique', 'mathematiques', 'calcul-mental'].includes(s.subject)) return 'bdf-aptitude';
  if (s.subject === 'anglais') return 'bdf-anglais';
  return 'inet';
}

export function goalOfEntry(e: TimeEntry, sessionsById: Map<string, Session>): string | null {
  if (e.goal) return e.goal;
  if (e.sessionId) return goalOfSession(sessionsById.get(e.sessionId));
  return null;
}

export function workedMinutesByGoal(entries: TimeEntry[], sessions: Session[]): Record<string, number> {
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const out: Record<string, number> = {};
  for (const e of entries) {
    const g = goalOfEntry(e, byId);
    if (!g) continue;
    out[g] = (out[g] || 0) + e.seconds / 60;
  }
  return out;
}

export function activityOfPage(page: Page | undefined): Activity {
  if (!page) return 'autre';
  switch (page.kind) {
    case 'exercises':
    case 'quiz':
    case 'open':
      return 'exercices';
    case 'exam':
      return 'examen';
    case 'synthesis':
      return 'memorisation';
    default:
      return 'cours';
  }
}

export const ACTIVITY_LABELS: Record<Activity, string> = {
  cours: 'Cours',
  exercices: 'Exercices',
  memorisation: 'Mémorisation',
  revision: 'Révision',
  examen: 'Examen blanc',
  redaction: 'Rédaction',
  autre: 'Autre',
};

export const TRACK_LABELS: Record<Goal['track'], string> = {
  partiels: 'Partiels',
  bdf: 'Banque de France',
  inet: 'INET',
  perso: 'Personnel',
  autre: 'Autre',
};

export const TRACK_COLORS: Record<Goal['track'], string> = {
  partiels: '#DB2777',
  bdf: '#1F5FA8',
  inet: '#9673CE',
  perso: '#C0392B',
  autre: '#64748b',
};

export function isPartielsPeriod(todayKey: string): boolean {
  return todayKey >= PARTIELS_START && todayKey <= PARTIELS_END;
}

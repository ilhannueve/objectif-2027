/** Groupes de matières (couleurs du cahier). Les matières du CURRICULUM pointent vers un groupe. */
export interface SubjectGroup {
  id: string;
  name: string;
  color: string;
  emoji: string;
}

export const GROUPS: SubjectGroup[] = [
  { id: 'economie', name: 'Économie', color: '#5189D5', emoji: '📈' },
  { id: 'droit', name: 'Droit public', color: '#9673CE', emoji: '⚖️' },
  { id: 'finances', name: 'Finances publiques', color: '#D77878', emoji: '🏛️' },
  { id: 'collectivites', name: 'Collectivités territoriales', color: '#4CAAA8', emoji: '🗺️' },
  { id: 'culture', name: 'Culture générale', color: '#C49B4C', emoji: '📚' },
  { id: 'logique', name: 'TAGE MAGE & logique', color: '#E6A14E', emoji: '🧮' },
  { id: 'anglais', name: 'Anglais', color: '#50A88A', emoji: '🇬🇧' },
  { id: 'methodo', name: 'Méthodologie', color: '#8395AC', emoji: '🧭' },
  { id: 'francais', name: 'Expression française', color: '#C27BA0', emoji: '✒️' },
  { id: 'societe', name: 'Social, santé, justice', color: '#7F9A55', emoji: '🤝' },
  { id: 'gestion', name: 'Gestion & finance d’entreprise', color: '#5C9BB8', emoji: '💼' },
  { id: 'revision', name: 'Révisions', color: '#8E7CC3', emoji: '🔁' },
  { id: 'geopolitique', name: 'Géopolitique', color: '#B5643C', emoji: '🌍' },
  { id: 'bdf', name: 'Banque de France', color: '#1F5FA8', emoji: '🏦' },
  { id: 'darija', name: 'Darija marocain', color: '#C0392B', emoji: '🗣️' },
  { id: 'partiels', name: 'Partiels', color: '#DB2777', emoji: '🎓' },
];

const byId = new Map(GROUPS.map((g) => [g.id, g]));

/** Correspondance matière du référentiel → groupe (complétée par le CURRICULUM au chargement). */
const subjectToGroup = new Map<string, string>();
const subjectNames = new Map<string, string>();

export function registerSubject(subjectId: string, groupId: string, name: string) {
  subjectToGroup.set(subjectId, groupId);
  subjectNames.set(subjectId, name);
}

export function groupOf(subjectOrGroup: string | null | undefined): SubjectGroup {
  if (!subjectOrGroup) return { id: 'libre', name: 'Travail libre', color: '#94a3b8', emoji: '⏱️' };
  const g = byId.get(subjectOrGroup) || byId.get(subjectToGroup.get(subjectOrGroup) || '');
  return g || { id: subjectOrGroup, name: subjectOrGroup, color: '#94a3b8', emoji: '📘' };
}

export function subjectName(subjectId: string | null | undefined): string {
  if (!subjectId) return 'Travail libre';
  return subjectNames.get(subjectId) || groupOf(subjectId).name;
}

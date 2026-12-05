/**
 * Générateurs d'exercices de tests d'aptitude (raisonnement numérique, logique, verbal, abstrait).
 * Entraînement inspiré des tests psychotechniques usuels : ce n'est PAS une reproduction des tests
 * officiels de la Banque de France, dont les consignes et exemples authentiques doivent être intégrés
 * dès leur publication.
 */

export type AptType = 'calcul' | 'pourcentages' | 'proportions' | 'suites' | 'deduction' | 'verbal' | 'formes' | 'matrices';

export const APT_LABELS: Record<AptType, string> = {
  calcul: 'Calcul mental',
  pourcentages: 'Pourcentages',
  proportions: 'Proportions',
  suites: 'Suites numériques',
  deduction: 'Déductions',
  verbal: 'Raisonnement verbal',
  formes: 'Suites de formes',
  matrices: 'Matrices',
};

export interface Visual { kind: 'arrows'; angles: number[]; options: number[] }
export interface VisualMatrix { kind: 'matrix'; cells: (number | null)[]; options: number[] }

export interface AptQuestion {
  id: string;
  type: AptType;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  visual?: Visual | VisualMatrix;
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type R = () => number;
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: R, arr: T[]) => arr[Math.floor(r() * arr.length)];
const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString('fr-FR');

/** Construit 5 options numériques plausibles dont la bonne. */
function numOptions(r: R, answer: number, spread: number[] = [-2, -1, 1, 2, 10]): { options: string[]; correct: number } {
  const set = new Set<number>([answer]);
  const deltas = spread.slice();
  while (set.size < 5) {
    const d = deltas.length ? deltas.splice(Math.floor(r() * deltas.length), 1)[0] : int(r, -20, 20) || 3;
    const v = Number.isInteger(answer) ? answer + d : Math.round((answer + d) * 100) / 100;
    if (v !== answer && v >= 0) set.add(v);
    else set.add(answer + set.size * 3);
  }
  const arr = [...set].sort(() => r() - 0.5);
  return { options: arr.map(fmt), correct: arr.indexOf(answer) };
}

function gCalcul(r: R): Omit<AptQuestion, 'id'> {
  const k = int(r, 0, 3);
  if (k === 0) {
    const a = int(r, 12, 98), b = int(r, 3, 9);
    const ans = a * b;
    return { type: 'calcul', prompt: `${a} × ${b} = ?`, ...numOptions(r, ans, [-b, b, -10, 10, 2 * b]), explanation: `${a} × ${b} = ${a * b} (décomposez : ${Math.floor(a / 10) * 10} × ${b} + ${a % 10} × ${b}).` };
  }
  if (k === 1) {
    const b = int(r, 3, 12), ans = int(r, 6, 40), a = ans * b;
    return { type: 'calcul', prompt: `${a} ÷ ${b} = ?`, ...numOptions(r, ans), explanation: `${b} × ${ans} = ${a}.` };
  }
  if (k === 2) {
    const a = int(r, 120, 890), b = int(r, 45, 380), c = int(r, 20, 150);
    const ans = a + b - c;
    return { type: 'calcul', prompt: `${a} + ${b} − ${c} = ?`, ...numOptions(r, ans, [-10, 10, -100, 100, 1]), explanation: `${a} + ${b} = ${a + b} ; ${a + b} − ${c} = ${ans}.` };
  }
  const den = pick(r, [4, 5, 8, 3]), num = int(r, 1, den - 1), base = den * int(r, 6, 30);
  const ans = (base * num) / den;
  return { type: 'calcul', prompt: `${num}/${den} de ${base} = ?`, ...numOptions(r, ans), explanation: `${base} ÷ ${den} = ${base / den}, puis × ${num} = ${ans}.` };
}

function gPourcentages(r: R): Omit<AptQuestion, 'id'> {
  const k = int(r, 0, 2);
  if (k === 0) {
    const p = pick(r, [5, 10, 12.5, 15, 20, 25, 30, 40, 75]), base = pick(r, [40, 80, 120, 160, 240, 360, 480, 640]);
    const ans = (base * p) / 100;
    return { type: 'pourcentages', prompt: `Combien font ${fmt(p)} % de ${base} ?`, ...numOptions(r, ans, [-4, 4, -10, 10, ans]), explanation: `${base} × ${fmt(p)} / 100 = ${fmt(ans)}.` };
  }
  if (k === 1) {
    const a = pick(r, [10, 20, 25, 30, 50]), b = pick(r, [10, 20, 25, 40]);
    const coef = (1 + a / 100) * (1 - b / 100);
    const ans = Math.round((coef - 1) * 1000) / 10;
    const opts = numOptions(r, ans, [a - b - ans, 1, -1, 2, -2]);
    return { type: 'pourcentages', prompt: `Un prix augmente de ${a} % puis baisse de ${b} %. Évolution globale (en %) ?`, options: opts.options.map((o) => (o.startsWith('-') ? o : '+' + o) + ' %'), correct: opts.correct, explanation: `Coefficients : ${fmt(1 + a / 100)} × ${fmt(1 - b / 100)} = ${fmt(coef)}, soit ${ans > 0 ? '+' : ''}${fmt(ans)} %. Les pourcentages ne s’additionnent pas.` };
  }
  const p = pick(r, [10, 20, 25]), initial = pick(r, [40, 60, 80, 120, 200]);
  const final = (initial * (100 + p)) / 100;
  return { type: 'pourcentages', prompt: `Après une hausse de ${p} %, un montant vaut ${fmt(final)}. Quel était le montant initial ?`, ...numOptions(r, initial, [Math.round(final * (1 - p / 100)) - initial, -p, p, 2, -2].filter((x) => x !== 0)), explanation: `On divise par le coefficient : ${fmt(final)} / ${fmt(1 + p / 100)} = ${initial} (et non ${fmt(final * (1 - p / 100))}).` };
}

function gProportions(r: R): Omit<AptQuestion, 'id'> {
  const k = int(r, 0, 1);
  if (k === 0) {
    const n = int(r, 3, 8), unit = int(r, 3, 15), m = int(r, 4, 15);
    const total = n * unit, ans = m * unit;
    return { type: 'proportions', prompt: `${n} dossiers sont traités en ${total} minutes. Combien de minutes pour ${m} dossiers au même rythme ?`, ...numOptions(r, ans, [unit, -unit, 10, -10, 2 * unit]), explanation: `1 dossier = ${total}/${n} = ${unit} min ; ${m} dossiers = ${ans} min.` };
  }
  const a = pick(r, [2, 3, 4, 6]), days = pick(r, [6, 8, 12, 24]), b = pick(r, [2, 3, 4, 6, 8].filter((x) => (a * days) % x === 0 && x !== a));
  const ans = (a * days) / b;
  return { type: 'proportions', prompt: `${a} agents réalisent une mission en ${days} jours. En combien de jours ${b} agents la réalisent-ils, au même rythme ?`, ...numOptions(r, ans, [1, -1, 2, -2, days]), explanation: `Proportionnalité inverse : ${a} × ${days} = ${a * days} jours-agent ; ${a * days} / ${b} = ${fmt(ans)} jours.` };
}

function gSuites(r: R): Omit<AptQuestion, 'id'> {
  const k = int(r, 0, 4);
  let seq: number[] = [];
  let ans = 0;
  let why = '';
  if (k === 0) {
    const a = int(r, 2, 30), d = pick(r, [3, 4, 6, 7, 9, 11, -4, -6]);
    seq = [0, 1, 2, 3, 4].map((i) => a + i * d + (d < 0 ? 40 : 0));
    ans = seq[4] + d;
    why = `Suite arithmétique de raison ${d}.`;
  } else if (k === 1) {
    const a = int(r, 1, 5), q = pick(r, [2, 3]);
    seq = [0, 1, 2, 3, 4].map((i) => a * q ** i);
    ans = seq[4] * q;
    why = `Suite géométrique de raison ${q}.`;
  } else if (k === 2) {
    const a = int(r, 1, 10), d0 = int(r, 1, 4), dd = int(r, 1, 3);
    seq = [a];
    for (let i = 0; i < 4; i++) seq.push(seq[i] + d0 + i * dd);
    ans = seq[4] + d0 + 4 * dd;
    why = `Les écarts augmentent de ${dd} à chaque fois (${d0}, ${d0 + dd}, ${d0 + 2 * dd}…).`;
  } else if (k === 3) {
    const a = int(r, 1, 9), b = int(r, 20, 40), da = int(r, 2, 5), db = int(r, 2, 4);
    seq = [a, b, a + da, b - db, a + 2 * da, b - 2 * db];
    ans = a + 3 * da;
    why = `Deux suites entrelacées : rangs impairs +${da}, rangs pairs −${db}.`;
  } else {
    const a = int(r, 1, 4), b = int(r, 2, 6);
    seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
    ans = seq[3] + seq[4];
    why = 'Chaque terme est la somme des deux précédents.';
  }
  return { type: 'suites', prompt: `Quel nombre complète la suite : ${seq.join(' ; ')} ; ?`, ...numOptions(r, ans), explanation: why };
}

const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid', 'Gaëlle', 'Hugo'];
function gDeduction(r: R): Omit<AptQuestion, 'id'> {
  const k = int(r, 0, 1);
  if (k === 0) {
    const ppl = NAMES.slice().sort(() => r() - 0.5).slice(0, 4); // ordre réel : ppl[0] > ppl[1] > ppl[2] > ppl[3]
    const crit = pick(r, [['plus âgé', 'le plus jeune', 'le plus âgé'], ['plus rapide', 'le plus lent', 'le plus rapide']]);
    const facts = [`${ppl[1]} est ${crit[0]} que ${ppl[2]}.`, `${ppl[0]} est ${crit[0]} que ${ppl[1]}.`, `${ppl[2]} est ${crit[0]} que ${ppl[3]}.`].sort(() => r() - 0.5);
    const askMin = r() < 0.5;
    const options = ppl.slice().sort(() => r() - 0.5);
    const target = askMin ? ppl[3] : ppl[0];
    return { type: 'deduction', prompt: `${facts.join(' ')} Qui est ${askMin ? crit[1] : crit[2]} ?`, options: [...options, 'On ne peut pas savoir'], correct: options.indexOf(target), explanation: `Ordre : ${ppl.join(' > ')}.` };
  }
  const tpl = pick(r, [
    { p: 'Tous les auditeurs de la promotion ont réussi le test. Léa n’a pas réussi le test.', q: 'Léa n’est pas auditrice de la promotion.', ok: 0, e: 'Contraposée valide : non-réussite ⇒ pas auditrice.' },
    { p: 'Tous les auditeurs de la promotion ont réussi le test. Marc a réussi le test.', q: 'Marc est auditeur de la promotion.', ok: 2, e: 'Affirmation du conséquent : d’autres personnes ont pu réussir le test.' },
    { p: 'Aucun dossier incomplet n’est instruit. Ce dossier est instruit.', q: 'Ce dossier est complet.', ok: 0, e: 'S’il était incomplet, il ne serait pas instruit : il est donc complet.' },
    { p: 'Certains économistes sont juristes. Tous les juristes lisent le Journal officiel.', q: 'Tous les économistes lisent le Journal officiel.', ok: 2, e: 'Seuls « certains » économistes sont juristes : on ne peut rien dire des autres.' },
    { p: 'Si la réunion a lieu, le rapport est envoyé la veille. Le rapport n’a pas été envoyé la veille.', q: 'La réunion n’a pas lieu.', ok: 0, e: 'Modus tollens : non-conséquent ⇒ non-antécédent.' },
    { p: 'Si la réunion a lieu, le rapport est envoyé la veille. La réunion n’a pas lieu.', q: 'Le rapport n’a pas été envoyé la veille.', ok: 2, e: 'Négation de l’antécédent : le rapport a pu être envoyé pour une autre raison.' },
  ]);
  return { type: 'deduction', prompt: `${tpl.p} Conclusion : « ${tpl.q} »`, options: ['Vrai (conclusion certaine)', 'Faux (conclusion contredite)', 'On ne peut pas conclure'], correct: tpl.ok, explanation: tpl.e };
}

const ANALOGIES: [string, string, string, string, string[]][] = [
  ['Médecin', 'hôpital', 'Professeur', 'école', ['élève', 'cours', 'bibliothèque', 'diplôme']],
  ['Loi', 'Parlement', 'Décret', 'Gouvernement', ['Conseil d’État', 'Sénat', 'juge', 'préfet']],
  ['Inflation', 'prix', 'Chômage', 'emploi', ['salaire', 'croissance', 'impôt', 'monnaie']],
  ['Recette', 'dépense', 'Actif', 'passif', ['bilan', 'capital', 'dette', 'trésorerie']],
  ['Commune', 'maire', 'Région', 'président du conseil régional', ['préfet de région', 'député', 'sénateur', 'gouverneur']],
  ['Prémisse', 'conclusion', 'Cause', 'effet', ['origine', 'raison', 'motif', 'explication']],
  ['Livre', 'chapitre', 'Loi', 'article', ['alinéa', 'décret', 'code', 'Parlement']],
  ['Prolixe', 'concis', 'Prodigue', 'économe', ['généreux', 'dépensier', 'riche', 'avare']],
  ['Thermomètre', 'température', 'Baromètre', 'pression atmosphérique', ['météo', 'vent', 'altitude', 'pluie']],
  ['Sécheresse', 'pluie', 'Pénurie', 'abondance', ['manque', 'rareté', 'crise', 'stock']],
];
function gVerbal(r: R): Omit<AptQuestion, 'id'> {
  const [a, b, c, d, wrong] = pick(r, ANALOGIES);
  const opts = [d, ...wrong.slice(0, 3)].sort(() => r() - 0.5);
  return { type: 'verbal', prompt: `${a} est à ${b} ce que ${c} est à… ?`, options: opts, correct: opts.indexOf(d), explanation: `Même relation : ${a} → ${b} comme ${c} → ${d}.` };
}

function gFormes(r: R): Omit<AptQuestion, 'id'> {
  const step = pick(r, [45, 90, 135, -45, -90]);
  const start = pick(r, [0, 45, 90, 180]);
  const angles = [0, 1, 2, 3].map((i) => (start + i * step + 720) % 360);
  const ans = (start + 4 * step + 720) % 360;
  const set = new Set([ans]);
  while (set.size < 4) set.add((ans + pick(r, [45, 90, 135, 180, 225, 270, 315])) % 360);
  const options = [...set].sort(() => r() - 0.5);
  return {
    type: 'formes',
    prompt: 'Quelle flèche complète la suite ?',
    options: options.map((_, i) => String.fromCharCode(65 + i)),
    correct: options.indexOf(ans),
    explanation: `La flèche tourne de ${Math.abs(step)}° ${step > 0 ? 'dans le sens des aiguilles d’une montre' : 'dans le sens inverse'} à chaque étape.`,
    visual: { kind: 'arrows', angles, options },
  };
}

function gMatrices(r: R): Omit<AptQuestion, 'id'> {
  const a = int(r, 1, 3), dc = int(r, 1, 2), dr = int(r, 1, 2);
  const cells = [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => a + row * dr + col * dc));
  const ans = cells[8];
  const set = new Set([ans]);
  while (set.size < 4) set.add(Math.max(1, ans + pick(r, [-2, -1, 1, 2, 3])));
  const options = [...set].sort(() => r() - 0.5);
  return {
    type: 'matrices',
    prompt: 'Combien de points dans la case manquante ?',
    options: options.map((o) => String(o)),
    correct: options.indexOf(ans),
    explanation: `De gauche à droite : +${dc} point(s) ; de haut en bas : +${dr} point(s). Case manquante : ${ans}.`,
    visual: { kind: 'matrix', cells: [...cells.slice(0, 8), null], options },
  };
}

const GEN: Record<AptType, (r: R) => Omit<AptQuestion, 'id'>> = {
  calcul: gCalcul,
  pourcentages: gPourcentages,
  proportions: gProportions,
  suites: gSuites,
  deduction: gDeduction,
  verbal: gVerbal,
  formes: gFormes,
  matrices: gMatrices,
};

export function generateTest(types: AptType[], n: number, seed = Date.now()): AptQuestion[] {
  const r = rng(seed);
  const out: AptQuestion[] = [];
  for (let i = 0; i < n; i++) {
    const t = types[i % types.length];
    out.push({ id: `apt-${seed}-${i}`, ...GEN[t](r) });
  }
  return out.sort(() => r() - 0.5);
}

export const APT_PRESETS: { id: string; label: string; types: AptType[]; n: number; minutes: number }[] = [
  { id: 'numerique', label: 'Raisonnement numérique', types: ['calcul', 'pourcentages', 'proportions', 'suites'], n: 12, minutes: 12 },
  { id: 'logique', label: 'Logique et verbal', types: ['deduction', 'verbal'], n: 10, minutes: 10 },
  { id: 'abstrait', label: 'Raisonnement abstrait', types: ['formes', 'matrices'], n: 10, minutes: 8 },
  { id: 'calcul-flash', label: 'Calcul mental express', types: ['calcul'], n: 15, minutes: 5 },
  { id: 'blanc', label: 'Test blanc complet', types: ['calcul', 'pourcentages', 'proportions', 'suites', 'deduction', 'verbal', 'formes', 'matrices'], n: 32, minutes: 30 },
];

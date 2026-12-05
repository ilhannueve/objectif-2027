/**
 * Bibliothèque modifiable sans programmation : contenus intégrés + ajouts de l'utilisateur.
 * Un élément de l'utilisateur portant le même identifiant qu'un élément intégré le remplace ;
 * un élément intégré « supprimé » est seulement masqué (réversible).
 */
import { z } from 'zod';
import {
  LibCardSchema,
  LibQuestionSchema,
  LibResourceSchema,
  LibraryPackSchema,
  formatZodError,
  type LibraryItems,
  type LibraryState,
  type LibQuestion,
  type LibCard,
  type LibResource,
} from './schema';
import { uid } from './uid';

export type Collection = keyof LibraryItems;
export const COLLECTIONS: Collection[] = ['subjects', 'courses', 'questions', 'cards', 'resources', 'dossiers', 'files'];

export function emptyItems(): LibraryItems {
  return { subjects: [], courses: [], questions: [], cards: [], resources: [], dossiers: [], files: [] };
}

export function emptyLibrary(): LibraryState {
  return { items: emptyItems(), hidden: [] };
}

export function mergeLibrary(builtin: LibraryItems, user: LibraryState): LibraryItems {
  const hidden = new Set(user.hidden);
  const out = emptyItems();
  for (const c of COLLECTIONS) {
    const map = new Map<string, { id: string }>();
    for (const it of builtin[c] as { id: string }[]) map.set(it.id, it);
    for (const it of user.items[c] as { id: string }[]) map.set(it.id, it);
    (out[c] as { id: string }[]) = [...map.values()].filter((it) => !hidden.has(`${c}:${it.id}`));
  }
  return out;
}

export function upsert<C extends Collection>(lib: LibraryState, c: C, item: LibraryItems[C][number]): LibraryState {
  const list = lib.items[c] as { id: string }[];
  const it = item as { id: string };
  const next = list.some((x) => x.id === it.id) ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it];
  return { ...lib, items: { ...lib.items, [c]: next }, hidden: lib.hidden.filter((h) => h !== `${c}:${it.id}`) };
}

export function removeItem(lib: LibraryState, c: Collection, id: string, isBuiltin: boolean): LibraryState {
  const items = { ...lib.items, [c]: (lib.items[c] as { id: string }[]).filter((x) => x.id !== id) };
  return { items, hidden: isBuiltin ? [...new Set([...lib.hidden, `${c}:${id}`])] : lib.hidden };
}

export function restoreHidden(lib: LibraryState): LibraryState {
  return { ...lib, hidden: [] };
}

/** Fusionne un pack « library » importé (ajout ou remplacement par identifiant, jamais de suppression). */
export function importLibraryPack(lib: LibraryState, pack: z.infer<typeof LibraryPackSchema>): { lib: LibraryState; counts: Record<string, number> } {
  let next = lib;
  const counts: Record<string, number> = {};
  for (const c of COLLECTIONS) {
    const arr = (pack.items[c] || []) as { id: string }[];
    for (const it of arr) next = upsert(next, c, it as never);
    if (arr.length) counts[c] = arr.length;
  }
  return { lib: next, counts };
}

/* ---------------- CSV ---------------- */

/** Analyse un CSV (séparateur ; , ou tabulation détecté automatiquement, guillemets gérés). */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^﻿/, '');
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (q) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

function headerIndex(header: string[]) {
  const idx = new Map<string, number>();
  header.forEach((h, i) => idx.set(norm(h), i));
  return (...names: string[]) => {
    for (const n of names) {
      const i = idx.get(norm(n));
      if (i !== undefined) return i;
    }
    return -1;
  };
}

const kw = (s: string | undefined) => (s ? s.split(/[|,/]/).map((x) => x.trim()).filter(Boolean) : []);
const slug = (s: string) => norm(s).slice(0, 24) || 'x';

export interface CsvResult<T> { items: T[]; errors: string[] }

/**
 * QCM / vrai-faux en CSV. Colonnes : matiere ; chapitre ; question ; A ; B ; C ; D ; (E) ; bonne(s) (ex. « B » ou « A|C » ou « vrai ») ;
 * explication ; difficulte ; points ; mots_cles
 */
export function questionsFromCsv(text: string): CsvResult<LibQuestion> {
  const rows = parseCsv(text);
  const errors: string[] = [];
  if (rows.length < 2) return { items: [], errors: ['Le fichier doit contenir une ligne d’en-tête et au moins une question.'] };
  const col = headerIndex(rows[0]);
  const iS = col('matiere', 'subject'), iC = col('chapitre', 'chapter'), iQ = col('question'), iOk = col('bonne', 'bonnes', 'reponse', 'reponses', 'correct');
  const iE = col('explication', 'explanation'), iD = col('difficulte', 'difficulty'), iP = col('points'), iK = col('motscles', 'mots_cles', 'keywords');
  const opt = ['a', 'b', 'c', 'd', 'e', 'f'].map((l) => col(l, `option${l}`, `choix${l}`));
  if (iQ < 0 || iOk < 0) return { items: [], errors: ['Colonnes obligatoires manquantes : « question » et « bonne ».'] };
  const items: LibQuestion[] = [];
  rows.slice(1).forEach((r, n) => {
    const line = n + 2;
    const question = r[iQ];
    const okRaw = (r[iOk] || '').trim();
    const options = opt.map((i) => (i >= 0 ? r[i] : '')).filter((x) => x);
    const base = {
      id: `q-${slug(r[iS] || 'q')}-${uid('').slice(1)}`,
      subject: r[iS] || 'divers',
      chapter: iC >= 0 && r[iC] ? r[iC] : null,
      subchapter: null,
      keywords: kw(r[iK]),
      notions: [],
      difficulty: Math.min(3, Math.max(1, Number(r[iD]) || 2)),
      points: Number(r[iP]) || 1,
      explanation: (iE >= 0 && r[iE]) || 'Pas d’explication fournie.',
    };
    if (!question) return errors.push(`Ligne ${line} : question vide.`);
    if (/^(vrai|faux|true|false|v|f)$/i.test(okRaw) && options.length === 0) {
      const parsed = LibQuestionSchema.safeParse({ ...base, type: 'truefalse', statement: question, answer: /^(vrai|true|v)$/i.test(okRaw) });
      if (parsed.success) items.push(parsed.data);
      else errors.push(`Ligne ${line} : ${formatZodError(parsed.error, 2)}`);
      return;
    }
    const letters = okRaw.toUpperCase().split(/[|,; ]+/).filter(Boolean);
    const correct = letters.map((l) => l.charCodeAt(0) - 65).filter((i) => i >= 0 && i < options.length);
    if (options.length < 2) return errors.push(`Ligne ${line} : au moins deux choix (colonnes A, B…) sont nécessaires.`);
    if (!correct.length) return errors.push(`Ligne ${line} : bonne réponse « ${okRaw} » introuvable parmi les choix.`);
    const parsed = LibQuestionSchema.safeParse({ ...base, type: 'mcq', question, options, correct, multiple: correct.length > 1 });
    if (parsed.success) items.push(parsed.data);
    else errors.push(`Ligne ${line} : ${formatZodError(parsed.error, 2)}`);
  });
  return { items, errors };
}

/** Flashcards en CSV. Colonnes : matiere ; chapitre ; recto ; verso ; type ; difficulte ; mots_cles */
export function cardsFromCsv(text: string): CsvResult<LibCard> {
  const rows = parseCsv(text);
  if (rows.length < 2) return { items: [], errors: ['Le fichier doit contenir une ligne d’en-tête et au moins une carte.'] };
  const col = headerIndex(rows[0]);
  const iS = col('matiere'), iC = col('chapitre'), iF = col('recto', 'front', 'question'), iB = col('verso', 'back', 'reponse'), iT = col('type'), iD = col('difficulte'), iK = col('motscles', 'mots_cles');
  if (iF < 0 || iB < 0) return { items: [], errors: ['Colonnes obligatoires manquantes : « recto » et « verso ».'] };
  const errors: string[] = [];
  const items: LibCard[] = [];
  rows.slice(1).forEach((r, n) => {
    const parsed = LibCardSchema.safeParse({
      id: `c-${slug(r[iS] || 'c')}-${uid('').slice(1)}`,
      subject: r[iS] || 'divers',
      chapter: iC >= 0 && r[iC] ? r[iC] : null,
      front: r[iF],
      back: r[iB],
      kind: ['definition', 'comparaison', 'application', 'raisonnement', 'vocabulaire'].includes(norm(r[iT] || '')) ? norm(r[iT]) : 'definition',
      difficulty: Math.min(3, Math.max(1, Number(r[iD]) || 2)),
      keywords: kw(r[iK]),
    });
    if (parsed.success) items.push(parsed.data);
    else errors.push(`Ligne ${n + 2} : ${formatZodError(parsed.error, 2)}`);
  });
  return { items, errors };
}

/** Ressources en CSV. Colonnes : matiere ; chapitre ; titre ; auteur ; organisme ; type ; duree ; niveau ; interet ; lien ; date ; categorie */
export function resourcesFromCsv(text: string): CsvResult<LibResource> {
  const rows = parseCsv(text);
  if (rows.length < 2) return { items: [], errors: ['Le fichier doit contenir une ligne d’en-tête et au moins une ressource.'] };
  const col = headerIndex(rows[0]);
  const g = (r: string[], ...n: string[]) => {
    const i = col(...n);
    return i >= 0 ? r[i] || '' : '';
  };
  const errors: string[] = [];
  const items: LibResource[] = [];
  rows.slice(1).forEach((r, n) => {
    const parsed = LibResourceSchema.safeParse({
      id: `r-${uid('').slice(1)}`,
      subject: g(r, 'matiere') || 'divers',
      chapter: g(r, 'chapitre') || null,
      title: g(r, 'titre', 'title'),
      author: g(r, 'auteur'),
      org: g(r, 'organisme'),
      type: norm(g(r, 'type')) || 'site',
      minutes: Number(g(r, 'duree')) || null,
      level: Number(g(r, 'niveau')) || 2,
      interest: g(r, 'interet'),
      url: g(r, 'lien', 'url'),
      publishedAt: g(r, 'date'),
      category: norm(g(r, 'categorie')) || 'complementaire',
    });
    if (parsed.success) items.push(parsed.data);
    else errors.push(`Ligne ${n + 2} : ${formatZodError(parsed.error, 2)}`);
  });
  return { items, errors };
}

export const CSV_TEMPLATES = {
  questions: 'matiere;chapitre;question;A;B;C;D;bonne;explication;difficulte;points;mots_cles\nfinances-publiques;Déficit et dette;Le solde primaire est égal à :;Solde public + intérêts;Solde public − intérêts;Dette − déficit;Recettes − dette;A;On ajoute la charge d’intérêts au solde public.;2;1;solde primaire|déficit\nfinances-publiques;Déficit et dette;Le déficit est un stock.;;;;;faux;Le déficit est un flux, la dette un stock.;1;1;déficit|dette\n',
  cards: 'matiere;chapitre;recto;verso;type;difficulte;mots_cles\ninstitutions-administratives;Organisation;Décentralisation ou déconcentration : laquelle crée des personnes morales distinctes de l’État ?;La décentralisation (collectivités élues). La déconcentration délègue à des agents de l’État (préfet).;comparaison;2;décentralisation|déconcentration\n',
  resources: 'matiere;chapitre;titre;auteur;organisme;type;duree;niveau;interet;lien;date;categorie\nfinances-publiques;Budget;Fiches Finances publiques;;Vie publique;site;20;1;Fiches de synthèse officielles;https://www.vie-publique.fr/fiches;;indispensable\n',
};

export type { LibQuestion, LibCard, LibResource };

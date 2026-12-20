import { describe, expect, it } from 'vitest';
import { BUILTIN_MASTERS } from '../src/content/masters';
import {
  EMPTY_FILTERS,
  applyImport,
  calendarOf,
  campaignState,
  effectiveCatalogue,
  eligibility,
  emptyPerso,
  exportPerso,
  isSafeUrl,
  matches,
  nextStep,
  parisDay,
  previewImport,
  previewRestore,
  upcomingForFavorites,
  urgencyOf,
  type Formation,
  type Perso,
} from '../src/core/masters';

const ALL = BUILTIN_MASTERS.formations;
const MPT = ALL.find((f) => f.etablissement.id === 'montpellier-management')!;
const TSM = ALL.find((f) => f.etablissement.id === 'tsm')!;
const withProfil = (p: Partial<Perso['profil']>): Perso => ({ ...emptyPerso(), profil: { niveauValide: null, niveauEnCours: null, ...p } });
const search = (flt: Partial<typeof EMPTY_FILTERS>, perso = emptyPerso(), list: Formation[] = ALL, today = '2026-12-20') => list.filter((f) => matches(f, { ...EMPTY_FILTERS, ...flt }, perso, today)).map((f) => f.etablissement.id);

/** Fiche fictive réservée aux tests. */
const FICTIVE: Formation = {
  ...TSM,
  id: 'ecole-test.parcours-test.ville-test.m2.initiale.2027',
  etablissement: { id: 'ecole-test', nom: 'École fictive (test)', type: null },
  parcours: { id: 'parcours-test', intitule: 'Parcours fictif de test', mention: null },
  campus: { ville: 'Ville test', region: 'Région test' },
  sources: [{ id: 'src', url: 'https://example.org/fiche', titre: 'Source fictive', consulteLe: '2026-12-20' }],
  acces: { ...TSM.acces, conditions: [] },
  echeances: [{ id: 'cloture', type: 'cloture', libelle: null, date: '2027-04-10', dateFin: null, heure: null, precision: 'jour', statut: 'confirmee', sourceId: 'src' }],
};
const catalogue = (formations: Formation[]) => JSON.stringify({ format: 'cap-prepa.masters', version: 1, formations });

describe('Catalogue intégré', () => {
  it('contient exactement les deux fiches réelles, valides, sans donnée inventée', () => {
    expect(ALL).toHaveLength(2);
    expect(MPT.echeances.every((e) => e.date === null)).toBe(true);
    expect(TSM.alternance.M2).toBeUndefined();
    expect(TSM.tests.some((t) => /IAE/i.test(t.nom))).toBe(false);
    expect(TSM.lienCandidature).toBeNull();
    expect(MPT.frais.candidature.montant).toBeNull();
    const anglais = TSM.acces.conditions.find((c) => c.id === 'anglais')!;
    expect(anglais.note).toMatch(/conseillé/);
    expect(anglais.exige).toBeNull();
  });
});

describe('Recette 1 — conditions avec un M1 en cours', () => {
  it('les deux fiches mentionnent la validation du M1', () => {
    const perso = withProfil({ niveauValide: 'bac+3', niveauEnCours: 'bac+4' });
    for (const f of [MPT, TSM]) {
      const el = eligibility(f, perso.profil);
      expect(el.verdict).toBe('sous-reserve');
      expect(el.results.find((r) => r.condition.type === 'diplome')!.result).toBe('sous-reserve');
      expect(el.manque.some((m) => /à valider/.test(m))).toBe(true);
    }
  });
  it('après validation simulée, les autres conditions restent visibles', () => {
    const perso = withProfil({ niveauValide: 'bac+4' });
    const t = eligibility(TSM, perso.profil);
    expect(t.results.find((r) => r.condition.type === 'diplome')!.result).toBe('remplie');
    expect(t.results.find((r) => r.condition.id === 'anglais')!.result).toBe('a-verifier');
    expect(t.verdict).toBe('a-verifier');
    const m = eligibility(MPT, perso.profil);
    expect(m.results.find((r) => r.condition.id === 'dossier-entretien')!.result).toBe('a-verifier');
  });
  it('sans profil, rien n’est validé ni refusé', () => {
    const el = eligibility(MPT, emptyPerso().profil);
    expect(el.verdict).toBe('a-verifier');
    expect(el.motifs).toHaveLength(0);
  });
  it('un niveau insuffisant donne un motif explicite, et un accès externe fermé aussi', () => {
    expect(eligibility(MPT, withProfil({ niveauValide: 'bac+3' }).profil).verdict).toBe('incompatible');
    const ferme = { ...MPT, acces: { ...MPT.acces, externe: 'ferme' as const } };
    expect(eligibility(ferme, withProfil({ niveauValide: 'bac+5' }).profil).motifs[0]).toMatch(/fermé/);
  });
});

describe('Recette 2 — recherche et filtres', () => {
  it('« territorial » trouve Montpellier, sans sensibilité aux accents', () => {
    expect(search({ q: 'territorial' })).toEqual(['montpellier-management']);
    expect(search({ q: 'ÉCONOMIE gestion' })).toEqual(['montpellier-management']);
    expect(search({ q: 'toulouse' })).toEqual(['tsm']);
  });
  it('M2 + Occitanie + alternance confirmée : Montpellier seulement, sans alternance attribuée à Toulouse', () => {
    expect(search({ annee: 'M2', region: 'Occitanie', alternance: 'oui' })).toEqual(['montpellier-management']);
    expect(search({ annee: 'M2', region: 'Occitanie' }).sort()).toEqual(['montpellier-management', 'tsm']);
  });
  it('les valeurs inconnues restent visibles tant qu’aucun filtre ne les exclut', () => {
    expect(search({})).toHaveLength(2);
    expect(search({ externe: 'ouvert' })).toEqual(['montpellier-management']);
    expect(search({ coutConnu: 'oui' })).toEqual([]);
  });
  it('favoris et état de candidature', () => {
    const p = { ...emptyPerso(), favoris: { [TSM.id]: { ajouteLe: 1 } }, suivi: { [TSM.id]: { statut: 'dossier-prepare' as const, note: '', pieces: [], majLe: 1 } } };
    expect(search({ favoris: true }, p)).toEqual(['tsm']);
    expect(search({ suivi: 'dossier-prepare' }, p)).toEqual(['tsm']);
    expect(search({ suivi: 'non-suivi' }, p)).toEqual(['montpellier-management']);
  });
});

describe('Recette 3 — campagne et urgences (Europe/Paris)', () => {
  it('Toulouse : à venir le 20 décembre, ouverte le 9 février, close le 24 mars', () => {
    expect(campaignState(TSM, '2026-12-20')).toBe('a-venir');
    expect(campaignState(TSM, '2027-02-09')).toBe('ouverte');
    expect(campaignState(TSM, '2027-03-23')).toBe('ouverte');
    expect(campaignState(TSM, '2027-03-24')).toBe('close');
  });
  it('Montpellier sans date : aucune urgence, rangé dans « à vérifier »', () => {
    expect(campaignState(MPT, '2027-03-01')).toBe('inconnu');
    const cal = calendarOf(ALL, '2026-12-20');
    expect(cal.dated.every((d) => d.formation.id !== MPT.id)).toBe(true);
    expect(cal.toVerify.filter((t) => t.formation.id === MPT.id)).toHaveLength(2);
    expect(urgencyOf(null, '2027-03-01')).toEqual({ days: null, level: null });
  });
  it('paliers J−30, J−7, J−2, J−1 et le jour même', () => {
    expect(urgencyOf('2027-03-23', '2027-02-21').level).toBe('j-30');
    expect(urgencyOf('2027-03-23', '2027-03-16').level).toBe('j-7');
    expect(urgencyOf('2027-03-23', '2027-03-21').level).toBe('j-2');
    expect(urgencyOf('2027-03-23', '2027-03-22').level).toBe('j-1');
    expect(urgencyOf('2027-03-23', '2027-03-23').level).toBe('jour-meme');
    expect(urgencyOf('2027-03-23', '2027-01-01').level).toBeNull();
  });
  it('le jour civil suit Paris, pas l’UTC', () => {
    expect(parisDay(Date.parse('2027-02-07T23:30:00Z'))).toBe('2027-02-08');
    expect(parisDay(Date.parse('2027-07-01T22:30:00Z'))).toBe('2027-07-02');
  });
  it('bloc « Prochaines échéances » : invitation sans favori, vérification sans date', () => {
    expect(upcomingForFavorites(ALL, emptyPerso(), '2026-12-20').state).toBe('aucun-favori');
    expect(upcomingForFavorites(ALL, { ...emptyPerso(), favoris: { [MPT.id]: { ajouteLe: 1 } } }, '2026-12-20').state).toBe('aucune-date');
    const ok = upcomingForFavorites(ALL, { ...emptyPerso(), favoris: { [MPT.id]: { ajouteLe: 1 }, [TSM.id]: { ajouteLe: 1 } } }, '2026-12-20');
    expect(ok.items.map((i) => i.echeance.date)).toEqual(['2027-02-08', '2027-03-23']);
  });
  it('la prochaine étape ne présente jamais un favori comme une inscription', () => {
    expect(nextStep(TSM, emptyPerso(), '2027-02-09')).toMatch(/portail officiel avant le 23 mars 2027/);
    expect(nextStep(MPT, emptyPerso(), '2027-02-09')).toMatch(/Vérifier les dates/);
  });
});

describe('Recette 4 — import, réimport, modification, invalide, sauvegarde', () => {
  const current = () => effectiveCatalogue(ALL, []);
  it('ajoute une troisième fiche par import, sans toucher aux composants', () => {
    const pv = previewImport(catalogue([FICTIVE]), current());
    expect(pv.ok).toBe(true);
    expect(pv.creations).toHaveLength(1);
    const p = applyImport(emptyPerso(), pv, 1000);
    expect(effectiveCatalogue(ALL, p.catalogueImporte)).toHaveLength(3);
    expect(p.dernierImport).toBe(1000);
  });
  it('réimporter ne crée pas de doublon', () => {
    let p = applyImport(emptyPerso(), previewImport(catalogue([FICTIVE]), current()), 1);
    const pv2 = previewImport(catalogue([FICTIVE]), effectiveCatalogue(ALL, p.catalogueImporte));
    expect(pv2.identiques).toHaveLength(1);
    expect(pv2.creations).toHaveLength(0);
    p = applyImport(p, pv2, 2);
    expect(effectiveCatalogue(ALL, p.catalogueImporte)).toHaveLength(3);
  });
  it('modifier une date conserve favoris, notes et suivi', () => {
    const p0: Perso = { ...emptyPerso(), favoris: { [TSM.id]: { ajouteLe: 5 } }, suivi: { [TSM.id]: { statut: 'depose', note: 'Ma note', pieces: [{ id: 'cv', libelle: 'CV', fait: true }], majLe: 5 } } };
    const moved = { ...TSM, echeances: TSM.echeances.map((e) => (e.type === 'cloture' ? { ...e, date: '2027-03-30' } : e)) };
    const pv = previewImport(catalogue([moved]), current());
    expect(pv.changements).toHaveLength(1);
    expect(pv.changements[0].champs).toEqual(['echeances']);
    const p1 = applyImport(p0, pv, 9);
    expect(p1.favoris).toEqual(p0.favoris);
    expect(p1.suivi).toEqual(p0.suivi);
    expect(effectiveCatalogue(ALL, p1.catalogueImporte).find((f) => f.id === TSM.id)!.echeances.find((e) => e.type === 'cloture')!.date).toBe('2027-03-30');
  });
  it('un import invalide ne modifie rien', () => {
    const p0 = emptyPerso();
    for (const bad of [
      '{pas du json',
      JSON.stringify({ format: 'autre', version: 1, formations: [] }),
      catalogue([{ ...FICTIVE, sources: [{ ...FICTIVE.sources[0], url: 'javascript:alert(1)' }] }]),
      catalogue([{ ...FICTIVE, echeances: [{ ...FICTIVE.echeances[0], date: '2027-02-30' }] }]),
      catalogue([{ ...FICTIVE, id: 'Majuscules Interdites' }]),
      catalogue([FICTIVE, FICTIVE]),
    ]) {
      const pv = previewImport(bad, current());
      expect(pv.ok, bad.slice(0, 60)).toBe(false);
      expect(pv.errors.length).toBeGreaterThan(0);
      expect(applyImport(p0, pv, 1)).toBe(p0);
    }
  });
  it('détecte un doublon (même parcours sous un autre identifiant) et un conflit de vérification', () => {
    const twin = { ...TSM, id: 'tsm.ae.toulouse.m2.initiale.2027' };
    const pv = previewImport(catalogue([twin]), current());
    expect(pv.doublons).toHaveLength(1);
    expect(applyImport(emptyPerso(), pv, 1, { skipDoublons: true }).catalogueImporte).toHaveLength(0);
    const older = { ...TSM, verifieLe: '2026-11-01', remarques: 'x' };
    expect(previewImport(catalogue([older]), current()).conflits.length).toBe(1);
  });
  it('le texte importé reste du texte (pas d’exécution) et les liens dangereux sont refusés', () => {
    expect(isSafeUrl('https://www.example.org/a?b=1')).toBe(true);
    for (const u of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'https://user:pw@example.org', 'http://localhost', 'https://ex ample.org']) expect(isSafeUrl(u), u).toBe(false);
    const pv = previewImport(catalogue([{ ...FICTIVE, remarques: '<img src=x onerror=alert(1)>' }]), current());
    expect(pv.ok).toBe(true);
    expect(pv.creations[0].remarques).toBe('<img src=x onerror=alert(1)>');
  });
  it('sauvegarde puis restauration ; un fichier invalide est refusé', () => {
    const p0: Perso = { ...emptyPerso(), profil: { niveauValide: 'bac+3', niveauEnCours: 'bac+4' }, favoris: { [MPT.id]: { ajouteLe: 3 } } };
    const json = exportPerso(p0, Date.parse('2026-12-20T10:00:00Z'));
    const r = previewRestore(json, emptyPerso());
    expect(r.ok).toBe(true);
    expect(r.perso!.favoris).toEqual(p0.favoris);
    expect(r.perso!.profil).toEqual(p0.profil);
    expect(previewRestore('{"format":"cap-prepa.masters","version":1,"formations":[]}', p0).ok).toBe(false);
    const newer: Perso = { ...emptyPerso(), favoris: { x: { ajouteLe: Date.parse('2026-12-21T00:00:00Z') } } };
    expect(previewRestore(json, newer).ancien).toBe(true);
  });
});

describe('Fichiers livrés pour ChatGPT', () => {
  it('l’exemple complet chatgpt/MASTERS_CATALOGUE_2027.json s’importe tel quel', async () => {
    const { readFileSync } = await import('node:fs');
    const text = readFileSync(new URL('../chatgpt/MASTERS_CATALOGUE_2027.json', import.meta.url), 'utf8');
    const pv = previewImport(text, []);
    expect(pv.ok).toBe(true);
    expect(pv.creations).toHaveLength(2);
    expect(previewImport(text, ALL).identiques).toHaveLength(2);
  });
});

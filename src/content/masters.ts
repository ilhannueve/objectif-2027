/**
 * Catalogue « Masters et IAE » intégré à l'application (campagne 2027).
 * Uniquement des informations lues sur les sources officielles citées, consultées le 20 décembre 2026.
 * Tout champ non vérifié reste inconnu (null, « inconnu » ou « a-verifier »). Les suivants s'ajoutent par import.
 */
import { CatalogueSchema, MASTERS_FORMAT, MASTERS_VERSION, type Catalogue } from '../core/masters';

export const BUILTIN_MASTERS: Catalogue = CatalogueSchema.parse({
  format: MASTERS_FORMAT,
  version: MASTERS_VERSION,
  campagne: '2027',
  exporteLe: '2026-12-20',
  description: 'Premières fiches contrôlées sur les sources officielles le 20 décembre 2026. Ce n’est pas un recensement national.',
  formations: [
    {
      id: 'montpellier-management.management-public-territorial.montpellier.m2.alternance.2027',
      etablissement: { id: 'montpellier-management', nom: 'Montpellier Management', type: null },
      parcours: { id: 'management-public-territorial', intitule: 'Management public territorial', mention: null },
      campus: { ville: 'Montpellier', region: 'Occitanie' },
      anneeEntree: 'M2',
      niveauFinal: 'bac+5',
      diplome: { type: 'a-verifier', libelle: null },
      voie: 'alternance',
      campagne: '2027',
      domaines: ['Administration et management publics'],
      acces: {
        externe: 'ouvert',
        modalites: 'Sélection sur dossier puis entretien.',
        disciplinesAdmises: ['Droit', 'Économie', 'Gestion'],
        disciplinesNote: 'La fiche mentionne aussi d’autres domaines : vérifier l’adéquation de votre parcours sur la source.',
        conditions: [
          { id: 'bac4-240', type: 'diplome', libelle: 'Bac+4 validé (240 ECTS)', statut: 'confirmee', obligatoire: true, exige: { niveau: 'bac+4', ects: 240 }, note: null, sourceId: 'fiche' },
          { id: 'dossier-entretien', type: 'dossier', libelle: 'Dossier puis entretien', statut: 'confirmee', obligatoire: true, exige: null, note: null, sourceId: 'fiche' },
        ],
      },
      alternance: { M2: 'oui' },
      tests: [],
      portail: { nom: null, url: null, note: 'Procédure de candidature 2027 à vérifier.' },
      lienCandidature: null,
      echeances: [
        { id: 'ouverture', type: 'ouverture', date: null, precision: 'inconnue', statut: 'a-verifier', sourceId: null },
        { id: 'cloture', type: 'cloture', date: null, precision: 'inconnue', statut: 'a-verifier', sourceId: null },
      ],
      sources: [{ id: 'fiche', url: 'https://www.montpellier-management.fr/formation/master-1-2-management-public-territorial/', titre: 'Montpellier Management — Master 1-2 Management public territorial', consulteLe: '2026-12-20' }],
      verifieLe: '2026-12-20',
      statutFiche: 'a-completer',
      remarques: 'Ne pas confondre Montpellier Management et l’IAE Montpellier.',
    },
    {
      id: 'tsm.administration-des-entreprises.toulouse.m2.initiale.2027',
      etablissement: { id: 'tsm', nom: 'Toulouse School of Management', type: null },
      parcours: { id: 'administration-des-entreprises', intitule: 'Administration des entreprises', mention: 'Management et administration des entreprises' },
      campus: { ville: 'Toulouse', region: 'Occitanie' },
      anneeEntree: 'M2',
      niveauFinal: 'bac+5',
      diplome: { type: 'a-verifier', libelle: null },
      voie: 'initiale',
      campagne: '2027',
      domaines: ['Management et administration des entreprises'],
      acces: {
        externe: 'inconnu',
        modalites: null,
        disciplinesAdmises: null,
        disciplinesNote: null,
        conditions: [
          { id: 'ects-240', type: 'diplome', libelle: '240 ECTS ou équivalent', statut: 'confirmee', obligatoire: true, exige: { niveau: null, ects: 240 }, note: null, sourceId: 'admission' },
          { id: 'anglais', type: 'langue', libelle: 'Certification d’anglais valide, sauf dispense', statut: 'confirmee', obligatoire: true, exige: null, note: 'Niveau B2 conseillé : la source ne le présente pas comme un seuil obligatoire.', sourceId: 'admission' },
        ],
      },
      alternance: {},
      tests: [{ nom: 'Certification d’anglais', statut: 'exige', dispense: 'Sauf dispense (voir la source)', note: 'B2 conseillé' }],
      portail: { nom: 'eCandidatures (procédure générale)', url: null, note: null },
      lienCandidature: null,
      echeances: [
        { id: 'ouverture', type: 'ouverture', date: '2027-02-08', precision: 'jour', statut: 'confirmee', sourceId: 'admission' },
        { id: 'cloture', type: 'cloture', date: '2027-03-23', precision: 'jour', statut: 'confirmee', sourceId: 'admission' },
      ],
      sources: [{ id: 'admission', url: 'https://tsm-education.fr/formations/masters/management-et-administration-des-entreprises/parcours-administration-des-entreprises-fi-m2?tab=admission', titre: 'TSM — M2 Management et administration des entreprises, parcours Administration des entreprises (formation initiale), onglet Admission', consulteLe: '2026-12-20' }],
      verifieLe: '2026-12-20',
      statutFiche: 'a-completer',
      remarques: null,
    },
  ],
});

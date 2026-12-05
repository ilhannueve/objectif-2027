/** Calendrier des deux préparations principales → chatgpt/CALENDAR.json. Aucune date n'est présentée comme confirmée sans vérification. */
import type { CalendarPack } from '../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../src/core/schema';

export const calendar: CalendarPack = {
  type: 'calendar',
  schemaVersion: CONTENT_SCHEMA_VERSION,
  updatedAt: '2026-12-05',
  events: [
    {
      id: 'inet-2027', exam: 'inet', name: 'Concours d’administrateur territorial (INET) — session 2027', sector: 'public', priority: 1,
      registrationOpen: '2027-02-15', registrationClose: '2027-03-19',
      examDates: [
        { label: 'Épreuves écrites d’admissibilité (début)', date: '2027-06-21' },
        { label: 'Épreuves écrites (fin)', date: '2027-06-25' },
        { label: 'Épreuves orales', date: 'Calendrier non publié' },
      ],
      dateStatus: 'estimation', registrationState: 'a-venir',
      conditions: 'Concours externe, interne et troisième concours. Conditions à vérifier sur le site de l’INET et dans l’arrêté d’ouverture.',
      diplomas: 'À vérifier : pour le concours externe, un diplôme de niveau licence est généralement requis.',
      program: 'Programme fixé par arrêté : à consulter sur Légifrance et sur inet.cnfpt.fr (droit public, finances publiques, économie, questions sociales, culture générale…).',
      posts: 'Non publié pour 2027.',
      location: 'Centres d’examen désignés par le CNFPT / INET (scolarité à Strasbourg)',
      officialUrl: 'https://inet.cnfpt.fr/', lastVerified: null,
      links: [{ label: 'INET — concours', url: 'https://inet.cnfpt.fr/' }, { label: 'CNFPT', url: 'https://www.cnfpt.fr/' }, { label: 'Légifrance (arrêtés)', url: 'https://www.legifrance.gouv.fr/' }],
      notes: 'Dates issues du calendrier PRÉVISIONNEL 2027 de l’INET/CNFPT (juin 2026), relevées par recherche le 28/11/2026 sans lecture directe du document : à confirmer. Annales et rapports de jury : rubrique concours du site de l’INET.',
    },
    {
      id: 'bdf-2027', exam: 'bdf', name: 'Recrutement de cadre — Banque de France', sector: 'public', priority: 1,
      examDates: [
        { label: 'Épreuve écrite (date de travail)', date: '2027-03-20' },
        { label: 'Tests d’aptitude', date: 'Calendrier non publié' },
        { label: 'Résultats d’admissibilité', date: 'Calendrier non publié' },
        { label: 'Épreuves orales', date: 'Calendrier non publié' },
      ],
      dateStatus: 'estimation', registrationState: 'non-publie',
      conditions: 'Structure retenue selon vos informations : tests d’aptitude, étude de dossier (épreuve principale), anglais, économie et culture financière. D’après une source de préparation (Cned), le concours de cadre comporte une étude de dossier à partir de documents dont certains peuvent être en anglais, et des oraux dont un entretien. À confirmer sur l’avis de concours officiel.',
      diplomas: 'À vérifier sur l’avis de concours (Journal officiel / site recrutement de la Banque de France).',
      program: 'À vérifier sur l’avis de concours officiel.',
      posts: 'Non publié.',
      officialUrl: 'https://www.recrutement.banque-france.fr/', lastVerified: null,
      links: [{ label: 'Recrutement Banque de France', url: 'https://www.recrutement.banque-france.fr/' }, { label: 'Banque de France', url: 'https://www.banque-france.fr/' }],
      notes: 'Le 20 mars 2027 est une DATE DE TRAVAIL fournie par l’utilisateur, non confirmée : pour la session 2026 du concours « Cadre », les écrits avaient eu lieu en septembre 2026 selon des sources de préparation. Vérifier impérativement le calendrier officiel de la session visée.',
    },
  ],
};

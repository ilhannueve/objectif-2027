/** Calendrier → chatgpt/CALENDAR.json. Aucune date n'est présentée comme confirmée sans vérification directe. */
import type { CalendarPack } from '../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../src/core/schema';

const DIPLOME = 'Conditions de diplôme, de nationalité et d’âge à vérifier sur le site officiel (pour les concours externes de catégorie A+, un diplôme de niveau licence est souvent requis). Voies interne et 3e concours selon l’expérience.';

export const calendar: CalendarPack = {
  type: 'calendar',
  schemaVersion: CONTENT_SCHEMA_VERSION,
  updatedAt: '2026-11-28',
  events: [
    {
      id: 'inet-2027', exam: 'inet', name: 'Concours d’administrateur territorial (INET) — session 2027', sector: 'public', priority: 1,
      registrationOpen: '2027-02-15', registrationClose: '2027-03-19',
      examDates: [{ label: 'Épreuves écrites d’admissibilité', date: '2027-06-21' }, { label: 'Fin des épreuves écrites', date: '2027-06-25' }],
      dateStatus: 'estimation',
      conditions: DIPLOME, location: 'Centres d’examen désignés par le CNFPT / INET (Strasbourg pour la scolarité)', officialUrl: 'https://inet.cnfpt.fr/', lastVerified: null,
      notes: 'Dates issues du calendrier PRÉVISIONNEL 2027 publié par l’INET/CNFPT (document de juin 2026), relevées par recherche le 28/11/2026 sans lecture directe du PDF : à confirmer sur inet.cnfpt.fr avant toute démarche.',
    },
    { id: 'insp-2027', exam: 'insp', name: 'Concours d’entrée à l’INSP (administrateur de l’État)', sector: 'public', priority: 2, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, officialUrl: 'https://insp.gouv.fr/', lastVerified: null, notes: 'Calendrier 2027 à consulter sur insp.gouv.fr. Demandez une mise à jour importable à ChatGPT.' },
    { id: 'dh-2027', exam: 'dh', name: 'Concours de directeur d’hôpital (EHESP)', sector: 'public', priority: 2, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, location: 'Formation à l’EHESP (Rennes)', officialUrl: 'https://www.ehesp.fr/', lastVerified: null },
    { id: 'd3s-2027', exam: 'd3s', name: 'Concours de directeur D3S (EHESP)', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, location: 'Formation à l’EHESP (Rennes)', officialUrl: 'https://www.ehesp.fr/', lastVerified: null },
    { id: 'it-2027', exam: 'it', name: 'Concours d’inspecteur du travail', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, location: 'Formation à l’INTEFP (Marcy-l’Étoile)', officialUrl: 'https://travail-emploi.gouv.fr/', lastVerified: null },
    { id: 'iass-2027', exam: 'iass', name: 'Concours d’inspecteur de l’action sanitaire et sociale', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, officialUrl: 'https://www.ehesp.fr/', lastVerified: null },
    { id: 'ta-caa-2027', exam: 'ta-caa', name: 'Recrutement de magistrats administratifs (TA-CAA)', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, officialUrl: 'https://www.conseil-etat.fr/', lastVerified: null },
    { id: 'crc-2027', exam: 'crc', name: 'Recrutement de magistrats des chambres régionales des comptes', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, officialUrl: 'https://www.ccomptes.fr/', lastVerified: null },
    { id: 'assemblees-2027', exam: 'assemblees', name: 'Concours d’administrateur du Sénat / de l’Assemblée nationale', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: 'Concours organisés de façon irrégulière : surveiller les sites officiels. ' + DIPLOME, officialUrl: 'https://www.senat.fr/', lastVerified: null, notes: 'Voir aussi https://www2.assemblee-nationale.fr/ (rubrique recrutement).' },
    { id: 'dsp-2027', exam: 'dsp', name: 'Concours de directeur des services pénitentiaires', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, location: 'Formation à l’ENAP (Agen, Nouvelle-Aquitaine)', officialUrl: 'https://www.enap.justice.fr/', lastVerified: null },
    { id: 'dpip-2027', exam: 'dpip', name: 'Concours de directeur pénitentiaire d’insertion et de probation', sector: 'public', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: DIPLOME, location: 'Formation à l’ENAP (Agen)', officialUrl: 'https://www.enap.justice.fr/', lastVerified: null },
    { id: 'attache-2027', exam: 'attache', name: 'Concours d’attaché territorial (CDG / Occitanie)', sector: 'public', priority: 4, examDates: [], dateStatus: 'inconnue', conditions: 'Concours organisé par les centres de gestion ; en Occitanie, consulter le CDG coordonnateur. ' + DIPLOME, officialUrl: 'https://www.cnfpt.fr/', lastVerified: null },
    { id: 'tage-mage-2027', exam: 'tage-mage', name: 'TAGE MAGE — sessions 2027', sector: 'prive', priority: 2, examDates: [{ label: 'Sessions', date: 'Plusieurs sessions par an (centres à Toulouse et Montpellier à vérifier)' }], dateStatus: 'inconnue', conditions: 'Inscription en ligne payante ; nombre de passages par an limité — à vérifier.', officialUrl: 'https://www.tagemage.fr/', lastVerified: null },
    { id: 'score-iae-2027', exam: 'score-iae', name: 'Score IAE Message — sessions 2027', sector: 'prive', priority: 2, examDates: [{ label: 'Sessions', date: 'Plusieurs sessions par an — à vérifier' }], dateStatus: 'inconnue', conditions: 'Exigé par de nombreux IAE (Toulouse, Montpellier…). Score sur 400 d’après des sources de préparation.', officialUrl: 'https://www.iae-message.fr/', lastVerified: null },
    { id: 'toeic-2027', exam: 'toeic', name: 'TOEIC Listening & Reading', sector: 'prive', priority: 2, examDates: [{ label: 'Sessions', date: 'Sessions régulières en centres agréés' }], dateStatus: 'inconnue', conditions: 'Score de 10 à 990 ; validité de 2 ans en pratique pour la plupart des écoles.', officialUrl: 'https://www.etsglobal.org/', lastVerified: null },
    { id: 'monmaster-2027', exam: 'master', name: 'Candidatures en master (Mon Master)', sector: 'prive', priority: 3, examDates: [{ label: 'Phase de candidature', date: 'Habituellement fin février – mars (à vérifier)' }], dateStatus: 'estimation', conditions: 'Privilégier les masters en alternance en Occitanie (Toulouse, Montpellier). Vérifier les capacités d’accueil et les pièces demandées.', officialUrl: 'https://www.monmaster.gouv.fr/', lastVerified: null },
    { id: 'passerelle-2027', exam: 'ast', name: 'Concours Passerelle / Tremplin (admissions parallèles)', sector: 'prive', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: 'Admission en 1re ou 2e année de programme Grande École (TBS Education, Montpellier Business School…). Tests requis selon l’école (TAGE MAGE, anglais).', officialUrl: 'https://www.passerelle-esc.com/', lastVerified: null, notes: 'Tremplin : https://www.concours-tremplin.fr/' },
    { id: 'iae-toulouse-2027', exam: 'iae', name: 'Candidatures IAE — Toulouse School of Management, IAE Montpellier', sector: 'prive', priority: 3, examDates: [], dateStatus: 'inconnue', conditions: 'Score IAE Message souvent demandé ; parcours en alternance à repérer.', officialUrl: 'https://www.tsm-education.fr/', lastVerified: null, notes: 'IAE Montpellier : https://iae.umontpellier.fr/' },
  ],
};

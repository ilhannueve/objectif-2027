import type { ContentPack } from '../../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../../src/core/schema';
import { s01LunEco } from './s01-lun-eco';
import { s01LunTage } from './s01-lun-tage';
import { s01MarDroit } from './s01-mar-droit';
import { s01MarAnglais } from './s01-mar-anglais';
import { s01MerFp } from './s01-mer-fp';
import { s01MerLogique } from './s01-mer-logique';
import { s01JeuColl } from './s01-jeu-coll';
import { s01JeuIae } from './s01-jeu-iae';
import { s01VenCg } from './s01-ven-cg';
import { s01VenAnglais } from './s01-ven-anglais';
import { s01SamMetho } from './s01-sam-metho';
import { s01SamRevision } from './s01-sam-revision';
import { session, page, p, X, ul } from '../helpers';

export function buildWeek01(): ContentPack {
  return {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'week-01',
    title: 'Semaine 1 — Premières séances',
    version: 1,
    createdAt: '2026-11-28',
    author: 'Claude (développement initial) — à vérifier et enrichir par ChatGPT',
    notes: 'Contenus provisoires rédigés à partir de connaissances académiques établies ; les références juridiques et statistiques sont à vérifier sur les sources officielles indiquées.',
    sessions: [s01LunEco, s01LunTage, s01MarDroit, s01MarAnglais, s01MerFp, s01MerLogique, s01JeuColl, s01JeuIae, s01VenCg, s01VenAnglais, s01SamMetho, s01SamRevision],
  };
}

/** Exemple minimal et valide, à fournir à ChatGPT comme modèle. */
export function buildExample(): ContentPack {
  return {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'exemple-s02',
    title: 'Exemple — une séance de 20 minutes',
    version: 1,
    createdAt: '2026-11-28',
    author: 'ChatGPT',
    sessions: [
      session({
        id: 's02-lun-exemple',
        week: 2,
        day: 1,
        subject: 'macroeconomie',
        title: 'Exemple : l’inflation en 20 minutes',
        durationMin: 20,
        prerequisites: ['s01-lun-eco'],
        notions: ['macro.inflation'],
        exams: ['inet'],
        sources: [{ label: 'INSEE — Définition de l’inflation', url: 'https://www.insee.fr/fr/metadonnees/definition/c1473', kind: 'officiel', verified: false }],
        pages: [
          page('intro', 'Introduction', 'intro', 3, [p('Pourquoi l’inflation intéresse-t-elle les concours ? …')]),
          page('lecon', 'Leçon', 'lesson', 10, [p('Définition, mesure (IPC), causes…'), ul('Inflation par la demande', 'Inflation par les coûts')]),
          page('qcm', 'QCM', 'quiz', 5, [X.mcq('ex-q1', ['macro.inflation'], 'L’IPC est publié par :', ['La BCE', 'L’INSEE', 'Le Trésor', 'La Cour des comptes'], 1, 'L’indice des prix à la consommation est calculé et publié par l’INSEE.')]),
          page('synthese', 'Synthèse', 'synthesis', 2, [ul('Inflation = hausse générale et durable des prix.')]),
        ],
      }),
    ],
  };
}

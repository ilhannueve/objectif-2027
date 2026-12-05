import type { ContentPack } from '../../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../../src/core/schema';
import { pSfp, pNs } from './partiels';
import { bdfDossier, bdfEco } from './bdf';
import { darija1, darija2 } from './darija';

export function buildSocle(): ContentPack {
  return {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'socle-2027',
    title: 'Socle 2027 — partiels, Banque de France, darija',
    version: 1,
    createdAt: '2026-12-05',
    author: 'Claude (développement) — à vérifier et enrichir par ChatGPT',
    notes: 'Contenus provisoires : références et chiffres à vérifier sur les sources officielles.',
    sessions: [pSfp, pNs, bdfDossier, bdfEco, darija1, darija2],
  };
}

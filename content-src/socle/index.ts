import type { ContentPack } from '../../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../../src/core/schema';
import { pSfp, pNs } from './partiels';
import { bdfDossier, bdfEco } from './bdf';
import { darija1, darija2 } from './darija';
import { fpM1 } from './fp-m1';

export function buildSocle(): ContentPack {
  return {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'socle-2027',
    title: 'Socle 2027 — partiels, Banque de France, darija',
    version: 2,
    createdAt: '2026-12-05',
    author: 'Claude (développement) — à vérifier et enrichir par ChatGPT',
    notes: 'Contenus provisoires : références et chiffres à vérifier sur les sources officielles.',
    sessions: [fpM1, pSfp, pNs, bdfDossier, bdfEco, darija1, darija2],
  };
}

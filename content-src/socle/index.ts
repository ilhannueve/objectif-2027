import type { ContentPack } from '../../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../../src/core/schema';
import { pSfp, pNs } from './partiels';
import { bdfDossier, bdfEco } from './bdf';
import { darija1, darija2 } from './darija';
import { fpM1 } from './fp-m1';
import { pPpse } from '../partiels/ppse';
import { pGpCours } from '../partiels/gp-cours';
import { pSfpCours } from '../partiels/sfp-cours';
import { pGpPack } from '../partiels/gp-pack';
import { pSfpPack } from '../partiels/sfp-pack';
import { completeCourse } from '../helpers';
import { pEco } from '../partiels/eco';
import { pCn } from '../partiels/cn';
import { pEcoAnnale } from '../partiels/master-eco';
import { pCmcag, pGpac, pNsComplete, pOraux } from '../partiels/master-admin';
import { pInstit, pVeRep, pActivite, pContrats } from '../partiels/master-droit';
import { withMasterPage, FP_MASTER, PPSE_MASTER, GP_MASTER, SFP_MASTER, CN_MASTER } from '../partiels/master-corriges';

export function buildSocle(): ContentPack {
  return {
    type: 'content',
    schemaVersion: CONTENT_SCHEMA_VERSION,
    packId: 'socle-2027',
    title: 'Socle 2027 — partiels, Banque de France, darija',
    version: 7,
    createdAt: '2026-12-06',
    author: 'Claude (développement) — à vérifier et enrichir par ChatGPT',
    notes: 'Contenus provisoires : références et chiffres à vérifier sur les sources officielles.',
    sessions: [
      withMasterPage(fpM1, FP_MASTER, 'Questions corrigées (master)'),
      withMasterPage(pPpse, PPSE_MASTER, 'Questions corrigées (master)'),
      withMasterPage(completeCourse(pGpCours, pGpPack, { before: ['prep'] }), GP_MASTER, 'Questions corrigées (master)'),
      withMasterPage(completeCourse(pSfpCours, pSfpPack, { before: ['prep'] }), SFP_MASTER, 'Questions corrigées (master)'),
      pEco, pEcoAnnale,
      pGpac, pNsComplete,
      withMasterPage(pCn, CN_MASTER, 'Questions corrigées (master)'),
      pCmcag, pOraux, pInstit, pVeRep, pActivite, pContrats,
      pSfp, pNs, bdfDossier, bdfEco, darija1, darija2],
  };
}

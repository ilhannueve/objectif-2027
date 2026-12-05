/** Bibliothèque intégrée (ressources, dossiers, cartes) → chatgpt/LIBRARY_BASE.json */
import type { LibraryPack } from '../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../src/core/schema';
import { resources } from './library/resources';
import { dossiers } from './library/dossiers';
import { cards } from './library/cards';

export const libraryBase: LibraryPack = {
  type: 'library',
  schemaVersion: CONTENT_SCHEMA_VERSION,
  title: 'Bibliothèque intégrée — Objectif 2027',
  items: { resources, dossiers, cards },
};

# Rapport — lot 1A « Masters et IAE »

Date : 20 décembre 2026. Rien n'est commité ni poussé : les changements sont dans la copie de travail.

## 1. Existant (audit)

- Application « Objectif 2027 » : React 18, TypeScript, Vite, Tailwind, HashRouter, zod, IndexedDB (bibliothèque `idb`, magasin clé-valeur `kv`, repli localStorage). PWA déjà en place (manifeste, icônes, service worker `vite-plugin-pwa`) ; le hors connexion après une première visite était déjà testé.
- Pages existantes conservées : accueil, partiels, planning, INET, Banque de France, matières, entraînement, tests d'aptitude, rédactions, dossiers, révisions, progression, chronos, calendrier, ressources, bibliothèque, carnets, réglages.
- Polices : pile système (pas de police distante). Aucune API externe ni service tiers.
- Tests existants : Vitest (unitaires) et `scripts/e2e-smoke.cjs` (Playwright).
- Le style existant (bleu `#2F5BEA`, cartes blanches, coins arrondis, mode sombre) a été conservé plutôt que remplacé par la palette du cahier des charges : la refonte visuelle globale reste une décision à prendre.

## 2. Fichiers

Nouveaux :
- `src/core/masters.ts` — modèle de données (zod), recherche sans accents, filtres, état des campagnes, urgences J−30/J−7/J−2/J−1/jour même, « Puis-je candidater ? », prochaine étape, import (aperçu, doublons, conflits), sauvegarde et restauration, comparaison.
- `src/content/masters.ts` — les deux fiches réelles (Montpellier Management, TSM).
- `src/state/masters.tsx` — stockage local sous la clé `masters:perso`, séparé du reste de l'application.
- `src/components/MastersUI.tsx` — icônes vectorielles locales, états (texte + symbole), carte de résultat, fiche complète.
- `src/pages/Masters.tsx` — Rechercher, Calendrier, Mes dossiers, Données ; fiche ; bloc d'accueil.
- `docs/MASTERS_IMPORT.md` — contrat d'import pour ChatGPT.
- `chatgpt/MASTERS_SCHEMA.json`, `chatgpt/MASTERS_CATALOGUE_2027.json` (exemple complet), `chatgpt/MASTERS_PERSO_SCHEMA.json` (générés par `npm run content`).
- `tests/masters.test.ts` (23 tests), `scripts/e2e-masters.cjs` (63 vérifications).

Modifiés : `src/App.tsx` (routes et fournisseur), `src/components/Layout.tsx` (entrée « Masters et IAE »), `src/pages/Dashboard.tsx` (bloc « Prochaines échéances »), `scripts/build-content.ts` (schémas), `scripts/e2e-smoke.cjs` (horloge fixée au 8 décembre 2026 : ce test échouait déjà avant le lot, car il dépend de la période des partiels), `.gitignore` (sauvegardes personnelles Masters).

## 3. Commandes et résultats

| Commande | Résultat |
|---|---|
| `npx tsc -b` | aucune erreur |
| `npm test` | 119 tests réussis (dont 23 pour le lot 1A) |
| `npm run build` | réussi |
| `node scripts/e2e-masters.cjs` (Chromium, horloge fixée au 20/12/2026) | 63 vérifications réussies, 3 exécutions identiques |
| `node scripts/e2e-smoke.cjs` | 36 vérifications réussies |

## 4. Recette du lot 1A

1. M1 en cours (profil « bac+3 validé, bac+4 en cours ») : les deux fiches affichent « Possible sous réserve » et la condition de validation. Après validation simulée (bac+4), la condition de diplôme est « remplie » et les autres restent visibles (anglais à Toulouse, dossier et entretien à Montpellier). — **validé** (unitaire et navigateur).
2. « territorial » trouve Montpellier ; M2 + Occitanie + alternance confirmée → Montpellier seul ; aucune alternance attribuée à Toulouse. — **validé**.
3. Toulouse : à venir le 20/12/2026, ouverte le 09/02/2027, close le 24/03/2027 (jour de clôture inclus). Montpellier sans date : aucune urgence, rangé dans « Dates à vérifier ». — **validé**.
4. Troisième fiche (fictive) importée sans modifier les composants ; réimport sans doublon ; date modifiée sans perdre favoris ni notes ; import invalide refusé sans modification ; annulation ; sauvegarde, effacement simulé, restauration. — **validé**.
5. Aucune requête vers un service tiers (contrôle de toutes les requêtes du navigateur) ; parcours au clavier (recherche, raccourcis) ; largeurs 320, 390×844, 820×1180, 1180×820, 1440×900 sans défilement horizontal ; rechargement hors connexion de la page Masters après une première visite. — **validé en émulation Chromium**.

## 5. Parcours de test manuel

1. Accueil → bloc « Prochaines échéances » → « Explorer les masters ».
2. Taper « territorial » ; puis effacer et cliquer « M2 externes », « En alternance », « Occitanie ».
3. Ouvrir une fiche, « Ajouter à mes favoris », écrire une note, recharger la page.
4. Masters et IAE → Données → Mon profil : bac+3 validé, bac+4 en cours ; rouvrir une fiche.
5. Données → coller un JSON au format du contrat → Prévisualiser → Annuler, puis Confirmer.
6. Données → Sauvegarder mes données ; Restaurer une sauvegarde.
7. Mes dossiers → cocher « Comparer » sur deux formations.

## 6. Limites et vérifications non faites

- **Aucun essai sur iPhone, iPad ou Safari réels** : seulement des largeurs émulées dans Chromium. Clavier virtuel iOS, VoiceOver et zoom à 200 % non testés.
- La navigation mobile reste celle de l'application (4 onglets + « Plus ») : « Masters et IAE » est dans « Plus » et sur l'accueil. La navigation finale en cinq entrées est une refonte à décider.
- Les icônes existantes de la navigation sont des emojis ; les nouveaux écrans utilisent des icônes vectorielles locales.
- Pas de vue mensuelle du calendrier (facultative).
- Les données restent dans le navigateur : elles peuvent disparaître si le stockage du site est effacé ; d'où la sauvegarde manuelle.
- Les deux fiches restent « à compléter » : nature du diplôme, frais, portail (Montpellier), dates (Montpellier), accès extérieur et alternance (Toulouse) non vérifiés.

## 7. Retour arrière

Le module est isolé. Pour l'enlever : supprimer les fichiers nouveaux listés au §2 et annuler les modifications de `src/App.tsx`, `src/components/Layout.tsx`, `src/pages/Dashboard.tsx` et `scripts/build-content.ts` (`git restore` sur ces fichiers). Les données Masters sont sous la seule clé `masters:perso` : elles n'affectent ni la progression ni la bibliothèque. Une sauvegarde automatique est faite avant chaque import et restauration.

## 8. Décisions restantes

1. Adopter la palette et la navigation finale du cahier des charges (refonte visuelle) ou garder le style actuel.
2. Nom de l'application (« Objectif 2027 » ou « Cap Prépa »).
3. Commit et envoi sur GitHub de ce lot.
4. Lot suivant : 1B (diagnostic de six questions) ou extension du catalogue par imports.

## 9. Contrat d'import

Voir `docs/MASTERS_IMPORT.md` (règles, champs, contrôles) et l'exemple complet `chatgpt/MASTERS_CATALOGUE_2027.json` ; schéma JSON : `chatgpt/MASTERS_SCHEMA.json`.

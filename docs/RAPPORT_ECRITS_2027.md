# Intégration « Cap Prépa · écrits et calendrier 2027 »

Source : `Cap-Prepa-Priorites-2027.zip`. Les fichiers `contenus.json` et `00-Claude.md` sont copiés dans `content-src/ecrits2027/`. `planning.csv` n'est qu'une autre vue du planning, et la page HTML une démonstration : ni l'un ni l'autre n'est importé.

## Ce qui est intégré

| Élément | Résultat |
|---|---|
| Chapitres enrichis | 21, rapprochés par `parent` des cours CP27 existants (titre, texte du cours et parcours vérifiés, 0 écart) |
| Doublons | base, tableau, exemple et QCM identiques à l'existant, donc non dupliqués |
| Ajouts par chapitre | pages `detail-v2` (approfondissement), `methode-v2` (exercice `CP27-xxx-METH-v2`), `sujet-v2` (sujet minuté `CP27-xxx-SUJ-v2`, corrigé et relance cachés jusqu'à la réponse) |
| Examens blancs | X1 (Banque de France, 90 min) et X2 (INET, 120 min) : originaux, corrigé fermé jusqu'à la remise, barème pédagogique |
| Calendrier | 175 jours du 28/12/2026 au 20/06/2027 : 149 journées de 240 min, 25 dimanches vides, le 20 mars réservé, 596 h de capacité |
| Dates officielles | 13 dates (instantané du 27/12/2026), modifiables à la main d'après leur source. Lyon, TOEIC, TAGE MAGE et IAE : non inventées |
| Sources et annales | 28 sources et 7 annales ou rapports, en liens externes avec année et type |

## Fonctionnement de « Ma journée » (mode calendrier, par défaut)

**Organisation des journées**
- Du lundi au samedi, l'application impose les blocs du jour. Le dimanche est libre, sans rattrapage ni notification.
- Les démarches datées passent en tête de la journée, avant les activités :
  - rappels à J−14, J−7 et J−2, avancés au samedi quand la date tombe un dimanche ;
  - pour Lille, rappel au plus tard le vendredi 26 mars ;
  - démarches en retard ;
  - formalités prises sur le temps de leur bloc.

**Parcours et jours réservés**
- Chaque parcours (B, INET, A, LI, L, ECR, TSM) reste « à confirmer » tant que l'utilisateur ne l'a pas renseigné. L'application ne choisit jamais à sa place.
- Un parcours écarté retire ses démarches. Pour Lille, la recherche personnelle est alors remplacée par un écrit prioritaire.
- Le 20 mars est réservé à la Banque de France, sauf si l'utilisateur indique « Pas inscrit ». Il devient alors : simulation 180 min, analyse 40 min, rappels 20 min.
- Les convocations se saisissent à la main et réservent leur jour.

**Rattrapages et arbitrages**
- Un bloc manqué ou marqué « Pas fait » revient à la place d'un bloc moins prioritaire de même durée : un seul par jour, et la journée ne s'allonge pas.
- Ne sont jamais déplacés : les rappels, les simulations, les examens blancs, les premiers apprentissages et les formalités.
- Le score de départage : +40 si une épreuve a lieu dans les 21 jours, +25 si le parcours est prioritaire dans la phase, +20 si la dernière application est ratée, +10 en cas de retard, +5 si le chapitre n'a pas été vu.
- Un démarrage tardif ne crée aucune dette : rien n'est compté avant le premier jour réellement commencé.
- Une journée commencée garde sa composition.
- Lyon : quand la date et l'ouvrage sont saisis, une lecture est répartie sur les jours actifs restants. Elle remplace un bloc secondaire par jour, et l'arbitrage est affiché.

**Rappels**
- Les rappels reviennent à J+1, J+3, J+7, J+14 et J+30 (jours civils) ; ceux qui tomberaient un dimanche passent au lundi.
- Dans le bloc de 20 min : les erreurs d'abord, puis les rappels les plus anciens.

**Reprises et annales**
- Un sujet déjà traité est toujours signalé comme une reprise.
- Les annales utilisées sont notées par épreuve, et une réutilisation est signalée.
- Les lacunes de contenu sont affichées dans l'onglet Calendrier.

**Voies retirées et langue**
- IRA, DGFiP, INSP, magistratures et INSEE sont retirés du planning, y compris au niveau des ateliers des anciennes semaines (2 ateliers concernés).
- Les 3 ateliers d'oral sont mis en réserve.
- Insee reste une source statistique.
- Les exercices sont en anglais par défaut ; rien n'est présumé sur la majeure ni sur la langue.

L'enchaînement des 28 journées S02–S05 reste disponible : Réglages → « 28 journées à la suite ».

## Discussion avec ChatGPT (tous les chapitres)

- Après chaque sujet (et à la fin de chaque séance hors lot), deux boutons sont proposés : « Discuter du chapitre avec ChatGPT » et « Plus tard ».
- La consigne est prévisualisée avant d'être copiée :
  - pour les 21 chapitres et les 2 examens blancs du lot, c'est celle du dossier ;
  - pour les autres chapitres, le même gabarit est généré localement à partir du titre, du cours, du sujet et des sources, jamais du corrigé.
- L'option « joindre une copie anonymisée » est décochée par défaut. Elle masque les e-mails, téléphones et liens.
- La copie ne se fait que sur action explicite. Si le navigateur refuse le presse-papiers, le texte est sélectionné à la place.
- Un lien séparé ouvre https://chatgpt.com/, sans aucune donnée dans l'adresse.
- Au retour, une saisie facultative permet de noter les notions fragiles dans le carnet d'erreurs. Le clic ne vaut jamais réussite.

## Données

- La version des données passe de 8 à 9. Une sauvegarde automatique est faite avant la migration.
- Rien n'est supprimé : cours, exercices, résultats, partiels, cartes et semaine 1 sont conservés.
- Le nouvel état (`guided.cal`, `parcours`, `convocations`, `dateOverrides`, `lyon`, `annalesUsed`) est inclus dans la sauvegarde complète. Une ancienne sauvegarde se restaure, avec des valeurs vides par défaut.

## Vérifications réellement faites

| Vérification | Résultat |
|---|---|
| `npm run content` | comptages imposés vérifiés, second import identique |
| `npx tsc -b` | OK |
| `npx vitest run` | 166 tests passés, dont 25 nouveaux (`tests/ecrits.test.ts`) |
| Tests navigateur Chromium | `scripts/e2e-ecrits.cjs` : 39 contrôles OK. `e2e-journee`, `e2e-smoke` et `e2e-masters` OK |
| Rechargement hors ligne après une première visite (Chromium) | OK |
| Largeurs 320 à 1440 px | pas de défilement horizontal |
| Requêtes vers un service tiers | 0 |
| Erreurs JavaScript | 0 |
| Chronomètre | le temps est enregistré quand l'appli passe en arrière-plan ; après rechargement, le bloc reprend avec le temps conservé, et la veille n'est pas comptée (test simulé dans Chromium) |

## Non vérifié

- Safari sur iPad et iPhone réels, Safari sur ordinateur, mode avion réel, VoiceOver.
- Validité actuelle des liens et des dates officielles : le réseau du poste de travail ne permet pas de les contrôler. Les dates sont celles du fichier, à vérifier sur chaque notice.

Cette préparation n'est pas complète. Les 596 h sont une capacité de travail, pas autant de cours neufs. Les écrits INET et Banque de France reposent en grande partie sur des annales officielles externes, que l'application ne stocke pas.

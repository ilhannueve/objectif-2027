# Intégration des semaines 2 à 5 (cahier « Cap Prépa S02–S05 »)

Date : 27/12/2026. Source unique : `pack.json` v1.0 (copié dans `content-src/s02s05/`). Les fichiers `compat/*` n'ont servi qu'à vérifier la correspondance : aucun second import. `planning.csv` n'est pas importé : ses dates sont indicatives et l'ordre est déjà celui du pack. Le PDF n'est pas intégré tel quel. Seul son « mode d'emploi » a été repris : découpage de chaque bloc et grille de copie en quatre questions.

## Contenus intégrés (contrôlés à chaque `npm run content`)

| Élément | Attendu | Intégré |
|---|---|---|
| Cours (journées) | 28 | 28 séances `CP27-B01` … `CP27-M04`, 240 min chacune |
| QCM | 56 | 56, mélangés de façon déterministe. La bonne réponse est réindexée et chaque explication reste appariée à son choix. |
| Textes à trous | 28 | 28, variantes acceptées. Espaces, apostrophes, accents et casse sont normalisés. |
| Productions | 28 | 28 réponses rédigées, corrigé affiché après l'enregistrement + grille d'autoévaluation |
| Ateliers | 56 | 56 (blocs de 60 et 45 min), avec le contexte du cours et de l'atelier précédent |
| Variantes | 28 | 28 « applications nouvelles » (bloc de 30 min) |
| Cartes | 84 | 84, dont 28 marquées comme reprenant le trou : ce sont des rappels, pas des preuves |
| Cas | 4 | 4 cas (3 pièces, barème indicatif), un par semaine |
| Références | 45 | 45 liens officiels, ouverts seulement sur action |

Simulation d'import (`chatgpt/PREPA_S02_S05_SIMULATION.json`) :
- 28 ajouts, 0 collision d'identifiant ;
- 5 ressemblances textuelles avec l'existant. Ce sont des cartes proches de cartes de révision déjà présentes. Elles sont conservées parce que leurs identifiants sont distincts.

Un second passage n'ajoute rien : le même `packId` remplace l'ancien.

## Fonctionnement (« Ma journée », barre du bas et accueil)
- **Journée choisie par l'application.** Elle suit l'ordre du cahier, une journée par jour de travail. Le programme commence le lendemain de la fin de la semaine 1, sinon aujourd'hui. La date est réglable.
- **Blocs.** Cinq blocs de 90, 60, 45, 30 et 15 min, sept jours sur sept, modifiables. Le total est plafonné à 240 min et les pauses ne sont pas comptées.
- **Reprise.** L'application reprend le bloc en cours et son minuteur. Une journée finie n'est jamais resservie comme nouvelle. Quand les 28 journées sont faites, elle annonce la fin du module.
- **Rappels espacés.** Le bloc de 15 min puise d'abord dans les erreurs, puis dans les cartes dues, puis dans les 3 cartes du jour, sans dépasser le temps du bloc. Le rythme est J+1, J+3, J+7 puis J+14. Après une erreur, la question revient à J+1.
- **Erreurs suivies.** Les QCM ou trous ratés ou non tentés reviennent à J+1. Une production autoévaluée sous 6/8, ou non évaluée, donne une réécriture à J+1.
- **Échéances.** Les repères transmis servent à ordonner les rappels par parcours. Ils ne changent pas l'ordre des cours : Banque de France d'abord tant que son échéance est la plus proche.
- **Cas de la semaine.** Il remplace une fois par semaine le bloc de 60 min, sans ajouter de temps. L'atelier remplacé passe en réserve et le corrigé reste caché jusqu'à la remise. Les cas sont présentés comme des créations pédagogiques, pas comme des annales.
- **Document manquant.** Quand une consigne suppose un document en ligne, l'atelier peut être reporté en réserve. Il est alors compté comme « reporté », pas comme réussi.
- **Lecture ≠ maîtrise.** Un cours passe à « Consolidé » seulement si trois conditions sont réunies :
  - QCM et trou justes ;
  - copie autoévaluée à au moins 6/8 ;
  - un rappel indépendant réussi à J+7 ou plus.

  Deux QCM ne suffisent pas et aucun pourcentage de couverture du programme n'est calculé.
- **Comptage du temps.** Le temps est imputé aux objectifs existants : Banque de France (dossier, économie, anglais, aptitude) et INET. Deux objectifs de suivi sont ajoutés, sans répartition horaire : « Sciences Po Lyon, Lille et Aix » et « Autres voies ».

## Données et sauvegardes
- **Migration v8 additive.** Elle ajoute deux objectifs et un état `guided` vide. Une sauvegarde automatique est faite avant, comme pour les migrations précédentes.
- **Rien n'est modifié.** Semaine 1, partiels, cours, notes, calendrier et résultats restent intacts.
- **Sauvegarde et restauration.** L'export inclut l'état des journées guidées. Une ancienne sauvegarde se restaure avec un état vide.
- **Fonctionnement local.** Aucun appel réseau, aucune IA, aucune synchronisation.

## Fichiers
- **Nouveaux :**
  - `src/core/prepa.ts` : validateur, adaptateur, simulation d'import ;
  - `src/core/guided.ts` : moteur de planning et de rappels ;
  - `src/pages/Journee.tsx` : interface ;
  - `content-src/s02s05/` : source et repères ;
  - `chatgpt/PREPA_S02_S05*.json` : fichiers générés ;
  - `tests/prepa.test.ts` ;
  - `scripts/e2e-journee.cjs`.
- **Modifiés :**
  - `src/core/schema.ts` (état guidé), `goals.ts` (migration v8), `defaults.ts` ;
  - `src/content/index.ts`, `scripts/build-content.ts` ;
  - `src/App.tsx`, `Layout.tsx` (« Ma journée » dans la barre du bas ; « Matières » passe dans « Plus »), `Dashboard.tsx` ;
  - exemple de progression, test de version de données.

## Tests réellement exécutés
- **Vérifications de base :** `npx tsc -b` OK, `npm run build` OK.
- **`npx vitest run` : 141 tests réussis, dont 22 nouveaux.** Ils couvrent :
  - les comptes ;
  - le mélange des QCM et la correction après permutation ;
  - les variantes de trous ;
  - le lien S03 → S01 ;
  - les collisions ;
  - le double import ;
  - la migration sur une copie ;
  - l'export et la restauration ;
  - la date de début, la reprise, la fin du module et les jours de repos ;
  - le plafond de 240 min ;
  - le cas et la réserve ;
  - J+1, J+3, J+7, J+14 et le retour à J+1 ;
  - le remplissage du bloc de 15 min ;
  - la consolidation.
- **`scripts/e2e-journee.cjs` (Chromium, horloge fixée) : 30 vérifications réussies.** Elles couvrent :
  - l'accueil et la journée proposée ;
  - le QCM et le trou ;
  - le minuteur, la pause et la reprise après rechargement ;
  - le cas et la réserve ;
  - les rappels et le lendemain ;
  - les 45 liens ;
  - le plafond de 240 min ;
  - le rechargement hors ligne après une première visite ;
  - les largeurs 320, 390, 820, 1180 et 1440 sans défilement horizontal ;
  - l'absence de requête tierce et d'erreur JavaScript.
- **Non-régression :** `e2e-smoke` et `e2e-masters` relancés, réussis.

## Non testé ou restant à compléter
- Aucun test sur iPad ou iPhone réel, ni Safari, VoiceOver, zoom 200 % ou clavier virtuel.
- Les 45 liens et les 6 repères de dates n'ont pas été revérifiés depuis cet environnement : réseau limité. Ils sont marqués « à vérifier ».
- Ce lot est un complément ciblé. Restent à prévoir :
  - des séries de difficulté croissante (étude de dossier Banque de France, anglais) ;
  - des compositions et notes INET en durée réelle ;
  - l'ouvrage Lyon 2027 après publication et les majeures de Lille et Aix ;
  - des tests complets et des oraux ;
  - les autres voies : magistratures, douanes, DGCCRF, santé, travail.
- Montpellier et Toulouse restent deux études de cas. Aucune éligibilité n'est déduite des diplômes.

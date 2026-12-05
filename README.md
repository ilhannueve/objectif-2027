# Objectif 2027 — Prépa personnelle INET & Banque de France

Plateforme personnelle de préparation, installable sur iPad, iPhone et ordinateur (PWA) :

1. **Partiels universitaires de décembre 2026** (priorité absolue du 5 au 17 décembre) ;
2. **Cadre de la Banque de France** (objectif principal, priorité calendaire jusqu’à l’écrit — date de travail : 20 mars 2027, à confirmer) ;
3. **Administrateur territorial — INET** (objectif principal, progression parallèle puis montée en puissance) ;
4. économie et géopolitique (méthode de classe préparatoire ECG), anglais, **darija marocain** (matière personnelle).

Aucun abonnement, aucune API d’intelligence artificielle, aucun hébergement payant. Les données restent sur l’appareil. ChatGPT sert de professeur **à côté** de l’application : on lui envoie des exports, il renvoie des fichiers JSON/CSV que l’on importe.

## Fonctionnalités (v0.2)

| Domaine | Ce qui est disponible |
|---|---|
| Planning dynamique | Objectifs en heures avec échéances (partiels : volume calculé matière par matière, Banque de France 105 h en 5 blocs, INET 25 h puis 100 h, darija hors capacité). Capacité de 2 h/jour, 5 jours par semaine, et disponibilités exceptionnelles datées. Recalcul automatique à chaque minute travaillée : l’avance rapproche les séances, le retard les reporte, rien n’est supprimé. Priorité aux échéances les plus proches, rotation des matières, alerte de charge irréaliste avec proposition de réorganisation (à valider). Vues : planning actualisé, planning initial, historique, objectifs, disponibilités. Avance ou retard par rapport au planning initial |
| Partiels | Planning dédié, calculé à partir d’aujourd’hui jusqu’au dernier examen, selon la date et l’heure de chaque épreuve. Volume recommandé par matière : 1 h + 1 h 15 par heure d’épreuve écrite, 1 h 30 par oral, modifiable. Temps disponible réel jour par jour (2 h en semaine, week-ends activables, heures supplémentaires). Aucune révision pendant une épreuve ni après l’examen d’une matière ; révision finale de 60 min le matin d’un examen de l’après-midi ou entre deux épreuves. Séances de 2 h maximum avec matière, chapitre (tiré de vos chapitres), type d’exercice, durée et moment. Manque d’heures affiché avec des options chiffrées, appliquées seulement si vous les validez. Prévu, réalisé, restant, planifié, progression et priorité par matière. Recalcul après chaque séance et chaque examen ; historique des matières non révisées |
| Tableau de bord | Partiels en tête pendant la période, puis INET et Banque de France côte à côte. Planning du jour, temps travaillé, avance/retard, points faibles, scores, échéances, reprise. Sections masquables (« Personnaliser ») |
| Chronomètre | Unique (pas de double comptage), imputé à un objectif et à un type d’activité (cours, exercices, mémorisation, révision, examen blanc, rédaction). Statistiques par page, séance, matière, objectif, activité, jour, semaine, mois et total. Pause automatique en arrière-plan, correction manuelle |
| Matières | Structure modulaire : matières → chapitres → sous-chapitres → notions, avec séances, cours/fiches, QCM, flashcards, ressources, PDF, dossiers. Nouvelles matières : institutions politiques, fonction publique, économie internationale, géopolitique, culture financière, étude de dossier, tests d’aptitude, darija |
| Entraînement | Sessions de QCM tirées au hasard dans toute la banque (les questions ratées reviennent plus souvent), filtres par matière, chapitre, notion, difficulté et type, correction immédiate ou examen blanc, points et score. Flashcards à répétition espacée (J+1 → J+60) : ordre aléatoire, cartes difficiles prioritaires et réinjectées dans la session |
| Tests d’aptitude | Générateurs sans limite : calcul mental, pourcentages, proportions, suites, déductions, raisonnement verbal, suites de formes, matrices. Mode chronométré, corrections immédiates ou en fin de test, points, historique, erreurs récurrentes par type. Il s’agit d’un entraînement inspiré des tests usuels, et non d’une reproduction des tests officiels |
| Lacunes | Analyse fondée sur les réponses enregistrées uniquement. Distinction entre erreur ponctuelle et difficulté persistante (au moins 3 erreurs sur 2 jours avec moins de 60 % de réussite, ou 2 erreurs sur les 3 dernières tentatives). Résultats par chapitre et par type d’exercice, questions souvent ratées, progression hebdomadaire, exercices ciblés en un clic |
| Rédactions | QRC, dissertations, notes de synthèse, cas pratiques, synthèses et études de dossier. Chronomètre, temps imparti, nombre de mots et de lignes, sauvegarde automatique, versions, export. Enregistrement des corrections faites avec ChatGPT : note sur 20, commentaires, erreurs, points à améliorer, corrigé modèle, date. Aucune correction n’est simulée |
| Dossiers d’actualité | Dossiers datés en 14 parties (introduction → exercices). Exemple fourni : la politique monétaire de la BCE (2021-2025, à actualiser) |
| Bibliothèque | Ajout, modification et suppression sans code : cours et fiches (Markdown), QCM, flashcards, ressources, PDF, dossiers, matières et chapitres. Import CSV (QCM, flashcards, ressources) et JSON. Les contenus intégrés supprimés sont seulement masqués, donc restaurables |
| Calendrier | INET et Banque de France : conditions, diplômes, programme, dates, statuts (confirmée, prévisionnelle, non publiée ; inscription à venir, ouverte ou clôturée), date de vérification, liens officiels, rappels à 45 jours, dates modifiables. Examens universitaires affichés à part |
| Ressources | 27 ressources officielles et gratuites classées (indispensables, complémentaires, approfondissement, actualités), toutes modifiables |
| Sauvegardes | Sauvegarde automatique locale avant chaque migration, import, restauration ou réinitialisation (8 conservées). Export complet (progression, planning, rédactions, bibliothèque et PDF) vers Fichiers / iCloud Drive. Restauration par fusion ou remplacement. Migration des données v0.1 sans perte |
| Cours intégrés | Semaine 1 (12 séances) ; socle 2027 : statut de la fonction publique, méthode de la note de synthèse, étude de dossier (lire, sélectionner, chiffrer), monnaie et politique monétaire, darija 1 (saluer, se présenter) et darija 2 (café, marché) |

## Installation sur iPad, iPhone ou ordinateur

1. **Déploiement gratuit sur Cloudflare Pages** (dans Safari, sur dash.cloudflare.com) : menu Workers & Pages → Créer → Pages → Connecter à Git, puis choisir le dépôt `objectif-2027`. Réglages :
   - branche de production : `main` ;
   - commande de build : `npm run build` ;
   - dossier de sortie : `dist` ;
   - variable `NODE_VERSION` = `22`.
2. **Installation** : ouvrez l’adresse `https://….pages.dev` dans Safari, puis Partager → **Sur l’écran d’accueil**.
3. **Sauvegarde hebdomadaire** : onglet ChatGPT → Exporter une sauvegarde → Enregistrer dans Fichiers → iCloud Drive.

Une mise à jour du site ne touche jamais les données de l’appareil. Lors du premier lancement d’une nouvelle version, les données sont migrées automatiquement, après une sauvegarde locale.

## Travailler avec ChatGPT (sans API)

- **Nouveaux cours** : onglet ChatGPT → « Demander la semaine suivante ». Joignez `PEDAGOGICAL_FORMAT.md`, `CONTENT_SCHEMA.json` et `CURRICULUM.json`, puis importez le JSON renvoyé.
- **QCM, flashcards, ressources** : demandez un CSV (modèles dans Bibliothèque → Import) ou un JSON `library` (`LIBRARY_SCHEMA.json`).
- **Partiels** : page Partiels → « Faire créer des QCM » à partir de votre propre cours.
- **Corrections** : Rédactions → « Envoyer à ChatGPT pour correction » → collez le bloc JSON de correction renvoyé.

## Confidentialité et sécurité

- Les données personnelles (réponses, rédactions, temps, PDF) restent dans le stockage local de l’appareil (IndexedDB). Elles ne sont envoyées nulle part.
- Le dépôt GitHub ne contient que le code et les contenus pédagogiques, sans clé API ni donnée personnelle.
- Ne publiez jamais vos fichiers de sauvegarde dans le dépôt.

## Développement

```bash
npm install
npm run content   # compile content-src → chatgpt/*.json (validation stricte)
npm run dev       # serveur de développement
npm test          # 55 tests unitaires
npm run build     # build de production
npm run e2e       # scénario navigateur (après `npx vite preview --port 4173`)
```

Architecture : `src/core` (logique pure : schémas zod, planificateur, entraînement, lacunes, générateurs d’aptitude, bibliothèque, migration), `src/pages` (écrans), `content-src` (sources des contenus), `chatgpt` (fichiers générés pour ChatGPT), `tests`.

## Avertissements

- **Banque de France** : la structure en quatre blocs et la date du 20 mars 2027 viennent de vos informations. Le site officiel de recrutement n’a pas pu être consulté depuis l’environnement de développement. D’après des sources de préparation, la session 2026 du concours « Cadre » avait ses écrits en septembre. À vérifier impérativement.
- **INET** : les dates 2027 proviennent du calendrier prévisionnel de l’INET (non lu directement) et sont à confirmer.
- Les contenus sont marqués « provisoires ». Les chiffres clés sont signalés « à vérifier » : contrôlez-les sur l’INSEE, Légifrance, la BCE et la Banque de France.

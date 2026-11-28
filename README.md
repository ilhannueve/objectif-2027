# Objectif 2027 — Cahier interactif public & privé

Application web installable (PWA) de préparation aux **concours de la fonction publique** (INET en priorité, INSP, EHESP, inspection du travail, magistratures administrative et financière, assemblées, administration pénitentiaire…) et aux **examens d’admission** (TAGE MAGE, Score IAE Message, TOEIC, admissions parallèles, masters, IAE).

Conçue pour être utilisée **uniquement depuis un iPad**, sans ordinateur, sans abonnement supplémentaire et sans API payante. ChatGPT joue le rôle de professeur : il génère les cours (fichiers JSON importables) et analyse les résultats exportés.

## Fonctionnalités

| Domaine | Ce qui est disponible |
|---|---|
| Cours | Lecteur page par page, durée estimée par page, schémas (frises, cartes mentales, pyramides, flux, graphiques), encadrés « Au concours » et « En situation professionnelle », sources |
| Semaine 1 | 12 séances complètes (9 h 30) : économie, TAGE MAGE, droit public, anglais ×2, finances publiques, logique, collectivités, Score IAE Message, culture générale, méthodologie, révision cumulative — 105 pages, 166 exercices |
| Exercices | QCM unique/multiple, vrai/faux, textes à trous, associations, classements, calcul, réponses rédigées (dissertation, note de synthèse, note opérationnelle, simulation), cartes de mémorisation, examens blancs chronométrés. Corrigés expliqués, jamais affichés avant la tentative |
| Chronomètres | Un seul chronomètre actif (pas de double comptage), par page / séance / matière / jour / semaine / mois / total, pause automatique en arrière-plan, sauvegarde toutes les 20 s, correction manuelle, travail libre, comparaison prévu/réel |
| Progression libre | Séances illimitées, avance sur les jours et semaines suivants, objectifs de temps au-delà de 100 %, reprise à la dernière page, prérequis pédagogiques (contournables), aucune remise à zéro |
| Planning | Semaine type entièrement modifiable, modes minimum / normal / intensif, projection automatique sur 14 jours, historique |
| Suivi | Tableau de bord, progression par matière, chapitre, concours public et examen privé, notions maîtrisées / fragiles / non comprises, niveaux 0 à 3, révisions espacées J+1/J+3/J+7/J+15/J+30, carnet d’erreurs |
| Carnets | Banques d’auteurs, de jurisprudences, de chiffres clés, d’arguments et glossaire, générées depuis les cours |
| ChatGPT | « Demander à mon professeur » sur chaque page et chaque exercice, « Faire analyser ma séance », bilans hebdomadaires/mensuels, import JSON (plusieurs séances ou semaines), export JSON de la progression, fichiers de référence téléchargeables |
| Calendrier | Concours et examens, dates estimées / confirmées, jours restants, liens officiels, statut de candidature, mises à jour importables |
| Technique | React + TypeScript + Vite + Tailwind, IndexedDB, service worker (hors connexion), mode clair/sombre, taille de texte réglable, optimisé iPad portrait et paysage |

## Confidentialité

- Vos réponses, résultats et temps restent **sur votre iPad** (IndexedDB). Rien n’est envoyé sur Internet.
- Le dépôt GitHub ne contient **aucune donnée personnelle** : seulement le code et les cours.
- Les sauvegardes que vous exportez (fichiers `objectif2027-*.json`) sont personnelles : rangez-les dans iCloud Drive, **ne les ajoutez jamais au dépôt**.

## Installation sur iPad (sans ordinateur)

### Étape 1 — Mettre le code sur la branche principale
Le code est développé sur la branche `claude/objectif-2027-cahier-8uxgq4`. Deux possibilités :
- demander à Claude de créer une *pull request*, puis la fusionner dans `main` depuis l’app GitHub ou github.com sur Safari ;
- ou, à l’étape 2, choisir directement cette branche comme branche de production.

### Étape 2 — Déployer gratuitement sur Cloudflare Pages (dans Safari)
1. Ouvrez **dash.cloudflare.com** dans Safari et créez un compte gratuit (offre Free, aucune carte bancaire requise pour Pages).
2. Menu **Workers & Pages** → **Créer** → onglet **Pages** → **Connecter à Git**.
3. Autorisez l’application Cloudflare sur GitHub en ne sélectionnant **que** le dépôt `objectif-2027` (il reste privé).
4. Choisissez le dépôt, puis :
   - Branche de production : `main` (ou la branche de développement) ;
   - Préréglage de framework : **Vite** (ou « Aucun ») ;
   - Commande de build : `npm run build` ;
   - Répertoire de sortie : `dist` ;
   - Variable d’environnement (facultative) : `NODE_VERSION` = `22`.
5. **Enregistrer et déployer**. Après 1 à 2 minutes, Cloudflare affiche une adresse du type `https://objectif-2027.pages.dev`.

Chaque nouveau commit sur la branche de production redéploie automatiquement l’application ; l’app propose alors « Mettre à jour ».

> L’adresse `pages.dev` est publique mais ne contient que le code et les cours (vos données restent sur l’iPad). Pour la protéger quand même, Cloudflare Zero Trust (offre gratuite) permet d’ajouter une connexion par e-mail via **Cloudflare Access** : facultatif.

### Étape 3 — Installer l’application sur l’écran d’accueil
1. Ouvrez l’adresse `https://….pages.dev` dans **Safari** (obligatoire pour l’installation).
2. Touchez le bouton **Partager** (carré avec flèche) → **Sur l’écran d’accueil** → **Ajouter**.
3. Lancez « Objectif 2027 » depuis l’icône : l’application s’ouvre en plein écran.
4. Attendez le message « Prêt à fonctionner hors connexion » : l’app fonctionne ensuite sans réseau.

### Étape 4 — Sauvegarder régulièrement
Onglet **ChatGPT** → **Exporter une sauvegarde** → **Enregistrer dans Fichiers** → **iCloud Drive**. Safari peut effacer les données d’un site inutilisé pendant plusieurs semaines : une sauvegarde hebdomadaire est fortement recommandée. Restauration : onglet ChatGPT → coller ou choisir le fichier → **Fusionner** (ou **Remplacer**).

## Travailler avec ChatGPT

1. Onglet **ChatGPT** de l’app → section « Fichiers à fournir à ChatGPT » → enregistrez ou copiez `PEDAGOGICAL_FORMAT.md`, `CONTENT_SCHEMA.json`, `CURRICULUM.json`, `CONTENT_EXAMPLE.json` (et `WEEK_01.json` pour qu’il vérifie et améliore les premiers cours).
2. Dans ChatGPT : joignez ces fichiers et collez le message obtenu via **« Demander la semaine suivante »**.
3. Copiez le JSON renvoyé, revenez dans l’app → **Importer** → collez → **Importer**. Vos résultats précédents sont conservés.
4. Après chaque séance : **Faire analyser ma séance** → collez dans ChatGPT.

## Structure du dépôt

```
chatgpt/            Fichiers de référence pour ChatGPT (générés, sauf PEDAGOGICAL_FORMAT.md)
  CONTENT_SCHEMA.json  CONTENT_EXAMPLE.json  PROGRESS_SCHEMA.json  PROGRESS_EXAMPLE.json
  CURRICULUM.json  WEEK_01.json  CALENDAR.json  PEDAGOGICAL_FORMAT.md
content-src/        Sources TypeScript des cours, du référentiel et du calendrier
scripts/            build-content.ts (génère chatgpt/*.json et valide), e2e-smoke.cjs
src/core/           Logique pure : schémas (zod), chronomètre, planning, révisions, correction, import/export
src/pages/          Écrans de l’application
tests/              Tests automatisés (Vitest)
```

## Développement (pour Claude ou un futur développeur)

```bash
npm install
npm run content   # compile content-src → chatgpt/*.json (validation stricte)
npm run dev       # serveur de développement
npm test          # tests unitaires (29)
npm run build     # build de production (dist/)
npm run e2e       # scénario navigateur (après `npx vite preview --port 4173`)
```

Les schémas JSON (`CONTENT_SCHEMA.json`, `PROGRESS_SCHEMA.json`) sont générés à partir de `src/core/schema.ts` : modifier le schéma à cet endroit uniquement.

## Avertissements

- Les cours de la semaine 1 sont des **contenus provisoires** rédigés à partir de connaissances académiques établies ; les chiffres clés et certaines références sont marqués « à vérifier ». Faites-les contrôler par ChatGPT et vérifiez-les sur Légifrance, l’INSEE et les sites officiels.
- Les **conditions d’admission et calendriers** doivent toujours être vérifiés sur les sites officiels (INET/CNFPT, INSP, EHESP, TAGE MAGE, Score IAE-Message, ETS Global, Mon Master).

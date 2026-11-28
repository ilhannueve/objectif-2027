# Feuille de route — Objectif 2027

## Version 0.1 (novembre 2026) — livrée

- [x] Phase 1 — Architecture PWA (React, TypeScript, Vite, Tailwind), navigation iPad portrait/paysage, tableau de bord, lecteur de cours page par page, mode clair/sombre, taille de texte.
- [x] Phase 2 — Exercices interactifs (8 types + examens blancs), chronomètres (page, séance, matière, jour, semaine, mois, total ; pause en arrière-plan ; correction manuelle), progression et niveaux de maîtrise, révisions espacées, planning dynamique, sauvegardes automatiques (IndexedDB).
- [x] Phase 3 — Import/export JSON (cours, calendrier, progression, sauvegarde complète), « Demander à mon professeur », « Faire analyser ma séance », bilans, calendrier des concours.
- [x] Phase 4 — 12 séances complètes de la semaine 1 (105 pages, 166 exercices, 9 h 30).
- [x] Phase 5 — Hors connexion (service worker), 29 tests unitaires, scénario de bout en bout, configuration Cloudflare Pages.

## Limites connues de la v0.1

- Les **exercices d’écoute TOEIC** (Listening) ne disposent pas encore d’audio : prévoir des scripts lus par la synthèse vocale de l’iPad (Web Speech API, gratuite) ou des liens vers les ressources officielles.
- Les **graphiques à compléter** ne sont pas encore un type d’exercice dédié (contournement : QCM ou calcul sur un graphique affiché).
- Le chronomètre ne détecte pas l’inactivité **à l’intérieur** de l’application (seulement le passage en arrière-plan) ; une période sans interaction n’est pas déduite automatiquement. Correction manuelle possible dans Chronos.
- Les dates du calendrier sont pour la plupart « non publiées » : à compléter par des mises à jour importables vérifiées.
- Pas de synchronisation entre appareils (choix volontaire de la v1 : données uniquement sur l’iPad).
- Safari peut purger les données d’un site non utilisé : exporter une sauvegarde chaque semaine.

## Prochaines étapes proposées

1. **Semaine 2 et suivantes** générées par ChatGPT à partir des résultats (aucune semaine pré-générée).
2. Vérification des cours de la semaine 1 par ChatGPT (chiffres clés INSEE à actualiser, références juridiques à contrôler) puis passage en `status: "verifie"`.
3. Exercice « graphique à compléter » (placer des points / lire une courbe).
4. Lecture audio des textes anglais (synthèse vocale) pour s’entraîner au Listening.
5. Simulations de métiers enrichies (journée type d’un DGS, d’un directeur d’hôpital, d’un inspecteur du travail).
6. Annales et rapports de jury : fiches de synthèse par concours (après lecture des sources officielles).
7. Rappels d’échéances : export `.ics` des dates du calendrier vers l’app Calendrier de l’iPad.
8. Statistiques avancées : courbe d’oubli personnelle, heures par concours visé.

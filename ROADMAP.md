# Feuille de route — Objectif 2027

## v0.2 (5 décembre 2026) — livrée

Les 15 phases du cahier des charges intégral, en première version fonctionnelle :

- [x] 1. Examen du projet existant et préservation des données (migration v0.1 → v0.2 testée, sauvegarde automatique préalable)
- [x] 2. Architecture et design (navigation latérale groupée, onglets sur iPad portrait et iPhone)
- [x] 3. Tableau de bord (partiels en tête, puis INET et Banque de France côte à côte ; sections masquables)
- [x] 4. Calendrier des partiels (11 épreuves, horaires manquants modifiables)
- [x] 5. Planning dynamique de 2 h par jour (objectifs, échéances, report, avance, charge irréaliste, trois vues)
- [x] 6. Chronomètre imputé à un objectif et à un type d’activité
- [x] 7. Matières, chapitres, sous-chapitres, cours, fiches, PDF
- [x] 8. QCM aléatoires avec points, flashcards à répétition espacée
- [x] 9. Identification des lacunes (règles explicites, sans IA)
- [x] 10. Préparations INET et Banque de France (pages dédiées, blocs horaires)
- [x] 11. Tests d’aptitude générés, méthode d’étude de dossier, anglais
- [x] 12. Géopolitique (structure), économie, dossiers d’actualité
- [x] 13. Darija marocain (2 leçons orales)
- [x] 14. Calendrier des concours modifiable, ressources officielles
- [x] 15. Sauvegarde, sécurité, 55 tests unitaires et scénario de bout en bout (20 vérifications)

## À compléter (contenus)

- **Partiels** : vos propres QCM et fiches, générés par ChatGPT à partir de vos cours (aucun syllabus universitaire n’est connu de l’application).
- **Banque de France** : intégrer l’avis de concours officiel (épreuves, durées, barèmes, date réelle), les annales et exemples de tests officiels ; poursuivre la progression de l’étude de dossier (plan et rédaction, documents en anglais, examens blancs de 3 h).
- **INET** : séances des matières encore vides (institutions politiques, fonction publique avancée, management public, politiques publiques, Union européenne).
- **Géopolitique** : les chapitres sont structurés mais sans cours ; à produire selon la méthode ECG (cartes, chronologies, études de cas).
- **Anglais** : articles de presse économique, traduction, compréhension orale (ressources gratuites à ajouter).
- **Darija** : leçons famille, déplacements, expressions, conversations informelles.

## Limites connues

- Pas d’audio intégré : la lecture du darija passe par la voix arabe de l’appareil (prononciation de l’arabe standard, donc approximative pour le darija).
- Pas de cartes géographiques interactives (prévoir des images ou des PDF dans la bibliothèque).
- Les rappels d’échéance s’affichent dans l’application, sans notification système.
- Le chronomètre ne détecte pas l’inactivité à l’intérieur de l’application. Correction possible dans Chronos.
- Les données ne sont pas synchronisées entre appareils : passez par une sauvegarde puis une restauration.

## Pistes

1. Export `.ics` des échéances vers l’app Calendrier.
2. Exercices « graphique à compléter » pour l’étude de dossier.
3. Notes de cours personnelles attachées à chaque page.
4. Statistiques de rédaction (évolution des notes sur 20 par type d’épreuve).

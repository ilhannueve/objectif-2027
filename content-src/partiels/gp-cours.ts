import { session, page, h, p, ul, ol, def, info, tip, warn, method, table, X, withPageChapters } from '../helpers';
import type { Session } from '../../src/core/schema';

/** Gestion publique — notes du cours de B. Charbonnier (document fourni). Les exercices rejoignent les chapitres du cours p-gp. */
const CH = {
  m: 'Méthode de la QRC',
  t1: 'Thème 1 — Le millefeuille territorial',
  t2: 'Thème 2 — Les cycles budgétaires',
  t3: 'Thème 3 — Les ratios financiers',
  t4: 'Thème 4 — Le PPI : plan pluriannuel d’investissement',
};

const raw = session({
  id: 'p-gp-cours',
  week: 1,
  day: 5,
  order: 2,
  optional: true,
  subject: 'gestion-publique',
  goal: 'partiel-gp',
  title: 'Gestion publique — le cours de l’enseignant (B. Charbonnier)',
  summary: 'Millefeuille territorial, cycle budgétaire (DOB, vote, compte administratif, règle d’or, M57), les 11 ratios de l’article R.2313-1 du CGCT et la PPI, avec deux cas pratiques.',
  durationMin: 63,
  status: 'verifie',
  exams: ['partiels'],
  sources: [{ label: 'Cours de gestion publique, B. Charbonnier — notes de cours fournies', kind: 'manuel', verified: true }],
  pages: [
    page('intro', 'Le partiel et la méthode', 'intro', 5, [
      p(`**Partiel** : questions à réponses courtes avec M. Coste (**4 questions**).`),
      method(`Toute présentation doit être structurée : une **introduction avec annonce de plan**, des transitions. Trois types de plans : **chronologique, thématique, mixte**.`, 'Structurer sa réponse'),
      ul(
        'Questions découlant de l’entretien : situation et environnement professionnels, compétences techniques, parcours, motivations, management.',
        'Mises en situation : imprévu / gestion de crise, éthique, conflit.',
        'Questions pêle-mêle sur la fonction publique : actualité, réglementation, statut.',
      ),
      info(`Exemples de questions posées en entretien : un projet dont vous êtes fier, un échec, une crise à gérer, un problème managérial, une question financière (le budget de sa collectivité), un gain de productivité.`),
      X.mcq('gpc-q0', [], 'Quels sont les trois types de plans présentés dans le cours ?', ['Analytique, dialectique, comparatif', 'Chronologique, thématique, mixte', 'Descriptif, critique, prospectif', 'Thèse, antithèse, synthèse'], 1, 'Cours de M. Charbonnier.', 1),
    ]),

    page('ch1', 'Le millefeuille territorial (cours)', 'lesson', 12, [
      p(`**Quatre échelons principaux** : régions, départements, communes, EPCI.`),
      def('Clause générale de compétence', `Capacité d’intervention générale d’une collectivité lorsque deux conditions sont réunies : un **intérêt public local** et une compétence **non attribuée exclusivement par la loi** à une autre personne publique. Supprimée pour les départements et les régions par la **loi NOTRe du 7 août 2015** : seules les communes peuvent s’en prévaloir.`),
      table(['Échelon', 'Compétences principales (selon le cours)'], [
        ['Communes', 'Écoles (bâtiments, personnel non enseignant), état civil, voirie (transférable aux EPCI), urbanisme (PLU, permis de construire), eau et assainissement, culture et sport, action sociale (CCAS), police (arrêtés, policiers municipaux), développement économique, déchets'],
        ['EPCI', 'Réseaux, développement économique (ZAE, pépinières), déchets, eau et assainissement, transports publics, logement, politique de la ville, culture et loisirs, environnement ; SCOT et PLUi'],
        ['Départements', 'Collèges, SDIS, action sociale et solidaire (ASE, APA, handicap, RSA), protection maternelle et infantile, transports'],
      ], 'Qui fait quoi ?'),
      table(['Section', 'Recettes', 'Dépenses'], [
        ['Fonctionnement', 'Impôts (taxe foncière), taxe d’aménagement, droits de mutation, produits des services et du domaine, dotations (DGF…), revenus des immeubles', 'Personnel (60 % : seuil d’alerte), charges à caractère général, autres charges (subventions, indemnités)'],
        ['Investissement', 'Subventions, emprunts, FCTVA', 'Bâtiments, terrains, matériels ; remboursement des emprunts'],
      ], 'Budget communal'),
      p(`Présentation par **fonctions** : 9 fonctions en M57 ; obligatoire pour les communes de plus de **3 500 habitants**. Les départements sont décrits comme un échelon en grande difficulté financière : ils ont perdu leur levier fiscal ; l’État leur reverse une part de TVA.`),
      h('Testez-vous'),
      X.mcq('gpc-q1', [], 'Depuis la loi NOTRe, la clause générale de compétence bénéficie :', ['À toutes les collectivités', 'Aux seules communes', 'Aux régions et départements', 'Aux EPCI'], 1, 'Supprimée pour départements et régions en 2015.', 1),
      X.fill('gpc-f1', [], `La clause générale de compétence suppose un intérêt public [[local]] et une compétence non attribuée [[exclusivement]] par la loi à une autre personne publique.`, 'Cours, séance 1.', 'Complétez'),
      X.match('gpc-m1', [], [['Collèges', 'Départements'], ['Écoles', 'Communes'], ['SCOT et PLUi', 'EPCI'], ['RSA et ASE', 'Départements']], 'Qui est compétent ?', 'Reliez chaque compétence à l’échelon'),
      X.card('gpc-c1', [], 'À partir de quel seuil la présentation du budget par fonction est-elle obligatoire pour une commune ?', 'Plus de 3 500 habitants (9 fonctions en M57).'),
    ]),

    page('ch2', 'Le cycle budgétaire (cours)', 'lesson', 14, [
      ol(
        '**Débat d’orientation budgétaire (DOB)** : obligatoire pour régions, départements, communes de plus de 3 500 habitants et intercommunalités ; au maximum **10 semaines** avant le vote ; précédé du **ROB** (depuis la loi NOTRe) : orientations, engagements pluriannuels, structure et gestion de la dette ; pour les communes de plus de 10 000 habitants, structure des effectifs, dépenses de personnel et durée du travail (1 607 h).',
        '**Vote du budget avant le 15 avril** (transmission au préfet) ; documents communiqués **12 jours** au moins avant la première réunion (M57) ; équilibre réel (suréquilibre autorisé), sincérité, recettes propres couvrant le remboursement en capital des emprunts.',
        '**Compte administratif avant le 30 juin de N+1** ; séparation ordonnateur (maire) / comptable (finances publiques) ; précédé d’une note brève et synthétique (contexte, ressources et charges, épargne brute et nette, endettement, capacité de désendettement, taux d’imposition, ratios, effectifs).',
        '**Étapes facultatives** : budget supplémentaire (reprise et affectation des résultats, restes à réaliser) et décisions modificatives, soumis aux mêmes règles.',
      ),
      warn(`**Règle d’or** : si le déficit du compte administratif atteint **10 % des recettes de fonctionnement** (communes de plus de 20 000 habitants) ou **5 %** dans les autres cas, la **CRC** propose des mesures de redressement. L’équilibre s’apprécie sur le budget principal et les budgets annexes ; les deux sections se compensent ; les restes à réaliser sont pris en compte.`),
      tip(`**Nouveautés** : article 191 de la loi de finances pour 2024 — état annexe « impact du budget pour la transition écologique » (collectivités de plus de 3 500 habitants, dépenses d’investissement). **M57** : l’assemblée peut autoriser l’exécutif à transférer des crédits de chapitre à chapitre dans la limite de **7,5 %** des dépenses réelles de la section, hors dépenses de personnel (fongibilité).`),
      h('Testez-vous'),
      X.order('gpc-o2', [], 'Remettez le cycle budgétaire dans l’ordre.', ['Rapport et débat d’orientation budgétaire', 'Vote du budget primitif', 'Exécution (ordonnateur et comptable)', 'Vote du compte administratif'], 'DOB → budget (15 avril) → exécution → compte administratif (30 juin N+1).'),
      X.num('gpc-n2', [], 'Délai maximal (en semaines) entre le DOB et le vote du budget ?', 10, 'Dix semaines au maximum.', { unit: 'semaines' }),
      X.mcq('gpc-q2', [], 'Le compte administratif doit être voté :', ['Avant le 15 avril de l’année N', 'Avant le 30 juin de l’année N+1', 'Avant le 31 décembre de l’année N', 'Dans les 12 jours du budget'], 1, 'Le budget est voté avant le 15 avril ; le CA avant le 30 juin N+1.'),
      X.fill('gpc-f2', [], `Règle d’or : la CRC intervient si le déficit du compte administratif atteint [[10]] % des recettes de fonctionnement pour les communes de plus de 20 000 habitants, et [[5]] % dans les autres cas. En M57, la fongibilité est limitée à [[7,5|7.5]] % des dépenses réelles de la section.`, 'Cours, séance 2.', 'Complétez'),
      X.card('gpc-c2', [], 'Que doit contenir le ROB ?', 'Orientations budgétaires (fonctionnement et investissement), engagements pluriannuels, structure et gestion de la dette ; + effectifs, dépenses de personnel et durée du travail pour les communes de plus de 10 000 habitants.'),
    ]),

    page('ch3', 'Les ratios de l’article R.2313-1 du CGCT (cours)', 'lesson', 14, [
      p(`**Article L.2313-1 du CGCT** : publicité des budgets ; dans les communes de **3 500 habitants et plus**, les documents budgétaires comportent en annexe des **données synthétiques** sur la situation financière. **Article R.2313-1** : **11 ratios**, dont **6 seulement** obligatoires pour les communes de moins de 10 000 habitants. En vigueur depuis l’exercice 2006 (décret du 27 décembre 2005) ; mêmes ratios pour les départements (R.3313-1).`),
      table(['N°', 'Ratio', 'Ce qu’il mesure'], [
        ['1', 'Dépenses réelles de fonctionnement / population', 'Niveau de service et coût d’exploitation des équipements'],
        ['2', 'Produit des impositions directes / population', 'Pression fiscale et marges de manœuvre'],
        ['3', 'Recettes réelles de fonctionnement / population', 'Complète le ratio 2'],
        ['4', 'Dépenses d’équipement brut / population', 'Effort d’équipement (variable d’une année à l’autre)'],
        ['5', 'Encours de la dette / population', 'Ce que chaque habitant paierait pour rembourser la dette en une fois'],
        ['6', 'DGF / population', 'Poids du concours de l’État'],
      ], 'Les 6 ratios obligatoires (en €/habitant)'),
      table(['N°', 'Ratio (en %)', 'Lecture'], [
        ['7', 'Dépenses de personnel / DRF', 'Coefficient de rigidité ; seuil d’alerte 60 %'],
        ['8', 'Coefficient de mobilisation du potentiel fiscal', 'Produit voté / produit théorique aux taux moyens nationaux'],
        ['9', '(DRF + remboursement du capital) / RRF', 'Marge d’autofinancement courant : > 1, autofinancement insuffisant pour couvrir la dette ; ligne médiane 86 %'],
        ['10', 'Dépenses d’équipement brut / RRF', 'Effort d’équipement rapporté aux ressources ; complète le 4'],
        ['11', 'Encours de la dette / RRF', 'Charge de la dette rapportée à la richesse ; pondère le 5'],
      ], 'Les 5 autres ratios (communes de 10 000 habitants et plus)'),
      p(`**Intérêt** : se comparer aux collectivités de même strate, suivre l’évolution dans le temps, repérer marges et points critiques, éclairer les élus, informer le public, croiser les ratios.`),
      h('Testez-vous'),
      X.num('gpc-n3', [], 'Combien de ratios l’article R.2313-1 prévoit-il au total ?', 11, '11 ratios, dont 6 obligatoires sous 10 000 habitants.'),
      X.match('gpc-m3', [], [['Dépenses de personnel / DRF', 'Rigidité (alerte 60 %)'], ['Encours de dette / population', 'Dette par habitant'], ['DGF / population', 'Concours de l’État'], ['Dépenses d’équipement brut / population', 'Effort d’équipement']], 'Lire un ratio.'),
      X.mcq('gpc-q3', [], 'Un coefficient d’autofinancement courant (ratio 9) supérieur à 1 signifie :', ['Une épargne abondante', 'Que la collectivité ne dégage pas assez d’autofinancement pour couvrir le remboursement de la dette', 'Une fiscalité trop faible', 'Une dette nulle'], 1, 'Plus le ratio est faible, plus la capacité à investir est élevée.'),
      X.tf('gpc-tf3', [], 'Les 11 ratios sont obligatoires pour toutes les communes de plus de 3 500 habitants.', false, 'Seuls 6 le sont sous 10 000 habitants ; les 5 autres s’ajoutent à partir de 10 000.'),
      X.card('gpc-c3', [], 'Épargne brute, épargne nette ?', 'Épargne brute = recettes − dépenses de fonctionnement (CAF) ; épargne nette = épargne brute − remboursement en capital de la dette.'),
    ]),

    page('ch4', 'La programmation pluriannuelle d’investissement (cours)', 'lesson', 10, [
      def('PPI', `Outil de pilotage politique et financier : feuille de route pour les élus et l’administration, qui recense les projets de la mandature et leurs financements ; évolutive ; elle formalise les choix d’investissement à partir de la situation financière et des arbitrages de fonctionnement.`),
      ul(
        'À quoi ça sert : rendre lisible la stratégie, lisser et anticiper les recettes, anticiper les financements, réagir aux aléas — pas de PPI sans projet de mandat et de territoire.',
        'Comment : évaluer les finances (rétrospective, audit), identifier les opérations en cours (AP-CP, RAR), recenser les projets, les phaser selon les priorités, suivre et ajuster (bilan annuel, mi-mandat).',
        'Calendrier : adoptée entre 6 mois et 1 an après l’élection ; elle n’est pas obligatoire.',
        'Formalisme : aucun pour les collectivités ; délibération ou simple communication ; mais la loi NOTRe impose un volet sur les engagements pluriannuels dans le ROB.',
      ),
      table(['Partie', 'Contenu'], [
        ['1. Introduction', 'Rappel de la feuille de route du mandat'],
        ['2. Grands équilibres financiers', 'Hypothèses (RH, fiscalité, tarifs, droits de mutation, dette, transferts), contraintes, recettes ou dépenses exceptionnelles'],
        ['3. Grands projets', 'Programmes thématiques ou généralistes'],
        ['4. Financement', 'Dotations, subventions, FCTVA, cessions ; recours à l’emprunt ?'],
      ], 'Canevas type'),
      h('Testez-vous'),
      X.tf('gpc-tf4', [], 'La PPI est un document obligatoire pour toutes les collectivités.', false, 'Elle n’est pas obligatoire ; la loi NOTRe impose seulement un volet pluriannuel dans le ROB.'),
      X.mcq('gpc-q4', [], 'Selon le cours, une PPI est généralement adoptée :', ['Avant les élections', 'Entre 6 mois et 1 an après l’élection', 'Chaque année avec le budget', 'En fin de mandat'], 1, 'Décisions lourdes, d’où ce délai.', 1),
    ]),

    page('cas', 'Cas pratiques du cours', 'open', 8, [
      X.open('gpc-r1', [], 'Conseiller aux décideurs locaux (CDL), vous êtes sollicité par le nouveau maire élu en mars 2026 : donnez votre point de vue sur l’état des finances de la ville et esquissez une analyse prospective pour le prochain budget, à partir des derniers exercices connus (données : site « Comptes des communes »).', { kind: 'question', minutes: 30, guidance: 'Mobiliser les ratios (épargne brute et nette, capacité de désendettement, rigidité des charges de personnel, effort d’équipement), comparer à la strate, conclure sur les marges de manœuvre.' }),
      X.open('gpc-r2', [], 'CDL, vous rencontrez le président d’une agglomération qui veut dresser le bilan de sa PPI 2019-2026 et savoir s’il peut recourir à l’emprunt pour le prochain mandat, et dans quelle proportion.', { kind: 'question', minutes: 30, guidance: 'Bilan des objectifs ; capacité de désendettement et épargne nette ; hypothèses de recettes ; scénarios d’emprunt soutenables.' }),
    ]),
  ],
});

export const pGpCours: Session = withPageChapters(raw, { intro: CH.m, ch1: CH.t1, ch2: CH.t2, ch3: CH.t3, ch4: CH.t4, cas: CH.m });

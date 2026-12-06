import { session, page, h, p, ul, def, info, tip, warn, table, timeline, X, withPageChapters } from '../helpers';
import type { Session } from '../../src/core/schema';

/** Droit de la fonction publique — notes du cours de l’enseignant (document fourni). Les exercices rejoignent les chapitres du cours p-sfp-m1. */
const CH = {
  a: 'Actualité 2025-2026 et rappel du statut',
  t1: 'Thème 1 — Retraites, pénibilité et usure professionnelle',
  t2: 'Thème 2 — La fonction publique de carrière après la loi du 6 août 2019',
  t3: 'Thème 3 — Les enjeux de la rémunération des agents publics',
};

const raw = session({
  id: 'p-sfp-cours',
  week: 1,
  day: 5,
  order: 3,
  optional: true,
  subject: 'fonction-publique',
  goal: 'partiel-sfp',
  title: 'Statut de la fonction publique — le cours de l’enseignant',
  summary: 'Rappel du statut, revue d’actualité 2025-2026, loi de transformation du 6 août 2019, réforme des retraites de 2023 et rémunération (traitement, accessoires, RIFSEEP), d’après les notes du cours.',
  durationMin: 80,
  status: 'verifie',
  exams: ['partiels', 'inet'],
  sources: [{ label: 'Cours de droit de la fonction publique — notes de cours fournies (2026-2027)', kind: 'manuel', verified: true }],
  pages: [
    page('rappel', 'Rappel : le statut et ses textes', 'lesson', 10, [
      p(`Les agents publics sont régis par des règles propres, différentes de celles des salariés de droit commun. **Tous les agents publics ne sont pas fonctionnaires** : le fonctionnaire est la personne **titularisée dans un grade**.`),
      table(['Modèle', 'Principe'], [
        ['Carrière (fermé) — choix français', 'L’emploi public n’est pas un métier comme un autre : régime à part (CGFP et non code du travail), recrutement par concours, droit à la carrière'],
        ['Emploi (ouvert)', 'Pas de spécificité du secteur public : on recrute quelqu’un pour occuper un emploi donné'],
      ], 'Deux modèles de fonction publique'),
      timeline([
        { date: '19 octobre 1946', label: 'Premier statut général' },
        { date: '4 février 1959', label: 'Ordonnance : statut adapté à la Constitution de 1958' },
        { date: '13 juillet 1983', label: 'Droits et obligations de tous les fonctionnaires' },
        { date: '11 janvier 1984', label: 'Fonction publique de l’État' },
        { date: '26 janvier 1984', label: 'Fonction publique territoriale' },
        { date: '9 janvier 1986', label: 'Fonction publique hospitalière' },
        { date: '1er mars 2022', label: 'Code général de la fonction publique (CGFP)' },
      ], 'Les grands textes'),
      def('Grade et emploi (L.411-5 CGFP)', `Le grade est distinct de l’emploi : c’est le titre qui confère à son titulaire vocation à occuper l’un des emplois qui lui correspondent. **L’emploi n’appartient pas à l’agent.**`),
      info(`Les réformes successives, jusqu’à la loi du 6 août 2019, empruntent des instruments au secteur privé et gomment certaines spécificités : la question est de savoir si l’on bascule vers un système d’emploi.`),
      h('Testez-vous'),
      X.order('dfp-o1', [], 'Remettez les textes statutaires dans l’ordre chronologique.', ['Statut général de 1946', 'Ordonnance du 4 février 1959', 'Loi du 13 juillet 1983', 'Code général de la fonction publique (2022)'], '1946 → 1959 → lois des années 1980 → CGFP au 1er mars 2022.'),
      X.match('dfp-m1', [], [['Loi du 11 janvier 1984', 'Fonction publique de l’État'], ['Loi du 26 janvier 1984', 'Fonction publique territoriale'], ['Loi du 9 janvier 1986', 'Fonction publique hospitalière'], ['Loi du 13 juillet 1983', 'Tous les fonctionnaires']], 'Les quatre lois statutaires, remplacées par le CGFP.', 'Reliez chaque loi à son champ'),
      X.mcq('dfp-q1', [], 'Ce qui distingue le fonctionnaire de l’agent en CDI :', ['Le concours', 'La titularisation dans un grade', 'Le temps complet', 'Le versant'], 1, 'La titularisation est la différence entre un fonctionnaire et un agent en CDI.', 1),
    ]),

    page('actu', 'Revue d’actualité (septembre 2025 – septembre 2026)', 'lesson', 14, [
      ul(
        '**Janvier 2026** : la DGAFP publie son projet à l’horizon 2030 en 5 axes (politique RH sur le temps long, consolider la DRH de l’État, un droit plus simple et accessible, une fonction publique exemplaire, la RH au service des transformations).',
        '**25 février 2026** : projet de loi portant mesures urgentes de sécurisation de la fonction publique, après des censures du Conseil constitutionnel (conditions d’accès au CDI ; information de l’agent poursuivi sur son droit de se taire).',
        '**Février 2026** : publication des accords négociés ; depuis l’**ordonnance du 17 février 2021**, des accords peuvent avoir une portée juridique dans les domaines listés par la loi (L.222-3 CGFP).',
        '**Février-mars 2026** : revue stratégique de la fonction publique 2035-2050 (statut, unicité et diversité, l’agent et l’organisation).',
        '**1er août 2026** : entrée en vigueur du livre IV de la partie réglementaire du CGFP (télétravail, formation).',
      ),
      table(['Texte', 'Ce qu’il change (selon le cours)'], [
        ['Loi n° 2025-1251 du 22 décembre 2025', 'Protection sociale complémentaire des agents territoriaux'],
        ['LFSS 2026 (n° 2025-1403 du 30 décembre 2025) ; décrets n° 2026-427 et 2026-428 du 30 mai 2026', 'Congé supplémentaire de naissance : jusqu’à 2 mois, 70 % puis 60 %, dans les 9 mois suivant la naissance ; en vigueur le 1er juillet 2026'],
        ['Loi de finances pour 2026 (n° 2026-103 du 19 février 2026) ; décrets n° 2026-745 et 2026-746 du 6 août 2026', 'Pérennise la rupture conventionnelle des fonctionnaires ; remboursement de l’indemnité en cas de retour dans la fonction publique dans les 6 ans ; congé pathologique de grossesse porté de 15 jours à 3 semaines'],
        ['Loi n° 2026-553 du 29 juin 2026', 'Accès au logement des travailleurs des services publics ; clause de fonction'],
        ['Décret n° 2025-1169 du 5 décembre 2025', 'Conditions de la disponibilité'],
      ], 'Textes à connaître'),
      table(['Décision', 'Apport'], [
        ['CE, 19 décembre 2024, n° 490157', 'Droit de se taire dans la procédure disciplinaire'],
        ['CE, 10 avril 2026, n° 504836', 'Contentieux des ruptures conventionnelles'],
      ], 'Jurisprudence'),
      h('Testez-vous'),
      X.fill('dfp-f2', [], `Le congé supplémentaire de naissance dure au plus [[2|deux]] mois, rémunéré à [[70]] % le premier mois et [[60]] % le second ; il doit être pris dans les [[9|neuf]] mois qui suivent la naissance.`, 'LFSS pour 2026 et décrets du 30 mai 2026.', 'Complétez'),
      X.mcq('dfp-q2', [], 'Quel texte pérennise la rupture conventionnelle pour les fonctionnaires ?', ['La loi du 6 août 2019', 'La loi de finances pour 2026', 'L’ordonnance du 17 février 2021', 'La LFSS pour 2026'], 1, 'Loi n° 2026-103 du 19 février 2026, décrets du 6 août 2026.'),
      X.num('dfp-n2', [], 'Dans quel délai (en années) un retour dans la fonction publique oblige-t-il à rembourser l’indemnité de rupture conventionnelle ?', 6, 'Six ans.', { unit: 'ans' }),
      X.card('dfp-c2', [], 'Que change l’ordonnance du 17 février 2021 ?', 'Les accords négociés peuvent avoir une portée juridique dans les domaines listés par la loi (L.222-3 CGFP) ; avant, ils n’en avaient pas.'),
    ]),

    page('ch2', 'La loi de transformation du 6 août 2019 (cours)', 'lesson', 20, [
      table(['Mesure', 'Contenu'], [
        ['Contrat de projet', 'Contrat de droit public à durée déterminée, échéance = réalisation du projet ; 1 an minimum, 6 ans maximum ; ne peut pas devenir un CDI'],
        ['Dialogue social', 'CAP recentrées sur les décisions individuelles défavorables ; CT et CHSCT fusionnés en comités sociaux'],
        ['Restructurations', 'Détachement d’office vers le privé en cas d’externalisation (L.441-1 et s.) ; accompagnement en cas de suppression d’emploi (L.442-1 et s.), démission avec indemnité de départ volontaire (L.442-9)'],
        ['FMPE (territoriale)', 'Plancher de 50 % supprimé : dès la 2e année de prise en charge, rémunération réduite de 10 % par an pendant 10 ans ; ensuite retraite ou licenciement'],
        ['Évaluation', 'Entretien professionnel généralisé à la place de la notation'],
        ['Congé de proche aidant (L.634-1)', '3 mois renouvelables, dans la limite d’un an sur la carrière'],
        ['Temps de travail', '1 607 heures annuelles (L.611-1, art. 47 de la loi) ; validé par le Conseil constitutionnel (QPC du 29 juillet 2022)'],
        ['Grève dans la territoriale (L.114-7 et s.)', 'Continuité dans certains services ; déclaration individuelle 48 h avant (L.114-9)'],
      ], 'Les principales mesures'),
      table(['Domaine', 'Ce qu’il faut retenir'], [
        ['Déontologie (L.121-1, L.121-2)', 'Dignité, impartialité, intégrité et probité (L.121-1) ; neutralité (L.121-2) ; référent déontologue ; la HATVP absorbe la commission de déontologie depuis le 1er février 2020'],
        ['Discipline', 'Prescription de 3 ans depuis la connaissance effective des faits ; 4 groupes de sanctions harmonisés (L.533-1) ; protection des témoins (L.532-6) ; contrôle normal du juge depuis CE, Dahan, 2013'],
        ['Égalité femmes-hommes', 'Plan d’action (L.132-1) ; jurys équilibrés (L.325-17) ; loi du 19 juillet 2023 : quota porté de 40 % à 50 % sur les postes à responsabilité, index de l’égalité'],
        ['Handicap', 'Obligation d’emploi de 6 % ; sinon contribution au FIPHFP ; aménagement raisonnable (L.131-8)'],
      ], 'Déontologie, discipline, égalité, handicap'),
      warn(`Une QRC sur la loi de 2019 doit montrer la **tension** : la loi garde le statut mais importe des outils du privé (contrat de projet, rupture conventionnelle, détachement d’office). Ne pas conclure que le statut a disparu.`),
      h('Testez-vous'),
      X.mcq('dfp-q3', [], 'Le contrat de projet :', ['Peut devenir un CDI après 6 ans', 'Dure de 1 à 6 ans et ne peut pas devenir un CDI', 'Est un contrat de droit privé', 'Est réservé à la fonction publique hospitalière'], 1, 'Échéance : la réalisation du projet.'),
      X.fill('dfp-f3', [], `Pour un FMPE, dès la [[2e|deuxième|2]] année de prise en charge, la rémunération baisse de [[10]] % par an pendant [[10|dix]] ans. Le congé de proche aidant dure [[3|trois]] mois renouvelables, dans la limite d’[[un|1]] an sur la carrière.`, 'Loi de transformation de la fonction publique.', 'Complétez'),
      X.match('dfp-m3', [], [['L.611-1', '1 607 heures annuelles'], ['L.634-1', 'Congé de proche aidant'], ['L.533-1', '4 groupes de sanctions'], ['L.114-9', 'Déclaration de grève 48 h avant']], 'Articles du CGFP.', 'Reliez article et contenu'),
      X.tf('dfp-tf3', [], 'Depuis l’arrêt Dahan (2013), le juge exerce un contrôle normal sur l’adéquation de la sanction aux faits.', true, 'Contrôle restreint auparavant (erreur manifeste).'),
      X.num('dfp-n3', [], 'Délai de prescription de l’action disciplinaire (en années) ?', 3, 'Trois ans depuis la connaissance effective des faits.', { unit: 'ans' }),
      X.card('dfp-c3', [], 'Qu’a fait la loi du 19 juillet 2023 pour les nominations ?', 'Quota porté de 40 % à 50 % pour les postes à responsabilité ; index de l’égalité professionnelle.'),
    ]),

    page('ch1', 'La réforme des retraites de 2023 dans la fonction publique (cours)', 'lesson', 18, [
      p(`Le **régime par répartition** (les actifs financent les pensions) s’oppose à la **capitalisation**. Le montant dépend des trimestres : à **taux plein**, la pension égale **75 % du traitement des 6 derniers mois**.`),
      table(['Catégorie', 'Avant', 'Après la réforme de 2023', 'Ce qui ne change pas'], [
        ['Sédentaires', '—', 'Âge d’ouverture porté à 64 ans', 'Annulation de la décote à 67 ans ; maintien possible jusqu’à 70 ans sur autorisation (L.556-1)'],
        ['Actifs', '57 ans', '59 ans', 'Annulation de la décote à 62 ans ; 17 ans de services'],
        ['Super-actifs', '52 ans', '54 ans', 'Annulation de la décote à 57 ans ; 27 ans de services'],
      ], 'Les âges selon le cours'),
      ul(
        '**Portabilité** des services actifs (les durées s’additionnent) et fin de la **clause d’achèvement**.',
        '**Surcote de 5 %** pour certaines mères de famille.',
        '**Carrières longues (RACL)** : dispositif de 2003 simplifié et maintenu.',
        '**Fonds de prévention de l’usure professionnelle** (FPH, FPT) : ils n’ont jamais vu le jour.',
        '**Retraite progressive** étendue au public (150 trimestres) ; âge abaissé à 60 ans par des décrets du 15 juillet 2025. **Cumul emploi-retraite** ouvert.',
        '**Suspension** de la réforme par la LFSS pour 2026, jusqu’en janvier 2028 : on suspend là où elle en était, sans revenir à l’état antérieur.',
      ),
      tip(`Ne jamais écrire « 64 ans pour tous » : préciser la catégorie (sédentaire, active, super-active) et la génération.`),
      h('Testez-vous'),
      X.fill('dfp-f1', [], `Avec la réforme de 2023, l’âge d’ouverture des droits passe de 57 à [[59]] ans pour les actifs et de 52 à [[54]] ans pour les super-actifs. L’âge d’annulation de la décote reste [[62]] ans pour les actifs et [[57]] ans pour les super-actifs.`, 'Cours, thème retraites.', 'Complétez'),
      X.mcq('dfp-q4', [], 'À taux plein, la pension d’un fonctionnaire égale :', ['50 % des 25 meilleures années', '75 % du traitement des 6 derniers mois', '100 % du dernier traitement', '75 % de la moyenne de carrière'], 1, 'Règle du code des pensions rappelée en cours.'),
      X.tf('dfp-tf4', [], 'Les fonds de prévention de l’usure professionnelle prévus pour la FPH et la FPT fonctionnent depuis 2024.', false, 'Selon le cours, ils n’ont jamais vu le jour.'),
      X.card('dfp-c4', [], 'Portabilité et clause d’achèvement ?', 'Les durées de services actifs s’additionnent entre métiers ; on n’est plus obligé de finir sa carrière sur un emploi actif.'),
    ]),

    page('ch3', 'La rémunération des agents publics (cours)', 'lesson', 18, [
      def('Traitement', `Pas un salaire contrepartie d’un travail, mais une somme destinée à garantir un train de vie conforme à la position sociale de l’agent. Fixé unilatéralement par les textes : **pas de droit acquis** à son montant. Versé après **service fait** (L.711-1) : pas de traitement les jours de grève.`),
      p(`**Traitement indiciaire brut = indice majoré × valeur du point d’indice** (valeur donnée en cours : 4,92). Il dépend du grade et de l’échelon (L.712-2). L’avancement d’échelon est un droit ; l’avancement de grade dépend du mérite.`),
      table(['Élément', 'Repère du cours'], [
        ['Rémunération (L.712-1)', 'Traitement, indemnité de résidence, supplément familial de traitement, primes et indemnités'],
        ['Indemnité de résidence (L.712-7)', 'Créée en 1919 ; trois zones'],
        ['SFT (L.712-8 et s.)', 'Créé en 1941 ; selon le nombre d’enfants ; partage possible en résidence alternée (L.712-10)'],
        ['GIPA', 'Créée en 2008 ; compense une évolution du traitement plus lente que l’inflation ; utilisée jusqu’en 2024'],
        ['Télétravail', '2,88 € par jour, dans la limite de 253,44 € par an'],
        ['Transport domicile-travail', 'Prise en charge passée de 50 % à 75 % de l’abonnement'],
        ['Forfait mobilités durables', '100 € (30 à 59 jours), 200 € (60 à 99 jours), 300 € (100 jours et plus)'],
        ['NBI (L.712-12)', 'Points d’indice liés à l’emploi (responsabilité, technicité) ; compte pour la retraite ; cesse avec le poste'],
        ['CTI', '49 points d’indice majoré ; né pendant le Covid pour les hôpitaux et Ehpad, puis étendu'],
        ['Heures supplémentaires', 'Catégories B et C ; 25 h par mois au plus ; jamais plus de 48 h par semaine'],
      ], 'Traitement et accessoires'),
      table(['Composante du RIFSEEP', 'Contenu'], [
        ['IFSE (part fixe)', 'Selon les fonctions (encadrement-coordination-conception ; technicité-expertise ; sujétions-exposition) et l’expérience ; groupes de fonctions (en général 4 en A, 3 en B, 2 en C) ; réexamen en cas de mobilité, de changement de groupe ou de grade et après 4 ans sur le même poste'],
        ['CIA (part variable)', 'Facultatif ; engagement professionnel et manière de servir ; versé en 1 ou 2 fractions par an'],
      ], 'Le RIFSEEP (décret du 20 mai 2014)'),
      h('Testez-vous'),
      X.match('dfp-m5', [], [['Indemnité de résidence', '1919'], ['Supplément familial de traitement', '1941'], ['GIPA', '2008'], ['RIFSEEP', '2014']], 'Dates de création données en cours.', 'Reliez chaque élément à sa date'),
      X.mcq('dfp-q5', [], 'La NBI dépend :', ['Du corps ou cadre d’emplois', 'De l’emploi occupé', 'De l’ancienneté', 'Du nombre d’enfants'], 1, 'Elle cesse quand l’agent quitte le poste éligible.'),
      X.num('dfp-n5', [], 'Plafond annuel de l’indemnité de télétravail (en euros) ?', 253.44, '2,88 € par jour, dans la limite de 253,44 € par an.', { unit: '€', tolerance: 0.01 }),
      X.fill('dfp-f5', [], `Le RIFSEEP comprend une part fixe, l’[[IFSE]], et une part variable facultative, le [[CIA]]. L’IFSE est réexaminée après [[4|quatre]] ans sur le même poste.`, 'Décret du 20 mai 2014.', 'Complétez'),
      X.card('dfp-c5', [], 'Pourquoi parle-t-on de « traitement » et pas de « salaire » ?', 'Le traitement n’est pas la contrepartie d’un travail : il garantit un train de vie conforme à la position sociale ; il est fixé par les textes, sans droit acquis à son montant.'),
    ]),
  ],
});

export const pSfpCours: Session = withPageChapters(raw, { rappel: CH.a, actu: CH.a, ch1: CH.t1, ch2: CH.t2, ch3: CH.t3 });

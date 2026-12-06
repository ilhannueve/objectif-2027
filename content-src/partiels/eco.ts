import { session, page, h, p, ul, def, info, tip, warn, method, ex, table, formula, X, withPageChapters } from '../helpers';

/** Économie politique — 14 fiches de révision expliquées (pack partiels, décembre 2026). Contenu repris du PDF fourni. */
const COMPLEMENT = `**Complément de cours** : cette fiche synthétise un chapitre annoncé au plan mais non trouvé sous forme de cours rédigé. Ne la présente pas comme la restitution d’un cours ; les exemples chiffrés sont fictifs.`;

const raw = session({
  id: 'p-eco',
  week: 2,
  day: 1,
  order: 1,
  optional: true,
  subject: 'economie-politique',
  goal: 'partiel-eco',
  title: 'Partiel Économie politique — les 14 fiches',
  summary: 'Rareté et choix, ménages, entreprises, marché et prix, défaillances du marché, fonctions de l’État, monnaie, création monétaire, commerce international, mondialisation, puis compléments : politiques budgétaire, monétaire, croissance, chômage et inflation.',
  durationMin: 141,
  status: 'verifie',
  exams: ['partiels'],
  sources: [
    { label: 'Économie politique — fiches de révision expliquées (pack partiels, décembre 2026) — cours fourni', kind: 'manuel', verified: true },
    { label: 'Ministère de l’Économie — Dépôts, crédits et création monétaire', url: 'https://www.economie.gouv.fr/facileco/depots-credits-et-creation-monetaire', kind: 'officiel', verified: false },
  ],
  pages: [
    page('prep', 'Préparer l’épreuve (lundi 14 décembre)', 'intro', 6, [
      p(`Fiches 1 à 6 : rareté et choix ; ménages ; entreprises et production ; marché et prix ; concurrence et défaillances ; fonctions économiques de l’État. Fiches 7 à 10 : monnaie ; création monétaire et financement ; commerce international ; mondialisation et protection. Fiches 11 à 14 : **compléments de cours** (politiques budgétaire/fiscale, monétaire/change, croissance/fluctuations, chômage/inflation).`),
      method(`Pour chaque mécanisme : **choc initial → réaction des agents → effet sur prix/quantités/emploi/activité → limites et conditions**. En QRC : définition, mécanisme, exemple, limite. En dissertation, opposer des conditions plutôt que des slogans : une politique peut fonctionner dans un contexte et moins bien dans un autre.`, 'Méthode d’épreuve'),
      warn(`Aucun taux directeur ni chiffre d’inflation actuel n’est nécessaire pour comprendre les raisonnements. N’utilise des exemples datés que si tu peux les vérifier.`),
    ]),

    page('ch01', 'Fiche 1 — Rareté, choix et méthodes économiques', 'lesson', 8, [
      p(`L’économie étudie la manière dont des **ressources limitées** (temps, travail, capital, ressources naturelles) sont utilisées pour satisfaire des besoins concurrents : choisir quoi produire, comment, et comment répartir.`),
      def('Coût d’opportunité', `La meilleure possibilité à laquelle on renonce. Réviser deux heures peut coûter le salaire d’un travail ponctuel : ce coût n’est pas forcément une dépense d’argent.`),
      p(`La **microéconomie** analyse les décisions des agents et leurs interactions ; la **macroéconomie** les grandeurs globales (production, emploi, inflation, consommation, investissement). Un choix individuellement avantageux peut avoir un effet collectif différent : si tous les ménages réduisent leurs dépenses en même temps, les revenus des entreprises peuvent baisser.`),
      table(['Notion', 'Sens'], [
        ['Analyse positive / normative', 'Expliquer ce qui est / juger ce qui devrait être selon des valeurs'],
        ['Modèle', 'Simplifie la réalité ; ses conclusions dépendent de ses hypothèses'],
        ['Corrélation', 'Ne prouve pas une causalité'],
        ['Efficacité / efficience / équité', 'Atteindre un objectif / l’atteindre en utilisant bien les ressources / caractère jugé juste'],
      ], 'Comment raisonner ?'),
      p(`**Grandes familles** : classiques (production, division du travail, marchés) ; néoclassiques (arbitrages, équilibre) ; Keynes (demande globale, incertitude, chômage involontaire) ; approches institutionnelles (règles et organisations). Les désaccords portent sur les hypothèses, les horizons et les objectifs.`),
      h('Testez-vous'),
      X.mcq('eco-q011', [], 'Le coût d’opportunité est :', ['Le prix payé pour un bien', 'La meilleure possibilité abandonnée lorsqu’on fait un choix', 'Le coût total de production', 'Une dépense obligatoirement monétaire'], 1, 'Ce n’est pas forcément une dépense d’argent.', 1),
      X.mcq('eco-q012', [], 'Une analyse qui juge ce qui devrait être selon des valeurs est :', ['Positive', 'Normative', 'Microéconomique', 'Empirique'], 1, 'Positive = expliquer ce qui est.', 1),
      X.card('eco-c01', [], 'Efficace et équitable veulent-ils dire la même chose ?', 'Non : atteindre un objectif n’indique pas si le résultat est réparti de façon juste.'),
    ]),

    page('ch02', 'Fiche 2 — Les ménages et leurs arbitrages', 'lesson', 8, [
      formula('Revenu disponible = consommation + épargne', 'Revenu disponible = revenus primaires + prestations reçues − prélèvements pertinents. L’épargne (flux) ne se confond pas avec le patrimoine (stock).'),
      def('Pouvoir d’achat', `Quantité de biens et services achetable : une hausse du revenu nominal peut être annulée par une hausse des prix.`),
      table(['Effet d’une hausse de salaire', 'Mécanisme'], [
        ['Effet de substitution', 'Le loisir coûte plus cher (coût d’opportunité) : favorable au travail'],
        ['Effet de revenu', 'Atteindre le revenu souhaité avec moins d’heures : peut favoriser le loisir'],
      ], 'Travail et loisir : l’effet total n’est pas automatique'),
      def('Salaire de réservation', `Salaire minimal auquel une personne accepte un emploi, compte tenu des conditions de travail et de sa situation (transports, garde d’enfants, qualifications…).`),
      table(['Auteur', 'Idée'], [
        ['Keynes', 'Consommation liée au revenu courant'],
        ['Friedman', 'Revenu permanent anticipé'],
        ['Modigliani', 'Lissage sur le cycle de vie'],
        ['Herbert Simon', 'Rationalité limitée : solution satisfaisante plutôt qu’optimum'],
      ], 'Pourquoi consommer ou épargner ?'),
      ex(`Une prime jugée temporaire est en grande partie épargnée ; perçue comme le début d’une hausse durable, elle augmente davantage la consommation. Une même somme versée n’a pas toujours le même effet sur la demande.`),
      h('Testez-vous'),
      X.mcq('eco-q021', [], 'Le revenu permanent anticipé est associé à :', ['Keynes', 'Friedman', 'Modigliani', 'Simon'], 1, 'Keynes : revenu courant ; Modigliani : cycle de vie ; Simon : rationalité limitée.'),
      X.match('eco-m02', [], [['Keynes', 'Revenu courant'], ['Friedman', 'Revenu permanent'], ['Modigliani', 'Cycle de vie'], ['Simon', 'Rationalité limitée']], 'Les théories de la consommation.'),
      X.fill('eco-f02', [], `L’épargne est un [[flux]] ; le patrimoine est un [[stock]]. Une hausse de salaire produit un effet de [[substitution]] favorable au travail et un effet de [[revenu]] pouvant favoriser le loisir.`, 'Fiche 2.', 'Complétez'),
      X.card('eco-c02', [], 'Un salaire qui augmente améliore-t-il toujours le pouvoir d’achat ?', 'Non : il faut comparer sa hausse à celle des prix.'),
    ]),

    page('ch03', 'Fiche 3 — Les entreprises, la production et le circuit', 'lesson', 8, [
      p(`Les entreprises combinent travail, capital et consommations intermédiaires. La **division du travail** (Smith) accroît la productivité. **Coase** puis **Williamson** : coordonner certaines opérations en interne évite des **coûts de transaction** (recherche, négociation, contrôle, incertitude) ; mais la coordination interne devient elle aussi coûteuse : faire ou faire faire dépend des coûts, compétences, risques et de la spécificité des investissements.`),
      formula('Valeur ajoutée = production − consommations intermédiaires', 'Production vendue 100, consommations intermédiaires 40 : VA = 60. Sur ces 60 sont rémunérés le travail et les autres éléments : ce n’est pas 60 de bénéfice.'),
      p(`Chiffre d’affaires (ventes), valeur ajoutée (valeur créée) et profit (après déduction des coûts) sont **trois grandeurs différentes**. La productivité du travail dépend aussi des équipements, de l’organisation et des qualifications.`),
      formula('Y = C + I + G + X − M', 'PIB par les dépenses en économie ouverte. Les importations sont retranchées pour retirer la production étrangère déjà comprise dans les dépenses, pas parce qu’elles seraient une perte.'),
      p(`**Circuit** : ménages (travail, consommation), entreprises (production, investissement), administrations (services non marchands, redistribution), institutions financières (financement), reste du monde. Les flux réels ont des contreparties monétaires.`),
      h('Testez-vous'),
      X.num('eco-n03', [], 'Une production vendue 250 utilise 90 de consommations intermédiaires. Valeur ajoutée ?', 160, '250 − 90 = 160 (ce n’est pas le bénéfice).'),
      X.mcq('eco-q031', [], 'Les coûts de transaction expliquent l’existence des entreprises selon :', ['Smith', 'Coase puis Williamson', 'Ricardo', 'Hayek'], 1, 'Coordonner en interne évite certains coûts de recherche, négociation et contrôle.'),
      X.card('eco-c03', [], 'Pourquoi soustraire les importations dans la formule du PIB par les dépenses ?', 'Pour retirer la production étrangère déjà comprise dans les dépenses, pas parce que tout achat étranger est une perte.'),
    ]),

    page('ch04', 'Fiche 4 — Le marché et la formation des prix', 'lesson', 8, [
      p(`Un marché est un dispositif de rencontre entre offre et demande, physique ou dématérialisé. **Toutes choses égales par ailleurs**, une hausse du prix réduit généralement la quantité demandée et encourage l’offre. Le **prix d’équilibre** égalise quantités offertes et demandées : résultat de modèle ; l’ajustement peut être lent ou empêché (rigidités, contrats, asymétries d’information).`),
      warn(`Distinguer **mouvement le long d’une courbe** (le prix change) et **déplacement de courbe** (revenu ou préférences changent).`),
      ex(`Une mauvaise récolte réduit l’offre de tomates : à demande inchangée, le prix tend à augmenter et la quantité échangée diminue (choc d’offre). Une hausse de productivité agricole peut au contraire accroître l’offre et réduire le prix.`),
      p(`**Fonctions du prix** : il transmet une information sur la rareté et oriente production et consommation ; **Hayek** insiste sur la coordination d’informations dispersées. Mais un prix peut ignorer des coûts supportés par d’autres (pollution) : son signal devient incomplet.`),
      table(['Notion', 'Sens'], [
        ['Économie de marché', 'Coordination importante par échanges et prix'],
        ['Capitalisme', 'Propriété privée du capital et recherche du profit'],
        ['Libéralisme économique', 'Doctrine valorisant la liberté économique et limitant certaines interventions'],
      ], 'Des notions liées mais distinctes'),
      h('Testez-vous'),
      X.mcq('eco-q041', [], 'Une mauvaise récolte de tomates, à demande inchangée :', ['Fait baisser le prix', 'Fait tendre le prix à la hausse et réduit la quantité échangée', 'Déplace la demande', 'N’a pas d’effet'], 1, 'C’est un choc d’offre.', 1),
      X.mcq('eco-q042', [], 'L’auteur qui insiste sur le prix comme coordination d’informations dispersées est :', ['Hayek', 'Keynes', 'Coase', 'Musgrave'], 0, 'Hayek.', 1),
      X.card('eco-c04', [], 'Une hausse de prix et une hausse de demande sont-elles la même chose ?', 'Non : le prix modifie la quantité demandée (mouvement le long de la courbe) ; un changement de revenu ou de préférences déplace toute la demande.'),
    ]),

    page('ch05', 'Fiche 5 — Main invisible, concurrence et défaillances', 'lesson', 9, [
      p(`La **main invisible** de Smith illustre comment la recherche d’intérêts individuels peut contribuer à une coordination collective, sans prouver que tout comportement privé améliore toujours le bien-être général.`),
      p(`**Concurrence pure et parfaite** : atomicité, homogénéité des produits, libre entrée et sortie, transparence de l’information, mobilité des facteurs — repères analytiques rarement réunis.`),
      def('Optimum de Pareto', `Situation où l’on ne peut améliorer le sort d’un individu sans dégrader celui d’au moins un autre. Il ne garantit **pas** la justice de la répartition.`),
      table(['Défaillance', 'Explication'], [
        ['Pouvoir de marché', 'Monopole ou oligopole pouvant limiter l’offre et relever les prix'],
        ['Asymétrie d’information', 'L’un sait davantage que l’autre : sélection adverse ou aléa moral'],
        ['Externalité', 'Effet sur un tiers non pris en compte par le prix (positive : diffusion de connaissances ; négative : pollution)'],
        ['Bien public pur', 'Non rival et non excluable : passager clandestin (ex. classique : la défense nationale)'],
      ], 'Pourquoi le marché peut mal fonctionner'),
      tip(`Concurrence, information obligatoire, réglementation, taxes et subventions corrigent certains problèmes. Une taxe environnementale rapproche coût privé et coût social ; son produit ne revient pas automatiquement aux victimes. L’intervention peut souffrir d’erreurs d’information, de capture et de coûts administratifs : comparer des solutions réalisables, pas un marché imparfait à un État omniscient.`, 'Solutions et limites'),
      h('Testez-vous'),
      X.mcq('eco-q051', [], 'Un bien public pur est :', ['Tout service financé par l’État', 'Non rival et non excluable', 'Rival et excluable', 'Produit par une entreprise publique'], 1, 'Tout service financé par l’État n’est pas un bien public pur.'),
      X.mcq('eco-q052', [], 'L’optimum de Pareto garantit :', ['Une répartition juste', 'Qu’on ne peut améliorer le sort de l’un sans dégrader celui d’un autre', 'La richesse maximale', 'L’absence d’externalités'], 1, 'Efficience ≠ équité.'),
      X.match('eco-m05', [], [['Pollution d’une rivière', 'Externalité négative'], ['Monopole', 'Pouvoir de marché'], ['Vendeur mieux informé', 'Asymétrie d’information'], ['Défense nationale', 'Bien public pur']], 'Les défaillances du marché.', 'Reliez chaque exemple à sa défaillance'),
      X.card('eco-c05', [], 'Tout service financé par l’État est-il un bien public pur ?', 'Non : il faut vérifier la non-rivalité et la difficulté d’exclure les non-payeurs.'),
    ]),

    page('ch06', 'Fiche 6 — Les fonctions économiques de l’État', 'lesson', 9, [
      table(['Fonction (Musgrave)', 'Contenu'], [
        ['Allocation', 'Améliorer l’affectation des ressources : biens collectifs, infrastructures, concurrence, correction des externalités (souvent long terme)'],
        ['Redistribution', 'Modifier la répartition des revenus et des risques : impôts, prestations, services publics ; verticale (entre niveaux de revenu) ou horizontale (entre situations de vie)'],
        ['Stabilisation', 'Atténuer les fluctuations ; carré de Kaldor : croissance, emploi, stabilité des prix, équilibre extérieur'],
      ], 'Les trois fonctions'),
      p(`L’État consomme, produit et définit les règles : sécuriser contrats et propriété est déjà une intervention indispensable aux marchés. **Politique conjoncturelle** : court terme ; **structurelle** : transforme durablement (formation, innovation, concurrence, transition énergétique).`),
      p(`**Efficacité et justice** : la redistribution peut modifier les incitations, mais santé, éducation et sécurité des revenus peuvent renforcer productivité et participation : l’arbitrage équité/efficacité n’est pas toujours une opposition.`),
      def('Courbe de Laffer', `Possibilité qu’au-delà d’un certain taux, une hausse d’impôt réduise les recettes par ses effets sur l’assiette. Elle ne donne pas de taux optimal universel et ne prouve pas que toute baisse d’impôt s’autofinance.`),
      ex(`L’intervention publique vise à corriger les insuffisances de la coordination marchande et à poursuivre des objectifs collectifs. Selon Musgrave, l’allocation améliore l’usage des ressources (biens publics, taxe sur une externalité négative), la redistribution réduit certaines inégalités et organise la solidarité, la stabilisation atténue les fluctuations de l’activité, du chômage et des prix. Ces fonctions peuvent se compléter (la formation améliore égalité des chances et productivité) ou entrer en tension (une relance soutient l’emploi mais accroît des tensions inflationnistes). L’État subit des contraintes budgétaires, informationnelles et politiques : la question porte sur les instruments et les conditions d’efficacité, plutôt que sur l’opposition abstraite entre tout marché et tout État.`, 'QRC corrigée — Pourquoi l’État intervient-il dans l’économie ?'),
      h('Testez-vous'),
      X.mcq('eco-q061', [], 'Le carré de Kaldor rassemble :', ['Allocation, redistribution, stabilisation, régulation', 'Croissance, emploi, stabilité des prix, équilibre extérieur', 'Offre, demande, prix, quantité', 'Travail, capital, terre, entrepreneur'], 1, 'Objectifs de la stabilisation.'),
      X.tf('eco-tf06', [], 'La courbe de Laffer prouve que toute baisse d’impôt rapporte plus.', false, 'Elle décrit une possibilité liée aux réactions des agents, pas une règle universelle.'),
      X.fill('eco-f06', [], `Musgrave distingue l’[[allocation]], la [[redistribution]] et la [[stabilisation]]. La redistribution peut être verticale ou [[horizontale]].`, 'Fiche 6.', 'Complétez'),
      X.card('eco-c06', [], 'Politique conjoncturelle ou structurelle ?', 'Conjoncturelle : agit sur la situation à court terme. Structurelle : transforme durablement le fonctionnement de l’économie (formation, innovation, concurrence, transition énergétique).'),
    ]),

    page('ch07', 'Fiche 7 — La monnaie : fonctions, formes et confiance', 'lesson', 9, [
      table(['Fonction', 'Rôle'], [
        ['Unité de compte', 'Comparer les valeurs'],
        ['Intermédiaire des échanges', 'Payer sans double coïncidence des besoins (troc)'],
        ['Réserve de valeur', 'Transférer du pouvoir d’achat dans le temps (risque d’érosion par l’inflation)'],
      ], 'Trois fonctions'),
      def('Liquidité', `Capacité à disposer rapidement d’un moyen de paiement sans perte importante de valeur. Une maison est moins liquide qu’un dépôt à vue.`),
      p(`**Formes** : monnaie fiduciaire (billets et pièces) ; monnaie **scripturale** (écritures sur les comptes). Carte, chèque et virement sont des **instruments de circulation**, pas des formes de monnaie : payer 50 € par carte mobilise la monnaie du compte. Les cryptoactifs ne sont pas automatiquement des monnaies.`),
      p(`**Agrégats** : M1 = espèces et dépôts à vue ; M2 = M1 + certaines formes de dépôts à court terme ; M3 = M2 + certains instruments négociables liquides. Ils sont **emboîtés**, pas additionnables. La banque centrale ne suit pas une simple cible mécanique de M3.`),
      p(`**Confiance** : les agents acceptent la monnaie parce qu’ils anticipent son acceptation par les autres (Aglietta et Orléan). Débat historique **Currency School / Banking School** : émission strictement liée aux réserves métalliques ou liée aux besoins des échanges et du crédit.`),
      h('Testez-vous'),
      X.mcq('eco-q071', [], 'Une carte bancaire est :', ['Une forme de monnaie', 'Un instrument de paiement qui fait circuler la monnaie scripturale', 'De la monnaie fiduciaire', 'Un agrégat monétaire'], 1, 'Pas de « monnaie carte ».', 1),
      X.tf('eco-tf07', [], 'Pour mesurer la masse monétaire, il faut additionner M1, M2 et M3.', false, 'M2 contient déjà M1 et M3 contient déjà M2.'),
      X.match('eco-m07', [], [['Unité de compte', 'Comparer les valeurs'], ['Intermédiaire des échanges', 'Éviter la double coïncidence du troc'], ['Réserve de valeur', 'Transférer du pouvoir d’achat dans le temps']], 'Les fonctions de la monnaie.'),
      X.card('eco-c07', [], 'Faut-il additionner M1, M2 et M3 ?', 'Non : M2 contient déjà M1 et M3 contient déjà M2.'),
    ]),

    page('ch08', 'Fiche 8 — Création monétaire et financement', 'lesson', 9, [
      p(`**Les crédits font les dépôts** : quand une banque accorde un nouveau crédit de 10 000 € et crédite le compte, elle inscrit une **créance à son actif** et un **dépôt à son passif** : de la monnaie scripturale est créée. Le remboursement du principal la détruit ; les intérêts sont un revenu bancaire.`),
      warn(`Un virement entre comptes ou un dépôt de billets déjà en circulation ne crée pas, à lui seul, de monnaie nouvelle : il transfère ou transforme une monnaie existante.`),
      p(`**Limites** : solvabilité des emprunteurs, risque, rentabilité, fonds propres réglementaires, liquidité ; quand les dépôts partent, la banque règle les autres banques en **monnaie centrale** ou se refinance. La banque centrale fournit la monnaie centrale, influence refinancement et taux, contribue à la stabilité financière.`),
      table(['Mode de financement', 'Contenu'], [
        ['Autofinancement', 'Ressources internes'],
        ['Externe indirect', 'Intermédiation bancaire'],
        ['Externe direct', 'Titres sur les marchés : actions (part de propriété, revenu incertain) et obligations (créance)'],
      ], 'Financer un projet'),
      p(`Schumpeter souligne le rôle du crédit pour l’innovation. Les **« trois D » de Bourguinat** : déréglementation, décloisonnement, désintermédiation. La place accrue des marchés ne supprime pas les banques.`),
      h('Testez-vous'),
      X.mcq('eco-q081', [], 'Quand une banque accorde un nouveau crédit et crédite le compte du client :', ['Elle transfère une monnaie existante', 'Elle crée de la monnaie scripturale', 'Elle détruit de la monnaie', 'Elle crée de la monnaie fiduciaire'], 1, 'Créance à l’actif, dépôt au passif.'),
      X.tf('eco-tf08', [], 'Un virement de 100 € entre deux comptes crée 100 € de monnaie.', false, 'Il déplace une monnaie déjà existante.'),
      X.fill('eco-f08', [], `Les « trois D » de Bourguinat sont la [[déréglementation|dereglementation]], le [[décloisonnement|decloisonnement]] et la [[désintermédiation|desintermediation]].`, 'Fiche 8.', 'Complétez'),
      X.card('eco-c08', [], 'Une action et une obligation donnent-elles la même position ?', 'Non : l’action est une part de propriété ; l’obligation est une créance.'),
    ]),

    page('ch09', 'Fiche 9 — Commerce international : mesurer et expliquer', 'lesson', 9, [
      table(['Indicateur', 'Formule simplifiée', 'Ce qu’il indique'], [
        ['Solde commercial de biens', 'Exportations − importations de biens', 'Excédent ou déficit sur les marchandises'],
        ['Taux de couverture', 'X / M × 100', 'Part des importations couverte par les exportations'],
        ['Degré d’ouverture', '[(X + M) / 2] / PIB × 100', 'Poids moyen des échanges dans la production'],
        ['Termes de l’échange', 'Indice des prix à l’exportation / indice des prix à l’importation × 100', 'Pouvoir d’achat des exportations'],
      ], 'Les indicateurs (toujours annoncer le périmètre et la formule)'),
      p(`**Smith** : avantage absolu (produire avec moins de ressources). **Ricardo** : avantage comparatif (se spécialiser là où le coût d’opportunité est relativement le plus faible, même si l’on est moins productif partout).`),
      ex(`Pour les biens A et B, le pays 1 utilise 1 h et 2 h ; le pays 2, 6 h et 3 h. Le pays 1 est plus productif partout, mais son avantage comparatif est A : y produire A coûte 0,5 B, contre 2 B dans le pays 2. Le pays 2 a un avantage comparatif en B.`, 'Exemple'),
      p(`**Modèle HOS** : un pays tend à exporter les biens utilisant intensivement ses facteurs relativement abondants. Les gains agrégés n’empêchent pas des pertes pour certains salariés ou secteurs.`),
      h('Testez-vous'),
      X.num('eco-n09', [], 'Exportations : 80 ; importations : 100. Taux de couverture (en %) ?', 80, '80 / 100 × 100 = 80 %.', { unit: '%' }),
      X.mcq('eco-q091', [], 'L’avantage comparatif est associé à :', ['Smith', 'Ricardo', 'Krugman', 'Vernon'], 1, 'Smith : avantage absolu.', 1),
      X.mcq('eco-q092', [], 'Le modèle HOS explique les échanges par :', ['Les économies d’échelle', 'Les dotations relatives en facteurs', 'Le cycle de vie du produit', 'La distance'], 1, 'Facteurs relativement abondants.'),
      X.card('eco-c09', [], 'Pourquoi annoncer la formule avant de comparer des degrés d’ouverture ?', 'Parce que les documents peuvent utiliser des conventions différentes, avec ou sans division par deux.'),
    ]),

    page('ch10', 'Fiche 10 — Mondialisation, nouvelles théories et protection', 'lesson', 9, [
      p(`**Au-delà de la productivité** : économies d’échelle (coût moyen qui baisse avec le volume) ; différenciation et **commerce intrabranche** (deux pays échangent des voitures différentes). **Posner** : écarts technologiques ; **Vernon** : cycle de vie du produit. **Chaînes de valeur mondiales** : conception, composants, assemblage, commercialisation dans plusieurs pays.`),
      p(`**Modèles de gravité** : intensité des échanges liée à la taille économique et à la distance. **Krugman** : forces d’agglomération (marchés, compétences, infrastructures) et de dispersion (congestion, coûts).`),
      p(`**Gains** : variété, concurrence, débouchés, diffusion technologique. **Vulnérabilités** : ruptures d’approvisionnement, ajustements industriels, dépendance stratégique ; le coût total inclut transport, environnement et risques.`),
      p(`**Protection** : droits de douane, quotas, normes et subventions ont des effets différents. Elle peut soutenir une industrie naissante ou stratégique, mais renchérir les biens, protéger des rentes et provoquer des représailles. **Politique commerciale stratégique** (oligopole, rendements croissants) : exige information et anticipation des réactions étrangères.`),
      p(`Phases : première mondialisation au XIXe siècle, rupture entre les guerres, forte expansion après 1945, réorganisations depuis 2008. L’interdépendance ne garantit pas l’absence de conflit politique.`),
      h('Testez-vous'),
      X.mcq('eco-q101', [], 'Deux pays qui s’échangent des automobiles différentes illustrent :', ['L’avantage absolu', 'Le commerce intrabranche', 'Le modèle HOS', 'Le protectionnisme'], 1, 'Différenciation et recherche de variété.', 1),
      X.match('eco-m10', [], [['Vernon', 'Cycle de vie du produit'], ['Posner', 'Écarts technologiques'], ['Krugman', 'Agglomération et dispersion'], ['Ricardo', 'Avantage comparatif']], 'Les théories du commerce international.'),
      X.card('eco-c10', [], 'Un gain pour l’économie entière signifie-t-il un gain immédiat pour tous ?', 'Non : certains secteurs ou travailleurs peuvent subir des coûts d’adaptation.'),
    ]),

    page('ch11', 'Fiche 11 — Politiques budgétaire et fiscale (complément)', 'lesson', 9, [
      info(COMPLEMENT),
      p(`Une relance (dépenses ou baisse de prélèvements) accroît en principe la demande : commandes, revenus, consommation, production, emploi. Le **multiplicateur** mesure l’effet final sur la production d’une variation initiale de dépense autonome.`),
      formula('Multiplicateur = 1 / (1 − c)', 'Modèle fermé très simple sans impôts ; c = propension marginale à consommer. Si c = 0,8, il vaut 5. Impôts, importations, épargne et contraintes de production réduisent l’effet.'),
      def('Stabilisateurs automatiques', `Quand l’activité baisse, les recettes fiscales diminuent et certaines prestations augmentent, sans nouvelle décision : ils amortissent le choc. Une mesure discrétionnaire exige une décision nouvelle.`),
      p(`**Déficit** = flux sur une période ; **dette** = stock. La soutenabilité dépend du coût de financement, de la croissance, du **solde primaire** (hors charges d’intérêts) et de la confiance.`),
      p(`**Impôt** : progressif (taux moyen qui augmente avec le revenu), proportionnel (même taux), régressif en incidence (poids relatif plus fort pour les bas revenus). L’**incidence** : celui qui reverse l’impôt n’en supporte pas toujours la charge. **Limites d’une relance** : inflation si offre contrainte, importations, délais, dette, éviction.`),
      h('Testez-vous'),
      X.num('eco-n11', [], 'Propension marginale à consommer c = 0,75. Multiplicateur simple 1 / (1 − c) ?', 4, '1 / 0,25 = 4.'),
      X.mcq('eco-q111', [], 'Un stabilisateur automatique est :', ['Une décision de relance votée par le Parlement', 'Une variation de recettes ou de prestations qui amortit la conjoncture sans nouvelle décision', 'Une hausse des taux directeurs', 'Une dévaluation'], 1, 'Pas de décision nouvelle à chaque fois.'),
      X.card('eco-c11', [], 'Pourquoi une relance est-elle moins efficace en économie ouverte ?', 'Une partie des dépenses supplémentaires porte sur des importations.'),
    ]),

    page('ch12', 'Fiche 12 — Politique monétaire et change (complément)', 'lesson', 9, [
      info(COMPLEMENT),
      p(`**Canal des taux** : une baisse de taux peut diminuer le coût du crédit, soutenir consommation et investissement, puis demande et emploi ; une hausse peut ralentir la demande et les tensions inflationnistes. Transmission **indirecte** (banques, anticipations, risque, demande de crédit) et avec délais : un ménage inquiet peut ne pas emprunter malgré des taux bas. Les achats d’actifs agissent sur la liquidité, le prix des titres et les taux longs.`),
      def('Policy mix', `Articulation des politiques monétaire et budgétaire. Dans la zone euro, la politique monétaire est commune tandis que les budgets restent largement nationaux.`),
      p(`**Change** : une dépréciation peut améliorer la compétitivité-prix des exportations mais renchérit importations et intrants ; l’effet dépend des **élasticités** et des délais. Change fixe (parité, liberté monétaire limitée) / flottant. **Triangle d’incompatibilité** : difficile de cumuler change fixe, liberté complète des capitaux et autonomie monétaire.`),
      warn(`**Dévaluation** = baisse décidée d’une parité officielle ; **dépréciation** = baisse de valeur sur un marché de changes flottants. Termes non interchangeables.`),
      h('Testez-vous'),
      X.mcq('eco-q121', [], 'Le triangle d’incompatibilité concerne :', ['Croissance, emploi, prix', 'Change fixe, liberté des capitaux, autonomie monétaire', 'Allocation, redistribution, stabilisation', 'Offre, demande, prix'], 1, 'On ne peut cumuler les trois.'),
      X.order('eco-o12', [], 'Remettez dans l’ordre la transmission d’une baisse des taux.', ['Baisse des taux de la banque centrale', 'Baisse du coût du crédit', 'Hausse de la consommation et de l’investissement', 'Hausse de la demande et de l’emploi'], 'Taux → crédit → demande → emploi (avec délais et conditions).'),
      X.card('eco-c12', [], 'Dévaluation et dépréciation sont-elles identiques ?', 'Non : la première modifie une parité officielle ; la seconde est une baisse de valeur en changes flottants.'),
    ]),

    page('ch13', 'Fiche 13 — Croissance et fluctuations (complément)', 'lesson', 8, [
      info(COMPLEMENT),
      p(`Le **PIB** mesure la production sur un territoire et une période ; le PIB **en volume** corrige l’effet des prix. Croissance (hausse durable de la production) ≠ développement (transformation des conditions de vie) ≠ bien-être (répartition, santé, éducation, environnement, travail non rémunéré).`),
      p(`**Moteurs** : accumulation de travail et de capital ; **productivité globale des facteurs** (efficacité de leur combinaison). **Solow** : rôle du progrès technique ; **croissance endogène** : innovation, capital humain, infrastructures ; **Schumpeter** : destruction créatrice.`),
      p(`**Fluctuations** : expansion, ralentissement, récession, reprise. Chocs d’offre (énergie), de demande (consommation, exportations) ou financiers.`),
      warn(`Un **choc d’offre négatif** peut produire hausse des prix et baisse de l’activité : relancer uniquement la demande risque d’aggraver l’inflation. La politique dépend du diagnostic.`),
      h('Testez-vous'),
      X.mcq('eco-q131', [], 'Le PIB en volume :', ['Inclut l’effet des prix', 'Corrige l’effet des prix', 'Mesure le bien-être', 'Mesure le patrimoine'], 1, 'Une hausse en valeur peut venir de l’inflation.', 1),
      X.card('eco-c13', [], 'Pourquoi une relance peut-elle mal répondre à un choc d’offre ?', 'Stimuler les achats ne résout pas une production bloquée et peut accroître les tensions sur les prix.'),
    ]),

    page('ch14', 'Fiche 14 — Chômage et inflation (complément)', 'lesson', 9, [
      info(COMPLEMENT),
      p(`**Chômeur au sens du BIT** : sans emploi, disponible et en recherche active. Le **taux de chômage** rapporte les chômeurs à la **population active**. Inscription à France Travail ≠ chômage BIT.`),
      table(['Chômage', 'Cause', 'Réponse adaptée'], [
        ['Conjoncturel', 'Activité insuffisante', 'Soutenir la demande'],
        ['Structurel', 'Inadéquations durables', 'Former, améliorer la mobilité'],
        ['Frictionnel', 'Temps de transition entre emplois', 'Le plein emploi ne signifie pas zéro transition'],
      ], 'Trois formes qui peuvent se combiner'),
      table(['Notion', 'Sens'], [
        ['Inflation', 'Hausse générale et durable des prix'],
        ['Désinflation', 'Les prix augmentent moins vite'],
        ['Déflation', 'Baisse générale et durable des prix'],
      ], 'Inflation'),
      ex(`Des prix qui passent de 100 à 106 puis augmentent de 2 % atteignent 108,12 : l’inflation ralentit, mais le niveau des prix continue de monter.`),
      p(`Origines : demande forte, hausse des coûts, tensions importées, propagation par anticipations ou négociations. **MV = PY** est une identité ; conclure qu’une hausse de M fait monter les prix proportionnellement exige des hypothèses. Une inflation non anticipée peut alléger une dette nominale. La **courbe de Phillips** ne fournit pas un arbitrage stable utilisable en permanence.`),
      h('Testez-vous'),
      X.mcq('eco-q141', [], 'La désinflation signifie :', ['Une baisse des prix', 'Un ralentissement de la hausse des prix', 'Une hausse des prix', 'Une baisse du chômage'], 1, 'Passer de 6 % à 2 % ne ramène pas les prix à leur ancien niveau.', 1),
      X.mcq('eco-q142', [], 'Le taux de chômage rapporte les chômeurs à :', ['Toute la population', 'La population active', 'Les inscrits à France Travail', 'Les personnes en emploi'], 1, 'Population active.', 1),
      X.num('eco-n14', [], 'Un indice de prix passe de 100 à 106, puis augmente de 2 %. Nouvel indice ?', 108.12, '106 × 1,02 = 108,12.', { tolerance: 0.01 }),
      X.match('eco-m14', [], [['Conjoncturel', 'Activité insuffisante'], ['Structurel', 'Inadéquations durables'], ['Frictionnel', 'Transition entre emplois']], 'Les formes de chômage.'),
      X.card('eco-c14', [], 'Le taux de chômage rapporte-t-il les chômeurs à tous les habitants ?', 'Non : il les rapporte à la population active.'),
    ]),

    page('pieges', 'Six pièges à éviter et exercices de dernière révision', 'synthesis', 8, [
      ul(
        'Confondre chiffre d’affaires et valeur ajoutée : retirer les consommations intermédiaires pour calculer la VA.',
        'Confondre épargne et patrimoine : flux contre stock.',
        'Prendre l’optimum de Pareto pour une distribution juste : efficience et équité diffèrent.',
        'Croire qu’un virement crée toujours de la monnaie : il peut seulement la transférer.',
        'Confondre déficit et dette : flux annuel contre stock.',
        'Croire que la désinflation baisse les prix : elle ralentit leur hausse.',
      ),
      table(['Exercice', 'Réponse minimale'], [
        ['Expliquer une externalité et deux outils de correction', 'Pollution ; taxe ou norme'],
        ['Dessiner verbalement la transmission d’une hausse de taux', 'Taux, puis crédit, puis demande'],
        ['Calculer un taux de couverture', 'X / M × 100'],
        ['Distinguer avantage absolu et comparatif', 'Productivité absolue contre coût d’opportunité relatif'],
        ['Relance moins efficace en économie ouverte ?', 'Une partie des dépenses supplémentaires porte sur des importations'],
      ], 'Exercices de dernière révision'),
      h('Testez-vous'),
      X.match('eco-m15', [], [['Épargne', 'Flux'], ['Patrimoine', 'Stock'], ['Déficit', 'Flux annuel'], ['Dette', 'Stock à une date']], 'Flux ou stock ?', 'Reliez chaque grandeur à sa nature'),
    ]),

    page('redaction', 'Entraînement : questions prioritaires', 'open', 6, [
      X.open('eco-r1', [], 'Expliquez les fonctions de la monnaie et les mécanismes de création monétaire.', { kind: 'question', minutes: 15 }),
      X.open('eco-r2', [], 'Pourquoi l’État intervient-il face aux défaillances du marché ?', { kind: 'question', minutes: 15 }),
      X.open('eco-r3', [], 'Quels instruments permettent de lutter contre l’inflation et le chômage ?', { kind: 'question', minutes: 15 }),
      X.open('eco-r4', [], 'Les inégalités sont-elles uniquement économiques ?', { kind: 'question', minutes: 15 }),
    ]),
  ],
});

export const pEco = withPageChapters(raw, { prep: 'Méthode et pièges', pieges: 'Méthode et pièges', redaction: 'Méthode et pièges' });

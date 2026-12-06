import { session, page, h, p, ul, ol, def, info, tip, warn, exam, method, ex, table, flow, figure, X } from '../helpers';
import type { Session } from '../../src/core/schema';

/**
 * Cours « Finances publiques — cahier complet de révision, M1 Administration publique »
 * fourni par l'utilisateur (PDF, 13 pages). Contenu repris fidèlement, sans ajout de
 * références, de chiffres ou de citations extérieurs au document.
 */
const N = {
  cons: 'fp.consentement',
  proc: 'fp.procedure',
  pil: 'fp.pilotage',
  ue: 'fp.regles-ue',
  imp: 'fp.impact',
  eval: 'fp.evaluation',
  lolf: 'fp.lolf',
  princ: 'fp.principes',
  def: 'fp.deficit',
  dette: 'fp.dette',
  rec: 'fp.recettes',
};

const fpM1Raw = session({
  id: 'p-fp-m1',
  week: 1,
  day: 3,
  order: 1,
  optional: true,
  subject: 'finances-publiques',
  goal: 'partiel-fp',
  title: 'Partiel Finances publiques — cahier complet de révision (M1)',
  summary: 'Votre cours en six thèmes : consentement à l’impôt, procédure budgétaire, pilotage, contrainte européenne, impact du budget, évaluation. Avec fiche de synthèse, 15 questions de contrôle, QCM et sujets rédigés.',
  durationMin: 144,
  status: 'verifie',
  notions: [N.cons, N.proc, N.pil, N.ue, N.imp, N.eval, N.lolf, N.princ, N.def, N.dette, N.rec],
  exams: ['partiels', 'inet'],
  sources: [
    { label: 'Cahier complet de révision — Finances publiques, M1 Administration publique (cours fourni)', kind: 'manuel', verified: true },
    { label: 'Direction du Budget — préparation et examen du PLF, comprendre le budget, performance et LOLF, RAP', url: 'https://www.budget.gouv.fr/', kind: 'officiel', verified: false },
    { label: 'Cour des comptes — rapport 2026 sur la situation et les perspectives des finances publiques', url: 'https://www.ccomptes.fr/', kind: 'officiel', verified: false },
    { label: 'Conseil de l’Union européenne — cadre de gouvernance économique', url: 'https://www.consilium.europa.eu/', kind: 'officiel', verified: false },
  ],
  pages: [
    page('methode', 'Le programme et la méthode du partiel', 'intro', 6, [
      p(`**Objectif** : maîtriser les six thèmes du programme, comprendre les mécanismes budgétaires français et européens, et savoir construire des réponses argumentées au partiel.`),
      ol(
        'Le consentement à l’impôt',
        'La procédure budgétaire',
        'Le pilotage des finances publiques',
        'La contrainte budgétaire européenne',
        'L’impact du budget sur les politiques publiques',
        'L’évaluation des politiques publiques',
      ),
      method(`**Réponse de 20 à 25 lignes** : définir les termes, expliquer le mécanisme, donner un fondement juridique ou institutionnel, développer deux ou trois arguments, illustrer par un exemple, terminer par une réponse claire à la question.\n\n**Réponse de 35 à 40 lignes** : ajouter une vraie problématique et organiser le développement en deux parties. Éviter les listes de mots-clés sans explication.`, 'Comment réussir une question de finances publiques'),
      table(['Partie', 'Contenu'], [
        ['Introduction', 'Contexte + définition + problématique + annonce du raisonnement'],
        ['Développement', 'I. Principe / fonctionnement ; II. Limites / enjeux / évolutions'],
        ['Conclusion', 'Réponse directe + ouverture courte'],
      ], 'Plan simple et efficace'),
      warn(`Les données chiffrées sont datées et doivent être replacées dans leur année. Ce cahier ne remplace pas les consignes particulières de votre enseignant.`, 'Fiabilité des données'),
      h('Les indispensables à maîtriser'),
      ul(
        'DDHC, articles 13 et 14 ; Constitution, articles 34, 40 et 47 ; LOLF du 1er août 2001.',
        'Procédure : Gouvernement prépare, Parlement autorise, administrations exécutent, institutions contrôlent.',
        'Mission / programme / action ; LFI / LFR / loi relative aux résultats de la gestion et portant approbation des comptes.',
        'Déficit = flux sur une période ; dette = stock à une date ; déficit public = ensemble des administrations publiques.',
        'Références européennes : 3 % du PIB pour le déficit et 60 % pour la dette ; réforme de gouvernance 2024.',
        'Trois fonctions économiques : allocation, redistribution, stabilisation ; efficacité ≠ efficience.',
      ),
      h('Questions d’entraînement prioritaires'),
      ol(
        'Expliquez le consentement à l’impôt et la portée des articles 13 et 14 de la DDHC.',
        'Présentez les étapes de la procédure budgétaire et le rôle du Parlement.',
        'Pourquoi le pilotage des finances publiques est-il indispensable ?',
        'La contrainte européenne limite-t-elle la souveraineté budgétaire ?',
        'En quoi le budget est-il un instrument de politique publique ?',
        'Pourquoi évaluer les politiques publiques ?',
      ),
      tip(`Je peux définir chaque notion sans regarder le cours · je sais citer les références et expliquer leur utilité · je peux donner un exemple concret et une limite · je sais rédiger dans le format demandé · j’ai refait les questions où je m’étais trompé.`, 'Auto-évaluation avant l’épreuve'),
    ]),

    page('notions', 'Notions à ne jamais confondre et principes budgétaires', 'definitions', 9, [
      def('Budget', `Document qui prévoit et autorise recettes et dépenses sur une période, généralement l’année.`),
      def('Déficit', `Sur une période, dépenses supérieures aux recettes.`, N.def),
      def('Dette', `Stock d’engagements financiers accumulés à une date donnée.`, N.dette),
      def('Déficit public', `Solde de l’ensemble des administrations publiques (État, administrations publiques locales et administrations de sécurité sociale), et non du seul budget de l’État.`, N.def),
      def('Prélèvements obligatoires', `Impôts et cotisations sociales effectives reçus par les administrations publiques et les institutions de l’Union européenne, sans contrepartie directe équivalente.`, N.rec),
      table(['Principe', 'Contenu'], [
        ['Annualité', 'Autorisation budgétaire donnée pour une année'],
        ['Unité', 'Présenter les recettes et dépenses dans un document d’ensemble, sous réserve d’exceptions'],
        ['Universalité', 'Non-compensation entre recettes et dépenses et non-affectation de principe des recettes'],
        ['Spécialité', 'Crédits votés selon une destination déterminée'],
        ['Sincérité', 'Prévisions établies de façon sincère, sans volonté de fausser les grandes lignes de l’équilibre'],
      ], 'Les grands principes budgétaires'),
      h(`Testez-vous`),
      X.mcq('fpm1-q13', [N.princ], 'Le principe d’universalité signifie :', ['Autorisation budgétaire donnée pour une année', 'Non-compensation entre recettes et dépenses et non-affectation de principe des recettes', 'Crédits votés selon une destination déterminée', 'Prévisions établies de façon sincère'], 1, 'Universalité : non-compensation et non-affectation de principe des recettes.', 1),
      X.fill('fpm1-f0', [N.princ], `[[Annualité]] : autorisation donnée pour une année. [[Spécialité]] : crédits votés selon une destination déterminée. [[Sincérité]] : prévisions établies sans volonté de fausser les grandes lignes de l’équilibre. [[Unité]] : recettes et dépenses présentées dans un document d’ensemble.`, 'Les grands principes budgétaires.', 'Complétez avec le nom du principe'),
    ]),

    page('theme1', 'Thème 1 — Le consentement à l’impôt', 'lesson', 15, [
      def('Consentement à l’impôt', `Principe selon lequel la contribution publique est autorisée par les citoyens eux-mêmes ou par leurs représentants. Dans une démocratie représentative, il s’exerce principalement par le **vote de la loi**, et notamment de la loi de finances. Il ne signifie pas que chaque contribuable choisit individuellement ses impôts : l’impôt demeure obligatoire dès lors qu’il est légalement institué.`, N.cons),
      table(['Texte', 'Contenu'], [
        ['Article 13 de la DDHC (1789)', 'La contribution commune est nécessaire pour l’entretien de la force publique et les dépenses d’administration ; elle doit être répartie entre les citoyens selon leurs facultés.'],
        ['Article 14 de la DDHC', 'Les citoyens ont le droit de constater, par eux-mêmes ou leurs représentants, la nécessité de la contribution publique, de la consentir, d’en suivre l’emploi et d’en déterminer les modalités.'],
        ['Article 34 de la Constitution', 'La loi fixe les règles concernant l’assiette, le taux et les modalités de recouvrement des impositions de toutes natures.'],
      ], 'Les fondements juridiques'),
      p(`**Pourquoi l’impôt est-il nécessaire ?** Il finance les fonctions régaliennes (police, justice, défense), les services collectifs (éducation, santé, infrastructures), les prestations de solidarité et les investissements publics. Il permet aussi une **redistribution** des revenus : les prélèvements et les transferts modifient la répartition des ressources entre ménages.`),
      ul(
        'Le niveau des prélèvements peut être ressenti comme excessif et réduire le revenu disponible.',
        'Le sentiment d’injustice apparaît lorsque les citoyens estiment que la charge est mal répartie ou que certains échappent à l’effort commun.',
        'La complexité fiscale rend le système difficile à comprendre.',
        'Le manque de visibilité sur l’utilisation des recettes peut alimenter la défiance.',
        'La fraude et l’évasion fiscales perçues comme insuffisamment combattues peuvent affaiblir le civisme fiscal.',
      ),
      tip(`Leviers pour renforcer l’acceptation : justice fiscale, simplicité des règles, lutte contre la fraude, transparence sur l’usage des fonds publics, qualité des services financés. L’efficacité de la dépense publique compte autant que le prélèvement lui-même : les citoyens acceptent plus facilement l’impôt lorsqu’ils comprennent son utilité collective.`, 'Comment renforcer l’acceptation de l’impôt ?'),
      exam(`Le consentement à l’impôt conserve un fondement juridique fort (DDHC, Constitution, vote parlementaire), mais l’adhésion sociale dépend aussi de la justice ressentie, de la transparence et de la confiance dans l’action publique.`, 'À retenir pour le partiel'),
      ex(`**Sujet : Le consentement à l’impôt a-t-il encore un sens aujourd’hui ?**\n\nL’impôt est indispensable au financement des services publics et à la solidarité nationale. Le consentement à l’impôt, consacré par les articles 13 et 14 de la DDHC de 1789, signifie que la contribution publique est autorisée par les citoyens ou leurs représentants. Aujourd’hui, ce principe demeure essentiel : le Parlement vote la loi de finances et autorise les recettes nécessaires à l’action de l’État. L’impôt permet de financer l’éducation, la santé, la sécurité, la justice et les politiques de redistribution. Il traduit donc un choix collectif.\n\nToutefois, son acceptation peut être fragilisée. Certains contribuables jugent les prélèvements trop élevés, d’autres dénoncent une répartition injuste de l’effort fiscal. La complexité des règles et le manque de compréhension de l’utilisation des recettes peuvent également nourrir la défiance. Le consentement juridique ne garantit donc pas automatiquement l’adhésion de tous.\n\nEn conclusion, le consentement à l’impôt conserve tout son sens démocratique, mais il doit être entretenu par une fiscalité perçue comme équitable, une dépense publique efficace et une information transparente.`, 'Question probable et réponse construite'),
      h(`Testez-vous`),
      X.mcq('fpm1-q14', [N.cons], 'Selon l’article 13 de la DDHC, la contribution commune doit être répartie :', ['À parts égales entre tous', 'Entre les citoyens selon leurs facultés', 'Selon le lieu de résidence', 'Librement par chaque administration'], 1, 'Article 13 : répartition entre les citoyens selon leurs facultés.'),
      X.mcq('fpm1-q15', [N.cons], 'Lequel de ces éléments n’est PAS présenté par le cours comme un facteur de fragilisation du consentement ?', ['La complexité fiscale', 'Le sentiment d’injustice', 'La fraude et l’évasion perçues comme insuffisamment combattues', 'Le vote de la loi de finances par le Parlement'], 3, 'Le vote parlementaire est au contraire le mode d’expression du consentement.'),
      X.fill('fpm1-f1', [N.cons], `Le consentement à l’impôt est consacré par les articles [[13]] et [[14]] de la DDHC de [[1789]]. L’article [[34]] de la Constitution prévoit que la [[loi]] fixe l’assiette, le taux et les modalités de recouvrement des impositions de toutes natures.`, 'DDHC art. 13 et 14 ; Constitution art. 34.', 'Complétez'),
    ]),

    page('theme2', 'Thème 2 — La procédure budgétaire', 'lesson', 18, [
      p(`**Qui prépare et qui vote ?** Le **Gouvernement** prépare le projet de loi de finances (PLF), sous la coordination du ministère chargé des Finances et de la **Direction du Budget**, avec les ministères dépensiers. Le **Parlement** examine et vote la loi de finances. Le **Conseil d’État** rend un avis juridique sur le projet ; le **Haut Conseil des finances publiques (HCFP)** rend un avis public sur les hypothèses macroéconomiques et la cohérence des prévisions.`, ),
      p(`**Préparation** : elle commence plusieurs mois avant l’année budgétaire — échanges avec les ministères, estimation des recettes et dépenses, conférences budgétaires, arbitrages gouvernementaux, finalisation du texte et de ses annexes. Le PLF est présenté au Conseil des ministres puis transmis au Parlement **au plus tard le premier mardi d’octobre**, conformément au cadre organique.`),
      p(`**Examen parlementaire** : l’Assemblée nationale est saisie en premier, le Sénat examine ensuite le texte. En cas de désaccord, une commission mixte paritaire peut rechercher un compromis. L’**article 47 de la Constitution** prévoit un délai global de **70 jours** pour l’examen du PLF. Le Parlement se prononce notamment sur les recettes puis les dépenses. Le droit d’amendement existe mais est encadré, en particulier par l’**article 40 de la Constitution**, qui limite les amendements parlementaires diminuant les ressources publiques ou aggravant les charges publiques dans les conditions prévues par cet article.`),
      def('LOLF', `Loi organique relative aux lois de finances du **1er août 2001**, entrée pleinement en application pour le **budget 2006**. Elle a renforcé la logique de **performance** et la lisibilité du budget. Le budget de l’État est structuré par **missions, programmes et actions**.`, N.lolf),
      table(['Niveau', 'Rôle'], [
        ['Mission', 'Grande politique publique ; unité de vote des crédits'],
        ['Programme', 'Regroupe les crédits autour d’objectifs et d’un responsable'],
        ['Action', 'Précise la destination des moyens'],
      ], 'Mission, programme, action'),
      table(['Catégorie', 'Objet'], [
        ['Loi de finances initiale (LFI)', 'Prévoit et autorise les ressources et les charges de l’État pour l’année'],
        ['Loi de finances rectificative (LFR)', 'Modifie en cours d’année les prévisions de recettes et les autorisations de dépenses'],
        ['Loi relative aux résultats de la gestion et portant approbation des comptes (anciennement loi de règlement)', 'Intervient après l’exécution pour constater les résultats et approuver les comptes'],
      ], 'Les principales catégories de lois de finances'),
      p(`**Exécution et contrôle** : après promulgation, le budget est exécuté par les administrations. Les **ordonnateurs** décident et prescrivent les opérations de recettes et de dépenses ; les **comptables publics** exécutent les opérations qui leur sont confiées et assurent les contrôles relevant de leurs fonctions. Le Parlement contrôle l’exécution, notamment avec les **rapports annuels de performances (RAP)**, et la **Cour des comptes** assiste le Parlement et le Gouvernement dans le contrôle de l’exécution des lois de finances.`),
      flow([
        { label: 'Préparation', text: 'Gouvernement' },
        { label: 'Avis', text: 'HCFP et Conseil d’État' },
        { label: 'Dépôt du PLF', text: 'Au Parlement' },
        { label: 'Examen', text: 'Assemblée nationale puis Sénat' },
        { label: 'Adoption', text: 'Et contrôle constitutionnel éventuel' },
        { label: 'Promulgation' },
        { label: 'Exécution' },
        { label: 'Contrôle et évaluation' },
      ], 'Schéma à mémoriser'),
      ex(`**Présentez les grandes étapes de la procédure budgétaire.**\n\nLe budget de l’État est préparé par le Gouvernement, qui évalue les ressources et les besoins des ministères et arbitre entre les priorités. Le projet de loi de finances est finalisé, accompagné de documents explicatifs et soumis notamment à l’avis du HCFP et du Conseil d’État. Il est ensuite déposé au Parlement au plus tard le premier mardi d’octobre. L’Assemblée nationale est saisie en premier, puis le Sénat. Les assemblées examinent les recettes et les dépenses et peuvent amender le texte dans les limites constitutionnelles. L’article 47 de la Constitution encadre cet examen dans un délai de 70 jours. Après adoption, le Conseil constitutionnel peut être saisi, puis la loi est promulguée. Le budget est exécuté par les administrations et fait l’objet d’un contrôle parlementaire et juridictionnel, notamment par la Cour des comptes.`, 'Question probable'),
      h(`Testez-vous`),
      X.mcq('fpm1-q16', [N.proc], 'Qui rend un avis public sur les hypothèses macroéconomiques et la cohérence des prévisions du PLF ?', ['Le Conseil d’État', 'Le Haut Conseil des finances publiques', 'La Cour des comptes', 'Le Sénat'], 1, 'Le Conseil d’État rend un avis juridique ; le HCFP un avis public sur les hypothèses macroéconomiques.'),
      X.mcq('fpm1-q17', [N.proc], 'La loi de finances rectificative :', ['Constate les résultats après l’exécution', 'Modifie en cours d’année les prévisions de recettes et les autorisations de dépenses', 'Fixe une trajectoire pluriannuelle', 'Est votée avant la loi de finances initiale'], 1, 'LFR : modification en cours d’année.'),
      X.fill('fpm1-f2', [N.proc, N.lolf], `La LOLF de [[2001]] structure le budget de l’État en [[missions]], [[programmes]] et [[actions]]. Le PLF est transmis au Parlement au plus tard le premier [[mardi]] d’octobre ; l’article [[47]] de la Constitution prévoit un délai global de [[70]] jours pour son examen.`, 'LOLF du 1er août 2001 ; article 47 : 70 jours.', 'Complétez'),
    ]),

    page('theme3', 'Thème 3 — Le pilotage des finances publiques', 'lesson', 16, [
      def('Pilotage des finances publiques', `Prévoir, suivre et maîtriser les recettes, les dépenses, le déficit et la dette des administrations publiques, tout en finançant les politiques publiques. Il suppose des objectifs pluriannuels, des outils de suivi, des arbitrages et une responsabilité des gestionnaires.`, N.pil),
      table(['Acteur', 'Rôle'], [
        ['Gouvernement et ministère chargé des Finances', 'Définissent la stratégie budgétaire et préparent les textes financiers'],
        ['Direction du Budget', 'Prépare le budget de l’État, suit son exécution et conseille les arbitrages'],
        ['Parlement', 'Autorise les recettes et dépenses, contrôle et évalue'],
        ['Haut Conseil des finances publiques', 'Apprécie notamment le réalisme des prévisions et la cohérence des trajectoires'],
        ['Cour des comptes', 'Contrôle, certifie les comptes de l’État, évalue des politiques et informe le Parlement et les citoyens'],
        ['Responsables de programme et gestionnaires', 'Mettent en œuvre les crédits et rendent compte des résultats'],
      ], 'Les principaux acteurs'),
      table(['Outil', 'Fonction'], [
        ['Programmation pluriannuelle', 'Fixe une trajectoire sur plusieurs années, notamment par les lois de programmation des finances publiques'],
        ['Prévision budgétaire', 'Estime recettes, dépenses, croissance, inflation et taux d’intérêt'],
        ['Suivi de l’exécution', 'Compare régulièrement les dépenses et recettes réalisées aux prévisions'],
        ['Contrôle de gestion', 'Suit les coûts, les activités et les résultats'],
        ['Indicateurs de performance', 'Mesurent l’atteinte des objectifs'],
        ['Revues de dépenses', 'Examinent les politiques et dispositifs pour identifier les économies ou améliorations possibles'],
      ], 'Les outils de pilotage'),
      warn(`Le **déficit** est un **flux** mesuré sur une période : lorsque les dépenses dépassent les recettes, le solde est négatif. La **dette** est un **stock** accumulé à une date donnée, résultant des emprunts passés et d’autres ajustements. Des déficits répétés contribuent généralement à augmenter la dette, mais l’évolution de la dette dépend aussi d’autres facteurs, dont les **ajustements stock-flux**.`, 'Déficit et dette : deux notions différentes'),
      figure('Déficit public 2025 (administrations publiques)', '152,5 Md€, soit 5,1 % du PIB', 'Cour des comptes, rapport publié en 2026 sur la situation et les perspectives des finances publiques (chiffre repris du cours)', '2025'),
      figure('Dette publique fin 2025', '115,7 % du PIB, soit environ 3 460 Md€', 'Cour des comptes, rapport publié en 2026 (chiffre repris du cours)', '2025'),
      figure('Charge d’intérêts de la dette', '65,7 Md€', 'Cour des comptes, rapport publié en 2026 (chiffre repris du cours)', '2025'),
      warn(`Ces données concernent les administrations publiques et **l’année 2025** : elles ne doivent pas être présentées comme des chiffres 2026 définitifs.`, 'Attention à la date'),
      info(`Un bon pilotage ne consiste pas seulement à couper les dépenses. Il faut assurer la soutenabilité de la dette, préserver les investissements utiles, anticiper les risques économiques et mesurer si l’argent public produit les résultats attendus.`, 'Ce qu’il faut savoir expliquer'),
      ex(`**Pourquoi le pilotage des finances publiques est-il devenu essentiel ?**\n\nLe pilotage des finances publiques est essentiel car l’État doit financer des besoins collectifs tout en maîtrisant son déficit et sa dette. Il repose sur la programmation pluriannuelle, la prévision des recettes et des dépenses, le suivi de l’exécution et l’évaluation des résultats. Plusieurs acteurs interviennent : le Gouvernement et la Direction du Budget préparent et suivent le budget, le Parlement autorise et contrôle, le HCFP apprécie les hypothèses et la Cour des comptes contrôle et informe. Le pilotage doit éviter les dérapages, anticiper les chocs économiques et garantir la soutenabilité à moyen terme. Il doit toutefois préserver les dépenses qui soutiennent la croissance, la cohésion sociale et les transitions. L’enjeu est donc de concilier discipline budgétaire et efficacité de l’action publique.`, 'Question probable'),
      h(`Testez-vous`),
      X.mcq('fpm1-q18', [N.pil], 'Le pilotage des finances publiques suppose notamment :', ['Des objectifs pluriannuels, des outils de suivi, des arbitrages et une responsabilité des gestionnaires', 'Uniquement des coupes dans les dépenses', 'La suppression du vote parlementaire', 'Un budget exactement équilibré chaque année'], 0, 'Un bon pilotage ne consiste pas seulement à couper les dépenses.', 1),
      X.mcq('fpm1-q19', [N.pil], 'Quel outil compare régulièrement les dépenses et recettes réalisées aux prévisions ?', ['Les revues de dépenses', 'Le suivi de l’exécution', 'La programmation pluriannuelle', 'Les indicateurs de performance'], 1, 'Suivi de l’exécution.'),
      X.mcq('fpm1-q20', [N.dette], 'D’après le rapport de la Cour des comptes publié en 2026 (cité par le cours), la dette publique atteint fin 2025 :', ['60 % du PIB', '5,1 % du PIB', '115,7 % du PIB', '152,5 % du PIB'], 2, '115,7 % du PIB (environ 3 460 Md€). 5,1 % du PIB est le déficit 2025 (152,5 Md€). Toujours citer l’année et la source.'),
      X.fill('fpm1-f3', [N.def, N.dette], `Le déficit est un [[flux]] mesuré sur une période ; la dette est un [[stock]] accumulé à une date donnée. Des déficits répétés augmentent généralement la dette, mais son évolution dépend aussi des ajustements [[stock-flux|stock flux]].`, 'Flux / stock : la distinction la plus demandée.', 'Complétez'),
    ]),

    page('theme4', 'Thème 4 — La contrainte budgétaire européenne', 'lesson', 15, [
      p(`**Pourquoi des règles européennes ?** Les États de la zone euro partagent une monnaie et une politique monétaire, mais conservent des politiques budgétaires nationales. Les règles européennes visent à **coordonner** ces politiques, **prévenir les déficits excessifs** et limiter les risques qu’une situation budgétaire nationale déstabilise l’ensemble de l’Union économique et monétaire.`),
      def('Valeurs de référence', `Un **déficit public de 3 % du PIB** et une **dette publique de 60 % du PIB**. Elles figurent dans le **protocole n° 12** annexé aux traités. Ce sont des références de surveillance, et non une règle selon laquelle chaque budget national devrait être exactement équilibré chaque année.`, N.ue),
      def('Pacte de stabilité et de croissance (PSC)', `Organise la surveillance des politiques budgétaires : un **volet préventif** (surveillance des trajectoires) et un **volet correctif** lorsqu’un déficit ou une dette sont jugés excessifs. Les États transmettent des documents de programmation et font l’objet d’une surveillance par la Commission européenne et le Conseil.`, N.ue),
      def('Réforme de la gouvernance économique (2024)', `Elle conserve les références de 3 % et 60 %, mais met davantage l’accent sur des **trajectoires budgétaires pluriannuelles propres à chaque pays**. Pour les États dont le déficit ou la dette dépassent les valeurs de référence, la Commission propose une **trajectoire de dépenses nettes** tenant compte de la situation nationale. Les **plans budgétaires et structurels à moyen terme** articulent ajustement budgétaire, réformes et investissements.`, N.ue),
      def('Procédure de déficit excessif', `Lorsqu’un État ne respecte pas les critères, elle peut être engagée. Le Conseil adresse des recommandations et fixe une trajectoire de correction. Le non-respect des recommandations peut conduire à des mesures renforcées et, dans certains cas, à des sanctions. La procédure tient compte de la situation économique, de la soutenabilité de la dette et des facteurs pertinents prévus par le cadre européen.`, N.ue),
      table(['Avantages', 'Limites'], [
        ['Discipline commune', 'Risque de politiques trop restrictives en période de faible croissance'],
        ['Prévention des déséquilibres', 'Marge de manœuvre nationale réduite'],
        ['Confiance dans la monnaie commune', 'Difficulté à distinguer dépenses courantes et investissements utiles'],
        ['Soutenabilité de la dette et coordination des politiques économiques', 'Arbitrages politiques complexes'],
      ], 'Avantages et limites de la contrainte européenne'),
      exam(`Les repères de 3 % de déficit et 60 % de dette restent centraux. Depuis la réforme de 2024, le cadre repose davantage sur des trajectoires nationales pluriannuelles de dépenses nettes, avec une surveillance européenne renforcée.`, 'À retenir'),
      ex(`**La contrainte budgétaire européenne limite-t-elle la souveraineté des États ?**\n\nLes règles européennes encadrent les politiques budgétaires nationales afin de préserver la stabilité de l’Union économique et monétaire. Les références de 3 % du PIB pour le déficit et de 60 % pour la dette constituent des repères communs. La réforme de 2024 a renforcé une approche pluriannuelle et différenciée, fondée sur des trajectoires de dépenses nettes adaptées à la situation de chaque État. Cette surveillance peut limiter les choix budgétaires nationaux, car les gouvernements doivent tenir compte des recommandations et procédures européennes. Toutefois, elle vise aussi à prévenir les crises de dette et à protéger la stabilité économique commune. La contrainte européenne réduit donc certaines marges de manœuvre, mais elle n’abolit pas la souveraineté budgétaire : elle l’inscrit dans des engagements collectifs négociés.`, 'Question probable'),
      h(`Testez-vous`),
      X.mcq('fpm1-q21', [N.ue], 'Le Pacte de stabilité et de croissance comprend :', ['Un volet préventif et un volet correctif', 'Un volet fiscal et un volet social', 'Uniquement des sanctions automatiques', 'Un budget fédéral européen'], 0, 'Surveillance préventive des trajectoires et procédure corrective.'),
      X.mcq('fpm1-q22', [N.ue], 'Dans la procédure de déficit excessif, qui adresse des recommandations et fixe une trajectoire de correction ?', ['Le Parlement européen', 'Le Conseil', 'La Banque centrale européenne', 'La Cour des comptes'], 1, 'Le Conseil adresse des recommandations et fixe une trajectoire de correction.'),
      X.fill('fpm1-f4', [N.ue], `Les valeurs de référence sont un déficit public de [[3]] % du PIB et une dette publique de [[60]] % du PIB, inscrites dans le protocole n° [[12]]. Depuis la réforme de [[2024]], le cadre repose davantage sur des trajectoires de [[dépenses nettes]].`, '3 % / 60 % ; protocole n° 12 ; réforme 2024.', 'Complétez'),
    ]),

    page('theme5', 'Thème 5 — L’impact du budget sur les politiques publiques', 'lesson', 14, [
      p(`**Le budget est un instrument politique.** Ce n’est pas seulement un tableau comptable : il traduit les priorités d’un gouvernement. En décidant de financer davantage l’éducation, la défense, la santé, la transition écologique ou les transports, les pouvoirs publics orientent l’action collective. Les choix budgétaires traduisent des **arbitrages** entre des besoins nombreux et des ressources limitées.`),
      table(['Fonction', 'Contenu'], [
        ['Allocation', 'Financer les biens et services collectifs et corriger certaines défaillances du marché (sécurité, éclairage public, recherche)'],
        ['Redistribution', 'Réduire les inégalités de revenus et de conditions de vie par les impôts, prestations et services publics'],
        ['Stabilisation', 'Soutenir l’activité et l’emploi en période de ralentissement, ou contribuer à maîtriser les tensions inflationnistes selon la situation économique'],
      ], 'Les trois grandes fonctions économiques des finances publiques'),
      ul(
        '**Dépenses de fonctionnement** : fonctionnement quotidien des administrations et services.',
        '**Dépenses de personnel** : rémunérations et charges des agents publics.',
        '**Dépenses d’intervention** : subventions, aides, prestations et transferts.',
        '**Dépenses d’investissement** : infrastructures, équipements, bâtiments, recherche et projets de long terme.',
        '**Recettes fiscales** : impôts et taxes, qui peuvent financer l’action publique mais aussi modifier les comportements.',
      ),
      p(`**Effets économiques et sociaux** : une dépense publique peut soutenir la demande, l’emploi et l’activité, notamment en période de crise. Un investissement dans les transports ou l’éducation peut améliorer la productivité à long terme. Les transferts sociaux réduisent la pauvreté et amortissent les chocs. À l’inverse, une dépense mal ciblée ou inefficace peut produire peu de résultats, et un financement par endettement augmente les charges futures. Une hausse d’impôt peut financer des services mais aussi peser sur la consommation ou l’investissement selon son assiette et son niveau.`, ),
      p(`**Arbitrages et contraintes** : les décideurs arbitrent entre dépenses immédiates et investissements de long terme, entre efficacité économique et équité sociale, entre réduction du déficit et soutien à l’activité. Il faut aussi tenir compte des engagements européens, de la conjoncture, du vieillissement démographique, des transitions écologiques et du coût de la dette.`),
      ex(`Un investissement dans la **rénovation énergétique des bâtiments publics** représente une dépense aujourd’hui. Il peut cependant réduire les factures d’énergie à long terme, améliorer le confort des usagers et contribuer aux objectifs climatiques. Son intérêt doit être apprécié en comparant son coût, ses effets attendus et les résultats réellement obtenus.`, 'Exemple à mobiliser'),
      ex(`**En quoi le budget constitue-t-il un instrument de politique publique ?**\n\nLe budget traduit les priorités du gouvernement et donne aux administrations les moyens d’agir. Par les dépenses et les recettes, il remplit trois fonctions économiques : allocation des ressources, redistribution des revenus et stabilisation de l’activité. Il finance les services publics, les investissements, les aides et les politiques sociales. Il peut soutenir l’emploi et la croissance, réduire les inégalités ou accompagner les transitions. Toutefois, les ressources étant limitées, les pouvoirs publics doivent effectuer des choix entre priorités concurrentes et tenir compte du déficit, de la dette et des engagements européens. L’efficacité d’une politique ne dépend donc pas uniquement du montant dépensé, mais aussi de la qualité de sa conception, de son ciblage et de son évaluation.`, 'Question probable'),
      h(`Testez-vous`),
      X.mcq('fpm1-q23', [N.imp], 'Financer la sécurité, l’éclairage public ou la recherche relève de la fonction :', ['D’allocation', 'De redistribution', 'De stabilisation', 'De contrôle'], 0, 'Allocation : biens et services collectifs, correction de défaillances du marché.', 1),
      X.mcq('fpm1-q24', [N.imp], 'Les subventions, aides, prestations et transferts sont des dépenses :', ['De fonctionnement', 'De personnel', 'D’intervention', 'D’investissement'], 2, 'Dépenses d’intervention.'),
      X.mcq('fpm1-q25', [N.imp], 'Selon le cours, un financement par endettement :', ['N’a aucun coût', 'Augmente les charges futures', 'Réduit automatiquement la dette', 'Est réservé aux collectivités'], 1, 'Il augmente les charges futures.'),
      X.fill('fpm1-f5', [N.imp], `Les trois fonctions économiques des finances publiques sont l’[[allocation]], la [[redistribution]] et la [[stabilisation]]. Les dépenses d’[[investissement]] financent infrastructures, équipements, bâtiments et recherche.`, 'Allocation, redistribution, stabilisation.', 'Complétez'),
    ]),

    page('theme6', 'Thème 6 — L’évaluation des politiques publiques', 'lesson', 16, [
      def('Évaluation des politiques publiques', `Porter un jugement argumenté sur la conception, la mise en œuvre et les effets d’une intervention publique, au regard de ses objectifs, de ses moyens et des besoins auxquels elle répond. Elle cherche à savoir si une politique est pertinente, efficace, efficiente et cohérente, et si ses effets sont équitables et durables.`, N.eval),
      table(['Notion', 'Ce qu’elle fait'], [
        ['Contrôle', 'Vérifie la régularité et le respect des règles'],
        ['Audit', 'Examine les procédures, l’organisation, les risques et les dispositifs de maîtrise'],
        ['Suivi', 'Observe régulièrement l’avancement d’une action à partir d’indicateurs'],
        ['Évaluation', 'Analyse les résultats et les effets d’une politique, et cherche à expliquer dans quelle mesure ils sont liés à l’intervention publique'],
      ], 'Les notions à distinguer'),
      table(['Critère', 'Question posée'], [
        ['Pertinence', 'Les objectifs répondent-ils au problème identifié ?'],
        ['Cohérence', 'Les objectifs et les moyens sont-ils compatibles entre eux et avec les autres politiques ?'],
        ['Efficacité', 'Les objectifs ont-ils été atteints ?'],
        ['Efficience', 'Les résultats sont-ils obtenus au meilleur coût raisonnable ?'],
        ['Impact', 'Quels changements durables, voulus ou non, sont observés ?'],
        ['Durabilité', 'Les effets peuvent-ils se maintenir dans le temps ?'],
      ], 'Les principaux critères d’évaluation'),
      ol(
        'Définir la politique, le problème public et les questions évaluatives.',
        'Reconstituer la logique d’intervention : besoins, objectifs, moyens, activités, résultats attendus.',
        'Choisir des critères, indicateurs et méthodes de collecte.',
        'Recueillir et analyser les données quantitatives et qualitatives.',
        'Comparer les résultats aux objectifs et, lorsque c’est possible, établir ce qui peut être attribué à la politique.',
        'Formuler des conclusions et recommandations.',
        'Diffuser les résultats et suivre la mise en œuvre des recommandations.',
      ),
      p(`**Méthodes et acteurs** : les méthodes **quantitatives** utilisent notamment statistiques, enquêtes, comparaisons et indicateurs ; les méthodes **qualitatives** mobilisent entretiens, observations, études de cas et retours d’expérience. Les évaluations peuvent être conduites par des administrations, des organismes indépendants, des chercheurs ou des institutions de contrôle. En France, la **Cour des comptes**, les **inspections générales** et le **Parlement** contribuent à l’évaluation, selon leurs compétences.`),
      warn(`Il est parfois difficile d’isoler l’effet propre d’une politique, car de nombreux facteurs extérieurs influencent les résultats. Les données peuvent être incomplètes, les indicateurs mal choisis ou les objectifs trop généraux. Les effets à long terme sont difficiles à mesurer et les résultats peuvent être instrumentalisés politiquement. L’évaluation doit donc être transparente sur ses méthodes et ses limites.`, 'Les limites de l’évaluation'),
      ex(`Pour évaluer un dispositif de **formation des demandeurs d’emploi**, on ne compte pas seulement le nombre de personnes formées. On examine aussi le taux de retour à l’emploi, la qualité et la durée des emplois obtenus, les différences selon les publics, le coût par retour à l’emploi et la situation qui aurait existé sans le dispositif.`, 'Exemple simple'),
      ex(`**Pourquoi faut-il évaluer les politiques publiques ?**\n\nL’évaluation permet de savoir si une politique répond réellement au problème pour lequel elle a été créée et si les moyens publics sont utilisés efficacement. Elle examine la pertinence des objectifs, la cohérence des moyens, l’efficacité des résultats, l’efficience des dépenses et les impacts à long terme. Elle repose sur des données quantitatives et qualitatives et peut conduire à maintenir, modifier ou abandonner un dispositif. Elle renforce la transparence et la responsabilité des décideurs devant les citoyens et le Parlement. Toutefois, elle présente des limites : les effets d’une politique sont parfois difficiles à isoler, les données peuvent être insuffisantes et les résultats dépendent des méthodes choisies. Malgré ces difficultés, l’évaluation est indispensable pour améliorer la qualité de l’action publique et mieux utiliser l’argent des contribuables.`, 'Question probable'),
      h(`Testez-vous`),
      X.mcq('fpm1-q26', [N.eval], '« Les résultats sont-ils obtenus au meilleur coût raisonnable ? » correspond au critère :', ['D’efficacité', 'D’efficience', 'De pertinence', 'D’impact'], 1, 'Efficience. L’efficacité = atteinte des objectifs.'),
      X.mcq('fpm1-q27', [N.eval], 'Vérifier la régularité et le respect des règles, c’est :', ['L’évaluation', 'Le contrôle', 'Le suivi', 'L’audit'], 1, 'Contrôle.', 1),
      X.mcq('fpm1-q28', [N.eval], 'En France, selon le cours, contribuent à l’évaluation selon leurs compétences :', ['La Cour des comptes, les inspections générales et le Parlement', 'Uniquement le Conseil constitutionnel', 'Uniquement les ministères dépensiers', 'La Commission européenne seule'], 0, 'Cour des comptes, inspections générales, Parlement.'),
      X.fill('fpm1-f6', [N.eval], `Les critères d’évaluation sont la [[pertinence]], la [[cohérence]], l’[[efficacité]], l’[[efficience]], l’[[impact]] et la [[durabilité]].`, 'Les six critères.', 'Complétez'),
    ]),

    page('synthese', 'Fiche de synthèse et 15 questions de contrôle', 'synthesis', 10, [
      table(['Thème', 'Idée centrale', 'Mots-clés / références'], [
        ['Consentement à l’impôt', 'L’impôt est autorisé démocratiquement et finance les besoins collectifs.', 'DDHC art. 13 et 14 ; Constitution art. 34 ; justice fiscale ; civisme fiscal'],
        ['Procédure budgétaire', 'Le Gouvernement prépare, le Parlement autorise, les administrations exécutent, les institutions contrôlent.', 'PLF ; LFI ; LOLF ; 70 jours ; missions/programmes/actions ; RAP'],
        ['Pilotage', 'Prévoir, suivre et maîtriser les finances publiques dans la durée.', 'Déficit ; dette ; programmation ; HCFP ; Direction du Budget ; Cour des comptes'],
        ['Contrainte européenne', 'Coordonner les budgets et prévenir les déséquilibres excessifs.', '3 % du PIB ; 60 % du PIB ; PSC ; réforme 2024 ; dépenses nettes'],
        ['Impact du budget', 'Le budget oriente l’action publique et remplit des fonctions économiques.', 'Allocation ; redistribution ; stabilisation ; arbitrages ; investissement'],
        ['Évaluation', 'Mesurer les résultats et les effets pour améliorer l’action publique.', 'Pertinence ; cohérence ; efficacité ; efficience ; impact ; durabilité'],
      ], 'Les 6 thèmes en un coup d’œil'),
      tip(`Retournez chaque carte : répondez à voix haute **avant** de regarder la réponse. Les cartes sont ensuite reprises dans vos révisions espacées.`, '15 questions pour vérifier que vous maîtrisez le cours'),
      X.card('fpm1-c01', [N.def, N.dette], 'Quelle différence entre déficit et dette publique ?', 'Le déficit est un flux annuel ; la dette est un stock à une date donnée.'),
      X.card('fpm1-c02', [N.cons], 'Que prévoient les articles 13 et 14 de la DDHC ?', 'Article 13 : nécessité et répartition selon les facultés ; article 14 : consentement et contrôle de l’emploi.'),
      X.card('fpm1-c03', [N.cons], 'Quel rôle l’article 34 de la Constitution attribue-t-il à la loi en matière fiscale ?', 'La loi fixe l’assiette, le taux et les modalités de recouvrement des impositions.'),
      X.card('fpm1-c04', [N.proc], 'Qui prépare le PLF et qui le vote ?', 'Le Gouvernement prépare ; le Parlement examine et vote.'),
      X.card('fpm1-c05', [N.proc], 'Que prévoit le délai de 70 jours de l’article 47 de la Constitution ?', 'Le Parlement dispose d’un délai constitutionnel global de 70 jours pour examiner le PLF.'),
      X.card('fpm1-c06', [N.lolf], 'Que signifie LOLF et quel changement majeur introduit-elle ?', 'Loi organique relative aux lois de finances ; elle renforce la logique de performance et la présentation par missions/programmes/actions.'),
      X.card('fpm1-c07', [N.lolf], 'Quelle différence entre mission, programme et action ?', 'Mission : grande politique et unité de vote ; programme : objectifs et responsable ; action : destination plus précise des crédits.'),
      X.card('fpm1-c08', [N.pil, N.proc], 'Quel est le rôle du HCFP ?', 'Il rend des avis sur les prévisions macroéconomiques et la cohérence des trajectoires de finances publiques.'),
      X.card('fpm1-c09', [N.def], 'Quelle différence entre déficit public et déficit budgétaire de l’État ?', 'Le déficit public couvre l’ensemble des administrations publiques ; le déficit budgétaire de l’État ne concerne que le budget de l’État.'),
      X.card('fpm1-c10', [N.ue], 'Quelles sont les références européennes de déficit et de dette ?', '3 % du PIB pour le déficit et 60 % pour la dette.'),
      X.card('fpm1-c11', [N.ue], 'Qu’a changé la réforme européenne de gouvernance de 2024 ?', 'Elle renforce les trajectoires pluriannuelles différenciées de dépenses nettes et la surveillance.'),
      X.card('fpm1-c12', [N.imp], 'Quelles sont les trois fonctions économiques des finances publiques ?', 'Allocation, redistribution, stabilisation.'),
      X.card('fpm1-c13', [N.imp], 'Comment le budget peut-il réduire les inégalités ?', 'Par les impôts, prestations et services publics.'),
      X.card('fpm1-c14', [N.eval], 'Quelle différence entre efficacité et efficience ?', 'Efficacité : atteindre les objectifs ; efficience : obtenir les résultats au meilleur coût raisonnable.'),
      X.card('fpm1-c15', [N.eval], 'Pourquoi une évaluation ne se limite-t-elle pas à compter les dépenses ?', 'Il faut mesurer les résultats et impacts, pas seulement les moyens consommés.'),
    ]),

    page('exercices', 'Exercices : QCM, vrai/faux, associations', 'exercises', 13, [
      X.mcq('fpm1-q01', [N.cons], 'Le consentement à l’impôt signifie que :', ['Chaque contribuable choisit individuellement ses impôts', 'La contribution publique est autorisée par les citoyens ou leurs représentants, notamment par le vote de la loi de finances', 'L’impôt n’est obligatoire qu’après accord du contribuable', 'Seul le Gouvernement fixe l’impôt'], 1, 'L’impôt demeure obligatoire dès lors qu’il est légalement institué : le consentement s’exerce par la représentation.', 1),
      X.mcq('fpm1-q02', [N.cons], 'Quel texte fixe que la loi détermine l’assiette, le taux et les modalités de recouvrement des impositions de toutes natures ?', ['Article 13 de la DDHC', 'Article 47 de la Constitution', 'Article 34 de la Constitution', 'Article 40 de la Constitution'], 2, 'Article 34 de la Constitution.'),
      X.mcq('fpm1-q03', [N.proc], 'Le PLF doit être transmis au Parlement au plus tard :', ['Le 1er janvier', 'Le premier mardi d’octobre', 'Le 31 décembre', 'Le premier lundi de septembre'], 1, 'Conformément au cadre organique.'),
      X.mcq('fpm1-q04', [N.proc], 'Quelle assemblée est saisie en premier du PLF ?', ['Le Sénat', 'L’Assemblée nationale', 'Le Conseil constitutionnel', 'La commission mixte paritaire'], 1, 'L’Assemblée nationale est saisie en premier, puis le Sénat.', 1),
      X.mcq('fpm1-q05', [N.proc], 'Quel article de la Constitution limite les amendements parlementaires diminuant les ressources publiques ou aggravant les charges publiques ?', ['Article 34', 'Article 39', 'Article 40', 'Article 47'], 2, 'L’article 40 encadre le droit d’amendement en matière financière.'),
      X.mcq('fpm1-q06', [N.lolf], 'Dans la LOLF, l’unité de vote des crédits est :', ['L’action', 'Le programme', 'La mission', 'Le ministère'], 2, 'La mission correspond à une grande politique publique et constitue l’unité de vote.'),
      X.mcq('fpm1-q07', [N.proc], 'Quelle loi intervient après l’exécution pour constater les résultats et approuver les comptes ?', ['La loi de finances initiale', 'La loi de finances rectificative', 'La loi relative aux résultats de la gestion et portant approbation des comptes', 'La loi de programmation des finances publiques'], 2, 'Anciennement appelée loi de règlement.'),
      X.mcq('fpm1-q08', [N.proc], 'Qui décide et prescrit les opérations de recettes et de dépenses ?', ['Les comptables publics', 'Les ordonnateurs', 'La Cour des comptes', 'Le HCFP'], 1, 'Les ordonnateurs décident et prescrivent ; les comptables publics exécutent et contrôlent.'),
      X.mcq('fpm1-q09', [N.ue], 'Où figurent les valeurs de référence de 3 % et 60 % du PIB ?', ['Dans la LOLF', 'Dans le protocole n° 12 annexé aux traités', 'Dans l’article 47 de la Constitution', 'Dans la DDHC'], 1, 'Ce sont des références de surveillance, pas une obligation d’équilibre annuel exact.'),
      X.mcq('fpm1-q10', [N.ue], 'Depuis la réforme de 2024, le cadre européen met l’accent sur :', ['La suppression des références de 3 % et 60 %', 'Des trajectoires pluriannuelles de dépenses nettes propres à chaque pays', 'L’équilibre budgétaire exact chaque année', 'Un budget unique de la zone euro'], 1, 'Les références sont conservées ; l’approche devient pluriannuelle et différenciée.'),
      X.mcq('fpm1-q11', [N.imp], 'Soutenir l’activité et l’emploi en période de ralentissement relève de la fonction :', ['D’allocation', 'De redistribution', 'De stabilisation', 'D’évaluation'], 2, 'Stabilisation.', 1),
      X.mcq('fpm1-q12', [N.eval], '« Les objectifs répondent-ils au problème identifié ? » correspond au critère de :', ['Pertinence', 'Cohérence', 'Efficience', 'Durabilité'], 0, 'Pertinence.', 1),
      X.tf('fpm1-tf1', [N.def], 'Le déficit public correspond au solde du seul budget de l’État.', false, 'Il couvre l’ensemble des administrations publiques : État, administrations publiques locales et de sécurité sociale.'),
      X.tf('fpm1-tf2', [N.ue], 'Les références de 3 % et 60 % imposent que chaque budget national soit exactement équilibré chaque année.', false, 'Ce sont des références de surveillance.'),
      X.tf('fpm1-tf3', [N.dette], 'L’évolution de la dette dépend uniquement des déficits.', false, 'Elle dépend aussi d’autres facteurs, dont les ajustements stock-flux.', 2),
      X.tf('fpm1-tf4', [N.lolf], 'La LOLF du 1er août 2001 est entrée pleinement en application pour le budget 2006.', true, 'Elle a renforcé la logique de performance et la lisibilité du budget.'),
      X.tf('fpm1-tf5', [N.pil], 'Le déficit public de 2025 (152,5 Md€, 5,1 % du PIB) peut être présenté comme le chiffre 2026 définitif.', false, 'Ces données concernent l’année 2025 : toujours associer un chiffre à son année et à sa source.'),
      X.match('fpm1-m1', [N.princ], [['Annualité', 'Autorisation donnée pour une année'], ['Universalité', 'Non-compensation et non-affectation de principe des recettes'], ['Spécialité', 'Crédits votés selon une destination déterminée'], ['Sincérité', 'Prévisions sans volonté de fausser l’équilibre']], 'Les grands principes budgétaires.'),
      X.match('fpm1-m2', [N.eval], [['Contrôle', 'Vérifie la régularité et le respect des règles'], ['Audit', 'Examine procédures, organisation, risques'], ['Suivi', 'Observe l’avancement à partir d’indicateurs'], ['Évaluation', 'Analyse résultats et effets attribuables à la politique']], 'Quatre notions à ne pas confondre.'),
      X.match('fpm1-m3', [N.pil], [['Direction du Budget', 'Prépare le budget de l’État et suit son exécution'], ['HCFP', 'Apprécie le réalisme des prévisions'], ['Cour des comptes', 'Certifie les comptes de l’État et évalue'], ['Responsables de programme', 'Mettent en œuvre les crédits et rendent compte']], 'Les acteurs du pilotage.'),
      X.order('fpm1-o1', [N.proc], 'Remettez dans l’ordre les étapes de la procédure budgétaire.', ['Préparation par le Gouvernement', 'Avis du HCFP et du Conseil d’État', 'Dépôt du PLF au Parlement', 'Examen par l’Assemblée nationale puis le Sénat', 'Adoption et contrôle constitutionnel éventuel', 'Promulgation', 'Exécution', 'Contrôle et évaluation'], 'C’est le schéma à mémoriser du thème 2.'),
      X.order('fpm1-o2', [N.eval], 'Remettez dans l’ordre les étapes d’une évaluation.', ['Définir la politique, le problème et les questions évaluatives', 'Reconstituer la logique d’intervention', 'Choisir critères, indicateurs et méthodes', 'Recueillir et analyser les données', 'Comparer résultats et objectifs', 'Formuler conclusions et recommandations', 'Diffuser et suivre les recommandations'], 'Les sept étapes du thème 6.'),
    ]),

    page('redaction', 'Entraînement rédigé (20 à 25 lignes)', 'open', 12, [
      method(`Choisissez un sujet, lancez le chronomètre (12 minutes environ), rédigez 20 à 25 lignes : définition → mécanisme → fondement → 2 ou 3 arguments → exemple → réponse claire. Comparez ensuite avec la réponse construite du thème correspondant, ou collez votre copie dans « Rédactions » pour la faire corriger par ChatGPT.`),
      X.open('fpm1-r1', [N.cons], 'Le consentement à l’impôt a-t-il encore un sens aujourd’hui ?', { kind: 'question', minutes: 12, guidance: 'DDHC art. 13 et 14, art. 34 de la Constitution, vote de la loi de finances ; fragilités (niveau, injustice, complexité, visibilité, fraude) ; leviers de l’acceptation.', modelAnswer: 'Voir la réponse construite du thème 1 : fondement juridique fort, mais adhésion sociale dépendante de la justice ressentie, de la transparence et de l’efficacité de la dépense.' }),
      X.open('fpm1-r2', [N.proc, N.lolf], 'Présentez les grandes étapes de la procédure budgétaire.', { kind: 'question', minutes: 12, guidance: 'Préparation, avis HCFP/Conseil d’État, dépôt au plus tard le premier mardi d’octobre, AN puis Sénat, 70 jours (art. 47), art. 40, Conseil constitutionnel, promulgation, exécution (ordonnateurs/comptables), contrôle (RAP, Cour des comptes).' }),
      X.open('fpm1-r3', [N.ue], 'La contrainte budgétaire européenne limite-t-elle la souveraineté des États ?', { kind: 'question', minutes: 12, guidance: '3 % / 60 % (protocole n° 12), PSC (préventif/correctif), réforme 2024 (dépenses nettes, plans à moyen terme), procédure de déficit excessif ; avantages/limites ; conclusion : souveraineté inscrite dans des engagements collectifs négociés.' }),
      X.open('fpm1-r4', [N.eval], 'Pourquoi faut-il évaluer les politiques publiques ? (version longue 35-40 lignes : problématique + plan en deux parties)', { kind: 'question', minutes: 20, guidance: 'I. Ce que l’évaluation apporte (critères, méthodes, acteurs, transparence et responsabilité) ; II. Ses limites (isoler l’effet propre, données, indicateurs, long terme, instrumentalisation) et comment les dépasser.' }),
      tip(`Conseil final : apprenez d’abord les définitions, les textes et les mécanismes. Entraînez-vous ensuite à expliquer chaque thème en 20 à 25 lignes. Les chiffres doivent toujours être associés à leur année et à leur source.`),
    ]),
  ],
});

/* Chapitre de révision de chaque exercice : permet les QCM, flashcards à relier et textes à trous par thème. */
const CH = {
  m: 'Méthode et principes budgétaires',
  t1: 'Thème 1 — Le consentement à l’impôt',
  t2: 'Thème 2 — La procédure budgétaire',
  t3: 'Thème 3 — Le pilotage des finances publiques',
  t4: 'Thème 4 — La contrainte budgétaire européenne',
  t5: 'Thème 5 — L’impact du budget sur les politiques publiques',
  t6: 'Thème 6 — L’évaluation des politiques publiques',
};
const BY_ID: Record<string, string> = {
  'fpm1-c01': CH.t3, 'fpm1-c02': CH.t1, 'fpm1-c03': CH.t1, 'fpm1-c04': CH.t2, 'fpm1-c05': CH.t2, 'fpm1-c06': CH.t2, 'fpm1-c07': CH.t2, 'fpm1-c08': CH.t3,
  'fpm1-c09': CH.m, 'fpm1-c10': CH.t4, 'fpm1-c11': CH.t4, 'fpm1-c12': CH.t5, 'fpm1-c13': CH.t5, 'fpm1-c14': CH.t6, 'fpm1-c15': CH.t6,
  'fpm1-q01': CH.t1, 'fpm1-q02': CH.t1, 'fpm1-q03': CH.t2, 'fpm1-q04': CH.t2, 'fpm1-q05': CH.t2, 'fpm1-q06': CH.t2, 'fpm1-q07': CH.t2, 'fpm1-q08': CH.t2,
  'fpm1-q09': CH.t4, 'fpm1-q10': CH.t4, 'fpm1-q11': CH.t5, 'fpm1-q12': CH.t6,
  'fpm1-tf1': CH.m, 'fpm1-tf2': CH.t4, 'fpm1-tf3': CH.t3, 'fpm1-tf4': CH.t2, 'fpm1-tf5': CH.t3,
  'fpm1-m1': CH.m, 'fpm1-m2': CH.t6, 'fpm1-m3': CH.t3, 'fpm1-o1': CH.t2, 'fpm1-o2': CH.t6,
  'fpm1-r1': CH.t1, 'fpm1-r2': CH.t2, 'fpm1-r3': CH.t4, 'fpm1-r4': CH.t6,
};
const BY_PAGE: Record<string, string> = { notions: CH.m, theme1: CH.t1, theme2: CH.t2, theme3: CH.t3, theme4: CH.t4, theme5: CH.t5, theme6: CH.t6 };

function withChapters(s: Session): Session {
  return {
    ...s,
    pages: s.pages.map((pg) => ({
      ...pg,
      blocks: pg.blocks.map((b) => {
        if (b.type !== 'exercise') return b;
        const chapter = BY_ID[b.exercise.id] ?? BY_PAGE[pg.id];
        return chapter ? { ...b, exercise: { ...b.exercise, chapter } } : b;
      }),
    })),
  };
}

export const fpM1 = withChapters(fpM1Raw);


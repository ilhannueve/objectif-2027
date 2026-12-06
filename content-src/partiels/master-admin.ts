import { session, page, h, p, ul, ol, def, info, tip, warn, method, table, X, withPageChapters } from '../helpers';

const MASTER = (part: string) => ({ label: `Master de préparation aux partiels IPAG L3 SEM (6 décembre 2026), ${part} — document fourni`, kind: 'manuel' as const, verified: true });

/* ---------- Culture administrative générale (17 décembre) ---------- */
const cmcag = session({
  id: 'p-cmcag',
  week: 2,
  day: 4,
  order: 1,
  optional: true,
  subject: 'culture-administrative',
  goal: 'partiel-cmcag',
  title: 'Partiel Culture administrative générale — les 6 thèmes du programme',
  summary: 'Sanctions disciplinaires, administrations déconcentrées, agriculture, habitat et rénovation urbaine, agences publiques, sécurité intérieure.',
  durationMin: 65,
  status: 'verifie',
  exams: ['partiels'],
  sources: [
    MASTER('partie VII'),
    { label: 'Ministère de l’Agriculture — la PAC 2023-2027', url: 'https://agriculture.gouv.fr/la-nouvelle-pac-2023-2027', kind: 'officiel', verified: false },
    { label: 'Vie publique — Loi pour une sécurité globale préservant les libertés', url: 'https://vie-publique.fr/loi/277157-loi-pour-une-securite-globale-preservant-les-libertes', kind: 'institutionnel', verified: false },
  ],
  pages: [
    page('prep', 'Le programme exact et le format (jeudi 17 décembre, 14 h–16 h)', 'intro', 4, [
      p(`**Programme communiqué** : sanctions disciplinaires ; administrations déconcentrées ; agriculture ; politique publique de l’habitat et rénovation urbaine ; agences publiques ; politique de sécurité intérieure. Format : conférence de méthodes, oral mentionné.`),
      method(`Pour chaque thème : définition, acteurs, références, enjeux et arbitrages, exemple, limite. Questions clés : qui décide ? qui met en œuvre ? qui rend compte ?`, 'Méthode'),
    ]),
    page('ch1', 'Thème 1 — Les sanctions disciplinaires des agents publics', 'lesson', 10, [
      def('Sanction disciplinaire', `Mesure prise par l’autorité investie du pouvoir disciplinaire lorsqu’un agent commet une faute dans l’exercice ou à l’occasion de ses fonctions. Distincte d’une mesure d’organisation du service et d’une sanction pénale ; un même fait peut entraîner des suites disciplinaires et pénales.`),
      p(`**Principes** : légalité des sanctions, droits de la défense, accès au dossier, impartialité, motivation lorsque les textes l’exigent, proportionnalité, contrôle du juge administratif.`),
      table(['Groupe', 'Sanctions (selon le régime applicable)'], [
        ['1er groupe', 'Avertissement, blâme, exclusion temporaire de courte durée'],
        ['2e groupe', 'Radiation du tableau d’avancement, abaissement d’échelon, exclusion temporaire plus longue'],
        ['3e groupe', 'Rétrogradation, exclusion temporaire de durée supérieure'],
        ['4e groupe', 'Mise à la retraite d’office, révocation'],
      ], 'Les quatre groupes pour les fonctionnaires'),
      warn(`Ne pas transposer sans vérification une ancienne présentation de la loi de 1983 ou de la fonction publique territoriale : vérifier le versant et les textes applicables (CGFP).`),
      p(`Le **conseil de discipline** intervient pour les sanctions pour lesquelles sa consultation est prévue. Le juge contrôle matérialité des faits, qualification fautive, procédure et proportionnalité.`),
      h('Testez-vous'),
      X.match('cmc-m1', [], [['Avertissement', '1er groupe'], ['Abaissement d’échelon', '2e groupe'], ['Rétrogradation', '3e groupe'], ['Révocation', '4e groupe']], 'Les groupes de sanctions.', 'Reliez chaque sanction à son groupe'),
      X.tf('cmc-tf1', [], 'Un même fait ne peut jamais entraîner à la fois des poursuites disciplinaires et pénales.', false, 'Les deux suites sont possibles.'),
      X.open('cmc-r1', [], 'Pourquoi le principe de proportionnalité est-il essentiel en matière disciplinaire ?', { kind: 'question', minutes: 12, modelAnswer: 'La sanction doit être adaptée à la gravité de la faute. L’autorité tient compte des faits, fonctions exercées, responsabilités, comportement antérieur et circonstances. La sanction ne peut être arbitraire. Le juge administratif contrôle la réalité des faits, leur caractère fautif et l’adéquation de la sanction. Les droits de la défense et l’accès au dossier garantissent une procédure équitable. Le pouvoir disciplinaire protège le fonctionnement du service public, mais doit respecter les garanties statutaires et les libertés de l’agent.' }),
    ]),
    page('ch2', 'Thème 2 — Les administrations déconcentrées', 'lesson', 9, [
      p(`La **déconcentration** confie des pouvoirs de décision et des moyens aux représentants territoriaux de l’État, qui reste une seule personne morale. Elle rapproche la décision des usagers sans transférer le pouvoir à une collectivité autonome.`),
      ul(
        'Préfet de région : représente l’État et coordonne ses politiques à l’échelle régionale.',
        'Préfet de département : représente l’État, assure l’ordre public, coordonne les services déconcentrés.',
        'Sous-préfet : assiste le préfet et représente l’État dans l’arrondissement.',
        'Services déconcentrés : directions régionales ou départementales, rectorats, services territoriaux.',
      ),
      def('Décret n° 2015-510 du 7 mai 2015', `Charte de la déconcentration : répartit attributions et moyens entre administrations centrales et services territoriaux.`),
      table(['Déconcentration', 'Décentralisation'], [
        ['Au sein de l’État : une seule personne morale', 'Transfert à une personne morale distincte (collectivité, établissement public)'],
        ['Autorités nommées, soumises à hiérarchie', 'Organes élus pour les collectivités ; autonomie administrative'],
        ['Pouvoir hiérarchique sur les décisions', 'Pas de tutelle générale ; contrôle de légalité'],
        ['Exemple : préfet', 'Exemple : conseil régional ou municipal'],
      ], 'Ne pas confondre'),
      h('Testez-vous'),
      X.mcq('cmc-q2', [], 'La charte de la déconcentration résulte :', ['De la loi du 2 mars 1982', 'Du décret n° 2015-510 du 7 mai 2015', 'De la loi NOTRe', 'De l’article 72 de la Constitution'], 1, 'Décret du 7 mai 2015.'),
      X.tf('cmc-tf2', [], 'Le préfet agit au nom d’une collectivité territoriale.', false, 'Il représente l’État (déconcentration).'),
    ]),
    page('ch3', 'Thème 3 — Agriculture et politique agricole', 'lesson', 8, [
      p(`L’agriculture est une activité économique, un enjeu d’aménagement du territoire, de **souveraineté alimentaire** et de gestion des ressources naturelles. Objectifs : revenus, compétitivité, emploi rural, sécurité alimentaire, transition écologique.`),
      p(`La **PAC 2023-2027** est mise en œuvre en France par un **plan stratégique national** approuvé par la Commission européenne : aides au revenu, soutiens couplés, développement rural, conditionnalité environnementale, accompagnement des transitions.`),
      table(['Pilier', 'Contenu'], [
        ['Pilier I', 'Paiements directs et mesures de marché, place centrale des aides au revenu'],
        ['Pilier II', 'Développement rural, investissements, installation, mesures agroenvironnementales, soutien aux territoires'],
      ], 'Les deux piliers'),
      p(`**Enjeux** : revenu agricole, volatilité des prix, compétitivité, renouvellement des générations, eau, biodiversité, climat, bien-être animal. **Arbitrages** : prix abordables, revenu des producteurs, exigences environnementales, contraintes budgétaires.`),
      h('Testez-vous'),
      X.match('cmc-m3', [], [['Pilier I', 'Paiements directs et mesures de marché'], ['Pilier II', 'Développement rural et mesures agroenvironnementales']], 'Les piliers de la PAC.'),
      X.card('cmc-c3', [], 'Comment la PAC 2023-2027 est-elle mise en œuvre en France ?', 'Par un plan stratégique national approuvé par la Commission européenne.'),
    ]),
    page('ch4', 'Thème 4 — Habitat, logement et rénovation urbaine', 'lesson', 8, [
      p(`Objectifs : accès au logement, qualité du parc, mixité sociale, lutte contre l’habitat indigne, rénovation énergétique, équilibre territorial. Acteurs : État, collectivités, bailleurs sociaux, établissements publics, promoteurs, associations.`),
      table(['Notion', 'Contenu'], [
        ['Logement social', 'Attribution selon des critères légaux ; objectifs de mixité et de réponse aux besoins'],
        ['Politique de la ville', 'Réduction des écarts territoriaux, notamment dans les quartiers prioritaires'],
        ['ANRU', 'Pilote et finance les programmes de renouvellement urbain (PNRU, NPNRU)'],
        ['NPNRU', 'Cadre de vie, réhabilitation ou démolition-reconstruction, diversification de l’habitat, équipements, désenclavement, mixité'],
      ], 'Repères'),
      tip(`L’évaluation ne se limite pas au nombre de logements réhabilités : conditions de vie, déplacements, accès aux services, mixité, relogement, effets sur les habitants.`),
      h('Testez-vous'),
      X.card('cmc-c4', [], 'Comment évaluer une politique de rénovation urbaine ?', 'Pas seulement par le nombre de logements réhabilités : conditions de vie, déplacements, accès aux services, mixité, relogement, effets sur les habitants.'),
      X.mcq('cmc-q4', [], 'L’ANRU :', ['Attribue les logements sociaux', 'Pilote et finance les programmes de renouvellement urbain', 'Contrôle les bailleurs privés', 'Fixe les loyers'], 1, 'PNRU et NPNRU.', 1),
    ]),
    page('ch5', 'Thème 5 — Agences publiques et opérateurs', 'lesson', 8, [
      table(['Forme', 'Caractéristiques'], [
        ['EPA', 'Activité principalement administrative ; régime majoritairement de droit public'],
        ['EPIC', 'Activité industrielle ou commerciale ; régime souvent marqué par le droit privé, avec exceptions'],
        ['GIP', 'Coopération entre personnes publiques et, selon les cas, privées autour d’une mission d’intérêt général'],
        ['Autorité administrative indépendante', 'Régulation ou protection avec garanties d’indépendance prévues par la loi'],
      ], 'Formes juridiques'),
      p(`**Avantages** : expertise, spécialisation, autonomie, réactivité. **Risques** : multiplication des structures, coût, chevauchements, dilution de responsabilité, contrôle démocratique insuffisant.`),
      h('Testez-vous'),
      X.match('cmc-m5', [], [['EPA', 'Activité administrative, droit public'], ['EPIC', 'Activité industrielle ou commerciale'], ['GIP', 'Coopération autour d’une mission d’intérêt général'], ['AAI', 'Régulation avec garanties d’indépendance']], 'Les formes d’agences.'),
      X.mcq('cmc-q5', [], 'Une activité industrielle ou commerciale confiée à un établissement public relève en principe :', ['D’un EPA', 'D’un EPIC', 'D’une AAI', 'D’un service déconcentré'], 1, 'EPIC : régime souvent marqué par le droit privé, avec exceptions.', 1),
      X.open('cmc-r5', [], 'Pourquoi les agences publiques sont-elles critiquées ?', { kind: 'question', minutes: 10, modelAnswer: 'Elles permettent de spécialiser l’expertise, autonomiser des missions et améliorer la réactivité. Leur multiplication peut fragmenter l’action publique, multiplier les coûts, rendre les responsabilités difficiles à identifier et éloigner la décision du contrôle démocratique. Il faut clarifier mandat, tutelle, objectifs et reddition des comptes.' }),
    ]),
    page('ch6', 'Thème 6 — La politique de sécurité intérieure', 'lesson', 8, [
      p(`Prévention et lutte contre les atteintes aux personnes et aux biens, maintien de l’ordre, criminalité organisée, terrorisme, cybercriminalité, protection civile. Acteurs : police et gendarmerie nationales, polices municipales, renseignement, douanes, sécurité civile.`),
      table(['Acteur / notion', 'Contenu'], [
        ['Police administrative', 'Prévenir les troubles à l’ordre public'],
        ['Police judiciaire', 'Constater les infractions, rechercher les auteurs, rassembler les preuves'],
        ['Police nationale', 'Force civile relevant du ministère de l’Intérieur'],
        ['Gendarmerie nationale', 'Force armée à statut militaire, relevant du ministère de l’Intérieur pour la sécurité intérieure'],
        ['Polices municipales', 'Compétences définies par la loi, sous l’autorité du maire'],
      ], 'Qui fait quoi ?'),
      warn(`La sécurité doit être conciliée avec les libertés, le contrôle juridictionnel, la nécessité et la proportionnalité. Vidéoprotection, fichiers et surveillance soulèvent des enjeux de protection des données. Référence : loi du 25 mai 2021 pour une sécurité globale.`),
      h('Testez-vous'),
      X.mcq('cmc-q6', [], 'La gendarmerie nationale est :', ['Une force civile', 'Une force armée à statut militaire relevant du ministère de l’Intérieur pour la sécurité intérieure', 'Une police municipale', 'Un service du ministère de la Justice'], 1, 'Statut militaire.', 1),
      X.tf('cmc-tf6', [], 'La police judiciaire a pour objet de prévenir les troubles à l’ordre public.', false, 'C’est la police administrative ; la police judiciaire constate les infractions.'),
    ]),
    page('redaction', 'Entraînement oral et écrit', 'open', 10, [
      X.open('cmc-r2', [], 'Quelle différence entre déconcentration et décentralisation ? Illustrez.', { kind: 'question', minutes: 10 }),
      X.open('cmc-r3', [], 'Quels arbitrages la politique agricole doit-elle opérer ?', { kind: 'question', minutes: 10 }),
      X.open('cmc-r4', [], 'Comment évaluer une politique de rénovation urbaine ?', { kind: 'question', minutes: 10 }),
      X.open('cmc-r6', [], 'Comment concilier sécurité intérieure et libertés ?', { kind: 'question', minutes: 10 }),
    ]),
  ],
});
export const pCmcag = withPageChapters(cmcag, { prep: 'Méthode', redaction: 'Méthode' });

/* ---------- Grands problèmes administratifs contemporains (15 décembre) ---------- */
const gpac = session({
  id: 'p-gpac',
  week: 2,
  day: 2,
  order: 1,
  optional: true,
  subject: 'gpac',
  goal: 'partiel-gpac',
  title: 'Partiel Grands problèmes administratifs contemporains — socle transversal',
  summary: 'Transformation de l’État, transition écologique, santé, numérique, crises et résilience, évaluation : six axes et cinq sujets transversaux.',
  durationMin: 50,
  status: 'provisoire',
  exams: ['partiels'],
  sources: [MASTER('partie XIII')],
  pages: [
    page('prep', 'Avertissement : programme détaillé non retrouvé', 'intro', 4, [
      warn(`Le programme détaillé de cette matière n’a pas été retrouvé. Cette séance est un **socle transversal**, pas une restitution certifiée du plan de l’enseignant : complète-la avec Moodle et les consignes exactes.`),
      p(`Épreuve : mardi 15 décembre, 14 h–16 h.`),
    ]),
    page('ch1', 'Axe 1 — Transformation de l’État et qualité du service', 'lesson', 6, [
      p(`L’État concilie continuité, égalité, proximité, efficacité et soutenabilité. Déconcentration, mutualisation, agences et dématérialisation peuvent améliorer la coordination **mais fragmenter les responsabilités**. Une copie solide évalue les résultats **du point de vue de l’usager**.`),
      X.card('gpac-c1', [], 'Comment juger une réforme de l’État ?', 'Évaluer ses résultats du point de vue de l’usager : coordination améliorée ou responsabilités fragmentées ?'),
    ]),
    page('ch2', 'Axe 2 — Transition écologique et action publique', 'lesson', 6, [
      p(`Politiques climatiques **transversales** : énergie, transport, logement, agriculture, industrie, fiscalité, aménagement. Difficultés : coordination, acceptabilité sociale, coûts, inégalités territoriales, mesure des effets.`),
      X.match('gpac-m2', [], [['Atténuation', 'Réduire les causes (émissions)'], ['Adaptation', 'S’ajuster aux effets'], ['Résilience', 'Capacité à absorber un choc et à se rétablir']], 'Trois notions à distinguer (définitions usuelles).'),
    ]),
    page('ch3', 'Axe 3 — Santé et protection sociale', 'lesson', 6, [
      p(`L’administration organise prévention, soins, financement et accès territorial. Enjeux : déserts médicaux, hôpital, coordination ville-hôpital, ressources humaines, prévention, inégalités sociales de santé.`),
      X.card('gpac-c3', [], 'Citez quatre enjeux de l’administration de la santé.', 'Déserts médicaux, hôpital, coordination ville-hôpital, ressources humaines, prévention, inégalités sociales de santé.'),
    ]),
    page('ch4', 'Axe 4 — Numérisation et confiance', 'lesson', 6, [
      p(`La transformation numérique doit améliorer l’accès **sans exclure**. Données, IA et plateformes exigent sécurité, transparence, responsabilité, contrôle humain et voies de recours.`),
      X.tf('gpac-tf4', [], 'La modernisation administrative passe nécessairement et uniquement par la numérisation.', false, 'C’est un sujet de réflexion : le numérique doit améliorer l’accès sans exclure.'),
    ]),
    page('ch5', 'Axe 5 — Crises et résilience de l’État', 'lesson', 6, [
      p(`Crises sanitaires, climatiques, énergétiques ou sécuritaires révèlent les dépendances. **Outils** : planification, stocks stratégiques, continuité d’activité, coopération locale et européenne, information fiable, retour d’expérience.`),
      X.card('gpac-c5', [], 'Outils de résilience de l’État ?', 'Planification, stocks stratégiques, continuité d’activité, coopération locale et européenne, information fiable, retour d’expérience.'),
    ]),
    page('ch6', 'Axe 6 — Évaluation et responsabilité', 'lesson', 6, [
      p(`Évaluer selon **pertinence, cohérence, efficacité, efficience et impact**. La transparence renforce la responsabilité démocratique, mais les indicateurs ne remplacent pas l’analyse qualitative.`),
      X.mcq('gpac-q6', [], 'L’efficience mesure :', ['L’atteinte des objectifs', 'Les résultats rapportés aux moyens', 'L’adéquation au problème', 'La durée des effets'], 1, 'Efficacité = objectifs ; pertinence = problème.', 1),
    ]),
    page('redaction', 'Questions transversales', 'open', 10, [
      X.open('gpac-r1', [], 'Comment rapprocher l’administration des usagers sans accroître les inégalités territoriales ?', { kind: 'question', minutes: 20 }),
      X.open('gpac-r2', [], 'La modernisation administrative doit-elle nécessairement passer par la numérisation ?', { kind: 'question', minutes: 20 }),
      X.open('gpac-r3', [], 'Comment concilier transition écologique et justice sociale ?', { kind: 'question', minutes: 20 }),
      X.open('gpac-r4', [], 'Les agences publiques renforcent-elles ou fragmentent-elles l’État ?', { kind: 'question', minutes: 20 }),
      X.open('gpac-r5', [], 'Comment garantir la continuité des services publics en période de crise ?', { kind: 'question', minutes: 20 }),
    ]),
  ],
});
export const pGpac = withPageChapters(gpac, { prep: 'Questions transversales', redaction: 'Questions transversales' });

/* ---------- Note de synthèse : méthode complète (16 décembre) ---------- */
const ns = session({
  id: 'p-ns-complete',
  week: 2,
  day: 3,
  order: 2,
  optional: true,
  subject: 'methodologie',
  goal: 'partiel-ns',
  title: 'Partiel Note de synthèse — méthode complète en 3 heures',
  summary: 'Lire la commande, dépouiller, construire le plan, rédiger, gérer les 3 heures et éviter les erreurs coûteuses.',
  durationMin: 40,
  status: 'verifie',
  exams: ['partiels'],
  sources: [MASTER('partie XII'), { label: 'Vie publique — extrait sur la note de synthèse', url: 'https://www.vie-publique.fr/files/2022-02/9782111575363_Extrait.pdf', kind: 'institutionnel', verified: false }],
  pages: [
    page('ch1', 'Étape 1 — Lire la commande et dépouiller le dossier', 'lesson', 10, [
      p(`La note de synthèse repose **exclusivement sur les documents du dossier**, sauf consigne contraire. Ce n’est ni une dissertation de connaissances personnelles ni un résumé document par document : elle extrait les idées principales, les confronte et les réorganise pour répondre à la commande.`),
      ol(
        'Lire la commande : destinataire, objet, périmètre et format.',
        'Parcourir titres, dates, auteurs, nature et sources des documents.',
        'Classer les pièces par idées et non dans l’ordre matériel.',
        'Lire activement : thèse, arguments, données, exemples, limites, convergences.',
        'Construire un tableau de dépouillement : document, idée, données, apport, limites, partie du plan.',
        'Repérer les contradictions apparentes et les expliquer par date, périmètre ou méthode.',
        'Élaborer problématique et plan avant de rédiger.',
      ),
      table(['Pièce', 'Idée principale', 'Éléments utiles', 'Partie'], [
        ['Doc. 1', 'Diagnostic / contexte', 'Définitions, chiffres, causes', 'I'],
        ['Doc. 2', 'Cadre juridique', 'Textes, obligations, acteurs', 'I ou II'],
        ['Doc. 3', 'Mise en œuvre', 'Limites, obstacles, données', 'II'],
        ['Doc. 4', 'Solutions', 'Réformes, recommandations', 'II ou III'],
      ], 'Tableau de dépouillement (exemple)'),
      X.order('nsc-o1', [], 'Remettez les étapes de travail dans l’ordre.', ['Lire la commande', 'Parcourir titres, dates et sources', 'Classer les pièces par idées', 'Construire le tableau de dépouillement', 'Élaborer problématique et plan', 'Rédiger'], 'Le plan se construit avant la rédaction.'),
    ]),
    page('ch2', 'Étape 2 — Construire le plan', 'lesson', 6, [
      p(`Plan fréquent : **I. Cadre, objectifs et diagnostic ; II. Mise en œuvre, limites et enjeux** ; éventuellement III. Réponses, conditions de réussite et perspectives. Deux parties suffisent si elles sont bien articulées.`),
      X.tf('nsc-tf2', [], 'Une note de synthèse doit obligatoirement comporter trois parties.', false, 'Deux parties bien articulées suffisent.'),
    ]),
    page('ch3', 'Étape 3 — Rédiger et gérer les 3 heures', 'lesson', 8, [
      ul(
        'Style neutre, administratif, précis et impersonnel.',
        'Aucune opinion personnelle ; pas de connaissances extérieures si la commande ne les autorise pas.',
        'Synthétiser et confronter, sans résumer les pièces les unes après les autres.',
        'Citer les sources du dossier selon les consignes ; développer les sigles à leur première occurrence.',
        'Introduction courte : objet, périmètre, enjeux, annonce du plan.',
      ),
      table(['Temps indicatif', 'Tâche'], [
        ['10 min', 'Lire commande et contraintes'],
        ['50–60 min', 'Lire et dépouiller les pièces'],
        ['20 min', 'Regrouper les idées et construire le plan'],
        ['80–90 min', 'Rédiger'],
        ['10–15 min', 'Relire fond, cohérence, neutralité, orthographe'],
      ], 'Gestion du temps sur 3 heures'),
      X.match('nsc-m3', [], [['10 min', 'Lire la commande'], ['50–60 min', 'Dépouiller les pièces'], ['20 min', 'Construire le plan'], ['80–90 min', 'Rédiger']], 'Le minutage indicatif.'),
    ]),
    page('ch4', 'Erreurs coûteuses et auto-correction', 'synthesis', 6, [
      ul(
        'Rédiger une dissertation personnelle au lieu de synthétiser.',
        'Résumer les documents les uns après les autres.',
        'Oublier une pièce ou privilégier un seul document.',
        'Introduire des chiffres extérieurs non présents dans le dossier.',
        'Faire un plan descriptif sans logique.',
        'Ne pas répondre à la commande ou dépasser les limites formelles.',
      ),
      tip(`J’ai répondu exactement à la commande · j’ai utilisé le dossier sans ajouter mes connaissances · j’ai regroupé les idées par thèmes · mon plan est logique et équilibré · mon style est neutre et administratif · j’ai vérifié chiffres, dates, sigles et orthographe.`, 'Auto-correction'),
      X.mcq('nsc-q4', [], 'Dans une note de synthèse pure, ajouter un chiffre connu mais absent du dossier est :', ['Recommandé', 'Une erreur', 'Obligatoire en introduction', 'Possible en conclusion'], 1, 'Pas de données extérieures sauf consigne contraire.', 1),
    ]),
    page('sujet', 'Sujet d’entraînement', 'open', 10, [
      X.open('nsc-r1', [], '« Vous êtes chargé de préparer une note à l’attention d’un directeur territorial sur les conditions d’amélioration de l’accès des usagers aux services publics dans un contexte de dématérialisation. » (à partir d’un dossier de 8 à 12 pièces)', { kind: 'question', minutes: 180, guidance: 'Définir l’accès au service public à partir des pièces ; confronter gains de rapidité et risques d’exclusion ; analyser accompagnement et responsabilités ; organiser les éléments du dossier. Pour une note de synthèse pure, ne pas ajouter de propositions extérieures.' }),
    ]),
  ],
});
export const pNsComplete = withPageChapters(ns, { sujet: 'Sujet d’entraînement' });

/* ---------- Oraux (9 et 17 décembre) ---------- */
const oraux = session({
  id: 'p-oraux',
  week: 1,
  day: 3,
  order: 2,
  optional: true,
  subject: 'oraux',
  goal: 'partiel-oral1',
  title: 'Exposé-discussion oral — structure et questions de relance',
  summary: 'Une prise de parole de 5 à 8 minutes, puis répondre aux relances du jury.',
  durationMin: 14,
  status: 'verifie',
  exams: ['partiels'],
  sources: [MASTER('partie XIV')],
  pages: [
    page('ch1', 'Structure d’une prise de parole de 5 à 8 minutes', 'lesson', 8, [
      ol(
        'Introduction : présenter le sujet, définir les termes, annoncer la question centrale.',
        'Développement : deux ou trois idées organisées, chacune illustrée par un exemple et une référence.',
        'Nuance : une limite, un risque ou une objection.',
        'Conclusion : répondre clairement à la question et ouvrir sur une conséquence pour l’action publique.',
      ),
      info(`Ne pas réciter un paragraphe appris par cœur : expliquer la notion avec ses propres mots, citer une référence exacte, répondre à une objection. Le sujet exact est à reprendre des consignes.`),
      X.order('oral-o1', [], 'Remettez la prise de parole dans l’ordre.', ['Introduction et question centrale', 'Deux ou trois idées illustrées', 'Nuance : limite ou objection', 'Conclusion et ouverture'], 'Structure du master.'),
    ]),
    page('ch2', 'Les questions de relance à préparer', 'exercises', 6, [
      ul('Quelle est la référence juridique exacte ?', 'Quel acteur est compétent et pourquoi ?', 'Quel est l’avantage de cette réforme ?', 'Quelle est sa principale limite ?', 'Quel exemple concret l’illustre ?', 'Comment évaluer si la politique a réussi ?'),
      X.open('oral-r1', [], 'Choisissez une notion de vos cours et préparez une prise de parole de 5 minutes, puis répondez à voix haute aux six relances.', { kind: 'question', minutes: 15 }),
    ]),
  ],
});
export const pOraux = withPageChapters(oraux);

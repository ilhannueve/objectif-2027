import { session, page, h, p, ul, ol, def, info, tip, warn, exam, pro, method, ex, table, flow, mindmap, gpt, X } from '../helpers';

export const s01SamMetho = session({
  id: 's01-sam-metho',
  week: 1,
  day: 6,
  order: 1,
  optional: true,
  subject: 'methodologie',
  title: 'Méthodologie — Problématique, argumentation et construction d’un plan',
  summary: 'Analyser un sujet, formuler une problématique, bâtir un plan cohérent, rédiger des paragraphes argumentés, une introduction et une conclusion.',
  durationMin: 60,
  notions: ['meth.problematique', 'meth.plan', 'meth.argumentation', 'meth.introduction'],
  exams: ['inet', 'insp', 'dh', 'd3s', 'it', 'iass', 'ta-caa', 'crc', 'assemblees', 'dsp', 'dpip', 'attache', 'ira', 'ast'],
  sources: [
    { label: 'Rapports de jury des concours (INET, INSP…) — à consulter sur les sites officiels', url: 'https://inet.cnfpt.fr/', kind: 'officiel', verified: false },
  ],
  pages: [
    page('intro', 'Pourquoi la méthode fait la différence', 'intro', 3, [
      p(`Les rapports de jury des concours administratifs reviennent sans cesse sur les mêmes défauts : sujet mal compris, absence de problématique, plans catalogues, exemples absents ou inexacts. À connaissances égales, **la méthode départage les candidats**.`),
      p(`Objectifs : analyser un sujet en profondeur ; formuler une problématique ; choisir un type de plan adapté ; rédiger des paragraphes argumentés ; construire introduction et conclusion.`),
      exam(`Ces techniques servent à la dissertation (culture générale, droit, économie), mais aussi à la note de synthèse, à la note opérationnelle, aux oraux (exposé structuré) et aux entretiens de motivation.`),
      pro(`Une note à un élu ou à une direction générale obéit à la même logique : un problème clairement posé, deux ou trois axes, des propositions argumentées.`),
    ]),
    page('definitions', 'Définitions', 'definitions', 6, [
      def('Sujet', `Énoncé à traiter : une notion (« L’État »), une question (« Faut-il réduire la dépense publique ? »), une citation à discuter ou une confrontation de notions (« Liberté et sécurité »).`),
      def('Problématique', `Question centrale, précise et discutable, qui naît de la **tension** contenue dans le sujet et qui guide toute la réflexion. Ce n’est pas une simple reformulation du sujet.`, 'meth.problematique'),
      def('Plan', `Organisation de la réponse à la problématique en parties (deux ou trois) et sous-parties, qui progressent logiquement.`, 'meth.plan'),
      def('Argument', `Idée qui justifie une affirmation. Un paragraphe argumentatif complet comporte une **idée**, une **explication** et une **illustration** (exemple précis, auteur, chiffre, texte).`, 'meth.argumentation'),
      def('Enjeu', `Ce qui dépend de la réponse : pourquoi la question importe (politiquement, socialement, juridiquement, pour l’action publique).`),
      warn(`Hors-sujet et plan catalogue sont les deux défauts les plus sanctionnés. Le premier vient d’une mauvaise analyse des termes ; le second d’une absence de problématique.`),
    ]),
    page('analyse', 'Leçon : analyser le sujet', 'lesson', 8, [
      ol(
        '**Recopier le sujet** et souligner chaque mot, y compris les petits mots (« et », « ou », « faut-il », « encore »).',
        '**Définir chaque terme** : sens courant, sens juridique ou économique, étymologie si utile, synonymes et contraires.',
        '**Délimiter** le sujet dans l’espace (France, Europe, monde) et dans le temps (contemporain ou perspective historique), en justifiant ces choix.',
        '**Repérer la tension** : paradoxe, opposition, présupposé à interroger.',
        '**Lister les enjeux** et mobiliser connaissances, auteurs, exemples (brouillon libre, 10-15 minutes).',
      ),
      ex(`« L’État est-il encore souverain ? » — « État » (personne morale, territoire, population, puissance publique) ; « souverain » (pouvoir suprême, interne et externe) ; « **encore** » suppose qu’il l’a été pleinement et qu’il ne l’est peut-être plus : mondialisation, intégration européenne, décentralisation, puissance des acteurs privés.`, 'Le poids d’un petit mot'),
      table(['Formulation', 'Ce qu’elle appelle'], [
        ['« Faut-il… ? »', 'Une réflexion sur l’opportunité, la nécessité et les conditions'],
        ['« A et B »', 'L’étude du rapport : complémentarité, opposition, tension'],
        ['« Peut-on… ? »', 'Une distinction entre possibilité (de fait) et légitimité (de droit)'],
        ['Citation', 'Expliquer la thèse de l’auteur, puis la discuter'],
      ]),
      tip(`Ne commencez jamais à rédiger avant d’avoir une problématique et un plan détaillé. Pour une épreuve de 4 à 5 heures, consacrer 1 h 15 à 1 h 30 au brouillon est une pratique couramment recommandée.`),
    ]),
    page('problematique', 'Explications : formuler une problématique', 'explanation', 8, [
      p(`Une bonne problématique transforme le sujet en **question de réflexion**. Elle doit être : unique (une question principale, éventuellement précisée par une ou deux sous-questions), claire, et appeler une réponse nuancée.`),
      flow([
        { label: 'Sujet', text: '« Décentralisation et égalité »' },
        { label: 'Tension', text: 'La décentralisation adapte l’action aux territoires… mais peut accroître les disparités' },
        { label: 'Problématique', text: 'Comment concilier la liberté des collectivités avec l’égalité des citoyens devant le service public ?' },
      ], 'De la tension à la problématique'),
      table(['Problématique faible', 'Pourquoi', 'Problématique améliorée'], [
        ['Qu’est-ce que la décentralisation ?', 'Simple question de cours', 'La décentralisation est-elle une menace ou une condition de l’égalité entre territoires ?'],
        ['La démocratie est-elle en crise ?', 'Reprend le sujet mot pour mot', 'La défiance envers les institutions traduit-elle un rejet de la démocratie ou une exigence démocratique accrue ?'],
        ['Quels sont les avantages et inconvénients du télétravail ?', 'Appelle un catalogue', 'Le télétravail transforme-t-il seulement le lieu du travail ou l’organisation même de l’action publique ?'],
      ]),
      X.mcq('me-q1', ['meth.problematique'], `Sujet : « Faut-il avoir peur de la dette publique ? » Quelle est la meilleure problématique ?`, ['Qu’est-ce que la dette publique ?', 'Quels sont les chiffres de la dette ?', 'À quelles conditions la dette publique, instrument légitime de financement, devient-elle une menace pour la souveraineté et la justice entre générations ?', 'La dette est-elle grande ?'], 2, `Elle reprend la tension (instrument utile / menace), précise les enjeux (souveraineté, équité intergénérationnelle) et appelle une réponse nuancée (« à quelles conditions »).`),
    ]),
    page('plans', 'Schémas : les types de plans', 'diagram', 8, [
      table(['Type', 'Structure', 'Quand l’utiliser', 'Risque'], [
        ['Dialectique', 'Thèse / antithèse (/ dépassement)', 'Sujet-question appelant un débat (« Faut-il… ? »)', 'Partie II qui contredit la I sans dépassement ; conclusion « tiède »'],
        ['Thématique', 'Plusieurs aspects d’une même question', 'Sujet-notion (« L’État-providence »)', 'Catalogue sans fil directeur'],
        ['Analytique', 'Constat / causes / conséquences ou solutions', 'Note, cas pratique, sujet de politique publique', 'Copie descriptive'],
        ['Comparatif', 'Ressemblances / différences', 'Sujet « A et B »', 'Juxtaposition sans analyse du rapport'],
      ]),
      mindmap('Plan type d’une dissertation administrative', [
        { label: 'Introduction', children: ['Accroche', 'Définitions et délimitation', 'Problématique', 'Annonce du plan'] },
        { label: 'Partie I', children: ['Titre-idée', 'I.A : argument + exemple', 'I.B : argument + exemple', 'Transition'] },
        { label: 'Partie II', children: ['Titre-idée', 'II.A : argument + exemple', 'II.B : argument + exemple'] },
        { label: 'Conclusion', children: ['Réponse à la problématique', 'Ouverture pertinente'] },
      ]),
      info(`En droit public et dans les concours administratifs, le plan en **deux parties et deux sous-parties** est une tradition forte. En culture générale, deux ou trois parties sont admises : l’essentiel est la progression du raisonnement.`),
      tip(`Des titres **rédigés** (une phrase qui affirme une idée) valent mieux que des titres-thèmes : « Une décentralisation qui renforce l’efficacité de l’action publique » plutôt que « Les avantages ».`),
    ]),
    page('argumentation', 'Mécanismes : rédiger un paragraphe argumenté', 'mechanisms', 7, [
      p(`Chaque sous-partie se compose d’un ou deux paragraphes construits selon le schéma **I-E-I** : **Idée** (une phrase claire), **Explication** (le mécanisme, le pourquoi), **Illustration** (un exemple précis et vérifiable), suivie d’une phrase de liaison.`),
      ex(`**Idée** : La décentralisation rapproche la décision des citoyens. **Explication** : les élus locaux connaissent mieux les besoins de leur territoire et répondent de leurs choix devant les électeurs, ce qui favorise des politiques adaptées. **Illustration** : la gestion des collèges par les départements depuis les lois de décentralisation des années 1980 a permis une rénovation importante du bâti scolaire (chiffres à vérifier dans les rapports de l’Inspection générale ou de la Cour des comptes). **Liaison** : cette proximité a toutefois un revers…`, 'Un paragraphe complet'),
      table(['Type d’illustration', 'Exemple'], [
        ['Texte juridique', 'Article 72 de la Constitution'],
        ['Jurisprudence', 'CE, Ass., 1989, Nicolo'],
        ['Auteur', 'Tocqueville, De la démocratie en Amérique'],
        ['Donnée chiffrée sourcée', 'Ratio de dette publique selon l’INSEE'],
        ['Fait d’actualité', 'Une réforme récente, datée et exacte'],
        ['Comparaison internationale', 'Le fédéralisme allemand'],
      ]),
      warn(`Un exemple non vérifié ou approximatif nuit davantage qu’une absence d’exemple. Préférez trois exemples sûrs à dix exemples flous.`),
    ]),
    page('intro-conclusion', 'Approfondissement : introduction et conclusion', 'deepening', 7, [
      h('L’introduction (environ 15 à 20 lignes)'),
      ol(
        '**Accroche** : fait d’actualité, citation exacte, événement historique, en lien direct avec le sujet.',
        '**Définitions** des termes et délimitation du sujet.',
        '**Contexte et enjeux** : pourquoi la question se pose aujourd’hui.',
        '**Problématique**.',
        '**Annonce du plan** : claire et sobre (« Si…, (I), … (II) »).',
      ),
      h('La conclusion (environ 10 lignes)'),
      ul(
        '**Bilan** : la réponse argumentée à la problématique (pas un résumé mécanique).',
        '**Ouverture** : une perspective liée (enjeu futur, question voisine), sans nouvelle question artificielle.',
      ),
      method(`Rédigez l’introduction **au brouillon en entier** (c’est la vitrine de la copie) et la conclusion **avant** le développement si vous craignez de manquer de temps : une copie sans conclusion est lourdement pénalisée.`, 'Conseil de gestion du temps'),
      X.order('me-ord1', ['meth.introduction'], `Remettez dans l’ordre les étapes de l’introduction.`, ['Accroche', 'Définition des termes du sujet', 'Contexte et enjeux', 'Problématique', 'Annonce du plan'], `Accroche → définitions → contexte/enjeux → problématique → annonce du plan.`),
    ]),
    page('exercices', 'Exercices : à vous de construire', 'exercises', 6, [
      X.mcq('me-q2', ['meth.plan'], `Pour le sujet « Le service public est-il toujours d’actualité ? », quel plan est le plus pertinent ?`, ['I. Définition du service public ; II. Histoire du service public', 'I. Un modèle fragilisé par les mutations économiques et européennes ; II. Une notion qui se renouvelle et reste au cœur du pacte républicain', 'I. Les avantages ; II. Les inconvénients ; III. Les solutions', 'I. Le service public en France ; II. Le service public en Allemagne'], 1, `Le plan B répond à la question (« toujours d’actualité ? ») par une progression dialectique avec des titres rédigés. A est descriptif, C est un catalogue, D hors problématique.`),
      X.open('me-open1', ['meth.problematique', 'meth.plan'], `Sujet : « L’État doit-il tout prévoir ? » Rédigez : 1) l’analyse des termes (3-4 lignes) ; 2) la problématique ; 3) un plan détaillé en deux parties et deux sous-parties, avec un exemple par sous-partie.`, {
        kind: 'dissertation',
        guidance: `« tout » est le mot-clé : interroge la limite de l’action publique (État-providence, planification, gestion des risques) face à la liberté individuelle, l’incertitude et l’efficacité.`,
        modelAnswer: `Problématique possible : jusqu’où l’État peut-il et doit-il anticiper les risques sans étouffer la liberté et la responsabilité des acteurs ? I. L’anticipation est au cœur de la légitimité de l’État (A. protection : État-providence, principe de précaution inscrit dans la Charte de l’environnement ; B. planification et stratégie : planification de l’après-guerre, plans nationaux de gestion de crise). II. Mais « tout prévoir » est impossible et peu souhaitable (A. limites de la connaissance et de l’efficacité : crises imprévues, critique de la planification par Hayek ; B. risque pour la liberté et l’initiative : Tocqueville et le « despotisme doux », nécessité de responsabiliser collectivités et citoyens).`,
        minutes: 15,
      }),
    ]),
    page('qcm', 'QCM', 'quiz', 3, [
      X.mcq('me-q3', ['meth.argumentation'], `Un paragraphe argumentatif complet comporte :`, ['Une citation et une conclusion', 'Une idée, une explication et une illustration', 'Trois exemples', 'Une définition et une question'], 1, `Schéma I-E-I : idée, explication, illustration.`, 1),
      X.tf('me-tf1', ['meth.problematique'], `Reformuler le sujet sous forme de question suffit à constituer une problématique.`, false, `La problématique doit faire apparaître la tension et les enjeux du sujet.`, 1),
      X.tf('me-tf2', ['meth.plan'], `Un plan thématique convient particulièrement à un sujet-notion.`, true, `Ex. : « L’État-providence » peut être traité selon plusieurs dimensions, à condition d’un fil directeur.`, 1),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 4, [
      ul(
        'Analyse : chaque mot compte ; définir, délimiter, repérer la tension, lister les enjeux.',
        'Problématique : une question précise, discutable, issue de la tension du sujet.',
        'Plans : dialectique, thématique, analytique, comparatif ; titres rédigés.',
        'Paragraphe : idée, explication, illustration (I-E-I).',
        'Introduction : accroche, définitions, enjeux, problématique, annonce ; conclusion : réponse + ouverture.',
      ),
      X.card('me-fc1', ['meth.introduction'], 'Les 5 étapes de l’introduction ?', 'Accroche, définitions, contexte/enjeux, problématique, annonce du plan.'),
      X.card('me-fc2', ['meth.argumentation'], 'I-E-I ?', 'Idée, Explication, Illustration.'),
      gpt(`« Voici mon analyse, ma problématique et mon plan pour “L’État doit-il tout prévoir ?”. Évalue-les comme un correcteur de concours : pertinence de la problématique, équilibre et progression du plan, qualité des exemples. Puis propose-moi un nouveau sujet du même niveau. »`),
    ]),
  ],
});


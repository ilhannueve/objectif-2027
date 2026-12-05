import { session, page, p, ul, ol, def, info, tip, warn, exam, pro, method, ex, table, flow, mindmap, timeline, juris, figure, gpt, X } from '../helpers';

export const pSfp = session({
  id: 'p-sfp-statut',
  week: 1,
  day: 5,
  order: 3,
  optional: true,
  subject: 'fonction-publique',
  goal: 'partiel-sfp',
  title: 'Statut de la fonction publique : l’essentiel pour le partiel',
  summary: 'Les trois versants, le code général de la fonction publique, la carrière, les droits et les obligations des agents publics.',
  durationMin: 45,
  notions: ['fpub.versants', 'fpub.categories', 'fpub.contractuels', 'fpub.obligations', 'fpub.droits', 'fpub.recrutement', 'fpub.carriere'],
  exams: ['partiels', 'inet'],
  sources: [
    { label: 'Code général de la fonction publique (Légifrance)', url: 'https://www.legifrance.gouv.fr/', kind: 'officiel', verified: false },
    { label: 'Portail de la fonction publique (DGAFP)', url: 'https://www.fonction-publique.gouv.fr/', kind: 'officiel', verified: false },
    { label: 'Vie publique — fiches « Fonction publique »', url: 'https://www.vie-publique.fr/fiches', kind: 'institutionnel', verified: false },
  ],
  pages: [
    page('intro', 'Pourquoi un statut ?', 'intro', 3, [
      p(`En France, la plupart des agents publics ne sont pas liés à leur employeur par un contrat, mais placés dans une **situation statutaire et réglementaire** : leurs droits et obligations sont fixés par la loi et le règlement, et peuvent être modifiés unilatéralement. Ce choix traduit une conception : protéger l’agent des pressions (politiques, économiques) pour garantir la **neutralité** et la **continuité** du service public.`),
      exam(`Ce cours est un socle général. Votre partiel porte sur **votre** cours : relisez-le en priorité et faites générer par ChatGPT des QCM à partir de vos propres notes (bouton « Faire créer des QCM » dans la page Partiels).`),
      pro(`Comme futur cadre (administrateur territorial, cadre de la Banque de France), vous recruterez, évaluerez et encadrerez des agents : maîtriser leurs droits et obligations est indispensable.`),
    ]),
    page('cadre', 'Le cadre juridique et les trois versants', 'definitions', 8, [
      def('Fonctionnaire', `Agent nommé dans un emploi permanent et **titularisé** dans un grade de la hiérarchie administrative. Il est dans une situation statutaire et réglementaire, et non contractuelle.`, 'fpub.versants'),
      def('Agent contractuel', `Agent public recruté par contrat (de droit public, le plus souvent). Son recrutement, longtemps dérogatoire, a été élargi par la loi de transformation de la fonction publique du 6 août 2019.`, 'fpub.contractuels'),
      table(['Versant', 'Employeurs', 'Exemples'], [
        ['Fonction publique de l’État (FPE)', 'Ministères, établissements publics de l’État', 'Enseignants, policiers, agents des finances publiques'],
        ['Fonction publique territoriale (FPT)', 'Communes, départements, régions, EPCI', 'Administrateurs et attachés territoriaux, agents techniques'],
        ['Fonction publique hospitalière (FPH)', 'Hôpitaux publics, établissements sociaux et médico-sociaux', 'Infirmiers, aides-soignants, directeurs d’hôpital'],
      ], 'Les trois versants'),
      timeline([
        { date: '1946', label: 'Premier statut général des fonctionnaires' },
        { date: '1983-1986', label: 'Statut général en quatre lois', text: 'Loi du 13 juillet 1983 (droits et obligations, dite « loi Le Pors »), puis lois de 1984 (État et territoriale) et de 1986 (hospitalière).' },
        { date: '2016', label: 'Loi du 20 avril 2016', text: 'Déontologie et droits et obligations des fonctionnaires.' },
        { date: '2019', label: 'Loi du 6 août 2019', text: 'Transformation de la fonction publique (contractuels, dialogue social, mobilité).' },
        { date: '2022', label: 'Code général de la fonction publique', text: 'Entré en vigueur le 1er mars 2022 : il regroupe les dispositions législatives du statut.' },
      ], 'Repères (dates à vérifier sur Légifrance)'),
      figure('Effectif de la fonction publique', 'environ 5,7 millions d’agents', 'DGAFP, rapport annuel sur l’état de la fonction publique — vérifier le dernier chiffre', 'récent'),
    ]),
    page('carriere', 'Leçon : la carrière', 'lesson', 9, [
      def('Catégories hiérarchiques', `**A** : conception, direction, encadrement ; **B** : application, encadrement intermédiaire ; **C** : exécution.`, 'fpub.categories'),
      def('Corps / cadre d’emplois', `Les fonctionnaires de l’État appartiennent à des **corps** ; ceux de la territoriale à des **cadres d’emplois**. Chaque corps ou cadre d’emplois a son statut particulier (recrutement, grades, échelons).`, 'fpub.categories'),
      def('Séparation du grade et de l’emploi', `Le **grade** (titre qui donne vocation à occuper un emploi) appartient au fonctionnaire ; l’**emploi** est le poste occupé. La suppression d’un emploi ne fait pas perdre le grade : c’est une garantie essentielle de la fonction publique de carrière.`, 'fpub.carriere'),
      flow([
        { label: 'Concours', text: 'Externe, interne, 3e concours' },
        { label: 'Nomination stagiaire', text: 'Période de stage et de formation' },
        { label: 'Titularisation', text: 'Entrée dans le grade' },
        { label: 'Avancement', text: 'D’échelon (ancienneté) et de grade (choix, examen)' },
        { label: 'Mobilité', text: 'Détachement, mise à disposition, disponibilité' },
      ], 'Le déroulement de carrière'),
      def('Principe d’égal accès', `Fondé sur l’article 6 de la DDHC (« tous les citoyens… sont également admissibles à toutes dignités, places et emplois publics, selon leur capacité, et sans autre distinction que celle de leurs vertus et de leurs talents »), il explique la règle du **concours**.`, 'fpub.recrutement'),
      info(`Positions statutaires : activité, détachement, disponibilité, congé parental (et, selon les versants, position hors cadres). La territoriale connaît aussi la règle de la **« liste d’aptitude »** : le lauréat d’un concours doit trouver lui-même un poste auprès d’une collectivité.`),
    ]),
    page('obligations', 'Mécanismes : obligations et droits', 'mechanisms', 10, [
      mindmap('Obligations de l’agent public', [
        { label: 'Neutralité et laïcité', children: ['Pas de manifestation de ses opinions dans le service', 'Égalité de traitement des usagers'] },
        { label: 'Probité, intégrité, dignité', children: ['Prévention des conflits d’intérêts (loi de 2016)', 'Impartialité'] },
        { label: 'Obéissance hiérarchique', children: ['Sauf ordre manifestement illégal et de nature à compromettre gravement un intérêt public'] },
        { label: 'Secret et discrétion', children: ['Secret professionnel', 'Discrétion professionnelle sur les faits connus dans le service'] },
        { label: 'Réserve', children: ['Mesure dans l’expression publique, appréciée au cas par cas par le juge'] },
        { label: 'Service', children: ['Exercer ses fonctions (cumul d’activités encadré)', 'Assurer la continuité du service'] },
      ]),
      table(['Droit', 'Contenu'], [
        ['Liberté d’opinion', 'Aucune distinction selon les opinions politiques, syndicales, religieuses (mais neutralité dans le service)'],
        ['Droit syndical et de grève', 'Le droit de grève s’exerce dans le cadre des lois qui le réglementent (Préambule de 1946)'],
        ['Protection fonctionnelle', 'L’administration protège l’agent contre les attaques liées à ses fonctions'],
        ['Rémunération', 'Après service fait : traitement indiciaire, primes'],
        ['Formation, participation', 'Formation tout au long de la vie, instances de dialogue social'],
      ], 'Principaux droits'),
      juris('CE, Ass., 7 juillet 1950, Dehaene', `En l’absence de loi d’ensemble, il appartient au Gouvernement (et aux chefs de service) de réglementer le droit de grève des agents publics pour éviter un usage abusif ou contraire à l’ordre public : conciliation entre droit de grève et continuité du service public.`),
      juris('CE, avis, 3 mai 2000, Mlle Marteaux', `Le principe de laïcité fait obstacle à ce que les agents publics manifestent leurs croyances religieuses dans l’exercice de leurs fonctions : l’obligation de neutralité est stricte.`),
      warn(`Ne confondez pas **secret professionnel** (protection des informations concernant les personnes, pénalement sanctionné) et **discrétion professionnelle** (faits et documents dont l’agent a connaissance dans le service).`),
    ]),
    page('exercices', 'Exercices', 'exercises', 8, [
      X.match('sfp-m1', ['fpub.obligations', 'fpub.droits'], [['Neutralité', 'Ne pas manifester ses opinions dans le service'], ['Protection fonctionnelle', 'Défense de l’agent attaqué en raison de ses fonctions'], ['Obéissance hiérarchique', 'Exécuter les ordres, sauf illégalité manifeste et grave'], ['Discrétion professionnelle', 'Ne pas divulguer les faits connus dans le service']], `Distinguez obligations (neutralité, obéissance, discrétion) et droits (protection fonctionnelle).`),
      X.mcq('sfp-q1', ['fpub.versants'], `Combien de versants compte la fonction publique ?`, ['Deux', 'Trois', 'Quatre', 'Cinq'], 1, `État, territoriale, hospitalière.`, 1),
      X.mcq('sfp-q2', ['fpub.carriere'], `La séparation du grade et de l’emploi signifie que :`, ['Le fonctionnaire perd son grade si son poste est supprimé', 'Le grade appartient au fonctionnaire, indépendamment de l’emploi occupé', 'L’emploi est attribué à vie', 'Les contractuels ont un grade'], 1, `C’est une garantie de la fonction publique de carrière.`),
      X.mcq('sfp-q3', ['fpub.obligations'], `Un agent peut refuser d’exécuter un ordre :`, ['Jamais', 'S’il le juge inopportun', 'S’il est manifestement illégal et de nature à compromettre gravement un intérêt public', 'Avec l’accord de son syndicat'], 2, `Ce sont les deux conditions cumulatives posées par le statut.`),
      X.tf('sfp-tf1', ['fpub.contractuels'], `Le fonctionnaire est lié à son administration par un contrat de travail.`, false, `Il est dans une situation statutaire et réglementaire.`),
      X.tf('sfp-tf2', ['fpub.droits'], `Le droit de grève des agents publics est reconnu mais peut être encadré pour assurer la continuité du service public.`, true, `Préambule de 1946 et jurisprudence Dehaene (1950).`),
      X.open('sfp-o1', ['fpub.obligations'], `Question de réflexion (15 lignes) : « La neutralité de l’agent public est-elle compatible avec sa liberté d’opinion ? »`, { kind: 'question', modelAnswer: `Distinguer la liberté d’opinion (garantie : aucune discrimination selon les opinions) et sa manifestation dans le service (interdite par la neutralité) ; hors service, l’obligation de réserve module l’expression selon le niveau hiérarchique ; exemples : avis Marteaux (2000), loi de 2016 ; conclusion : la neutralité protège à la fois l’usager (égalité) et l’agent.`, minutes: 10 }),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 7, [
      ul(
        'Fonctionnaire = situation statutaire et réglementaire ; trois versants ; code général de la fonction publique (2022).',
        'Carrière : concours, stage, titularisation, avancement ; séparation du grade et de l’emploi.',
        'Obligations : neutralité, laïcité, probité, obéissance (sauf illégalité manifeste et grave), secret, discrétion, réserve.',
        'Droits : opinion, syndicat, grève encadrée, protection fonctionnelle, rémunération après service fait.',
        'Loi de 2019 : recours élargi aux contractuels.',
      ),
      X.card('sfp-c1', ['fpub.carriere'], 'Corps ou cadre d’emplois ?', 'Corps : fonction publique de l’État et hospitalière ; cadre d’emplois : fonction publique territoriale.'),
      X.card('sfp-c2', ['fpub.recrutement'], 'Fondement de l’égal accès aux emplois publics ?', 'Article 6 de la DDHC ; il justifie le recrutement par concours.'),
      gpt(`« Voici mon cours de statut de la fonction publique [coller]. Pose-moi 10 questions de partiel, corrige mes réponses, puis donne-moi les 5 notions qui tombent le plus souvent. »`),
    ]),
  ],
});

const DOC = (t: string) => t;

export const pNs = session({
  id: 'p-ns-methode',
  week: 1,
  day: 5,
  order: 4,
  optional: true,
  subject: 'methodologie',
  goal: 'partiel-ns',
  title: 'Note de synthèse : la méthode complète',
  summary: 'Comprendre l’exercice, dépouiller un dossier, construire un plan, rédiger une note neutre et gérer son temps.',
  durationMin: 45,
  notions: ['meth.note-synthese', 'meth.plan', 'meth.introduction', 'ed.lecture'],
  exams: ['partiels', 'inet', 'bdf'],
  sources: [{ label: 'Rapports de jury des concours administratifs (sites officiels)', url: 'https://inet.cnfpt.fr/', kind: 'officiel', verified: false }],
  pages: [
    page('intro', 'Ce qu’on attend d’une note de synthèse', 'intro', 3, [
      p(`La note de synthèse consiste à rendre compte, de manière **objective, ordonnée et concise**, d’un dossier de documents, pour permettre à un décideur de comprendre rapidement une question. Elle ne contient **ni opinion personnelle, ni connaissance extérieure au dossier** (sauf consigne contraire).`),
      exam(`Vérifiez dans votre cours les consignes propres à votre partiel (durée, nombre de pages, citation des documents). Elles priment sur les conseils généraux de cette séance.`),
      pro(`C’est l’écrit le plus proche du travail quotidien d’un cadre : informer sa hiérarchie avec rigueur. L’étude de dossier de la Banque de France mobilise les mêmes compétences.`),
    ]),
    page('etapes', 'Leçon : les cinq étapes', 'lesson', 9, [
      ol(
        '**Lire le sujet et la commande** : qui est le destinataire ? Quelle question ? Quelle longueur ?',
        '**Survoler le dossier** : sommaire, nature et date des documents, auteurs.',
        '**Lire activement** chaque document en relevant les idées utiles au sujet (et seulement elles).',
        '**Construire le plan** à partir d’un tableau de dépouillement : regrouper les idées par thème.',
        '**Rédiger** : introduction, deux parties équilibrées, transitions, sans conclusion longue (selon les consignes).',
      ),
      table(['Idée', 'Doc 1', 'Doc 2', 'Doc 3', 'Doc 4'], [
        ['Constat du problème', '✓', '', '✓', ''],
        ['Causes', '', '✓', '✓', ''],
        ['Réponses publiques', '', '', '', '✓'],
        ['Limites', '✓', '', '', '✓'],
      ], 'Le tableau de dépouillement : une ligne par idée, une colonne par document'),
      tip(`Répartition du temps indicative pour 3 heures : lecture et dépouillement 1 h 15 ; plan 20 à 30 min ; rédaction 1 h 15 ; relecture 10 min.`),
    ]),
    page('plan', 'Explications : le plan et l’introduction', 'explanation', 8, [
      p(`Le plan est en général en **deux parties et deux sous-parties**, avec des titres apparents et informatifs. Il doit répondre à la question posée et couvrir **tous les documents importants**.`),
      ex(`Sujet : « Les politiques locales de lutte contre la désertification médicale ». I. Un phénomène aux causes multiples qui fragilise l’accès aux soins (A. Constat ; B. Causes). II. Des réponses locales nombreuses mais aux effets limités (A. Leviers des collectivités ; B. Limites et pistes).`, 'Plan type constat / réponses'),
      def('Introduction', `Accroche liée au dossier, définition du sujet, contexte, problématique (souvent la question de la commande reformulée), annonce du plan.`, 'meth.introduction'),
      warn(`Erreurs fréquentes : paraphraser document par document ; donner son avis ; oublier un document essentiel ; dépasser la longueur imposée ; titres vagues (« Les avantages »).`),
      method(`Citez les documents entre parenthèses (doc. 3) quand vos consignes le prévoient ; reformulez plutôt que de recopier ; un paragraphe = une idée.`),
    ]),
    page('entrainement', 'Entraînement : dépouiller un mini-dossier', 'exercises', 15, [
      info(DOC(`**Document 1 (fictif, à visée pédagogique)** — Une enquête réalisée dans un département rural indique que la moitié des médecins généralistes ont plus de 60 ans et que plusieurs communes n’ont plus de cabinet.

**Document 2 (fictif)** — Selon une association d’élus, les jeunes médecins privilégient l’exercice collectif et la proximité de services (écoles, emploi du conjoint).

**Document 3 (fictif)** — Une communauté de communes a ouvert une maison de santé pluriprofessionnelle ; trois médecins s’y sont installés en deux ans.

**Document 4 (fictif)** — Un rapport souligne que les aides financières à l’installation ont des effets limités si l’environnement de vie n’est pas attractif.`), 'Mini-dossier'),
      X.match('ns-m1', ['meth.note-synthese'], [['Vieillissement des médecins', 'Document 1'], ['Attentes des jeunes médecins', 'Document 2'], ['Maison de santé pluriprofessionnelle', 'Document 3'], ['Limites des aides financières', 'Document 4']], `C’est la première étape du dépouillement : associer chaque idée à sa source.`),
      X.mcq('ns-q1', ['meth.plan'], `Quel plan est le plus adapté à ce mini-dossier ?`, ['I. Doc 1 et 2 ; II. Doc 3 et 4', 'I. Un accès aux soins fragilisé par la démographie médicale et les attentes des praticiens ; II. Des réponses locales prometteuses mais insuffisantes seules', 'I. Mon avis ; II. L’avis des élus', 'I. Les médecins ; II. Les communes ; III. L’argent'], 1, `Plan thématique couvrant tous les documents, avec des titres informatifs ; A et C sont des plans document par document ou d’opinion.`),
      X.open('ns-o1', ['meth.note-synthese', 'meth.introduction'], `Rédigez l’introduction (8 à 10 lignes) d’une note destinée au président de la communauté de communes, à partir de ce mini-dossier.`, { kind: 'note-synthese', guidance: `Accroche factuelle tirée du dossier, enjeu (accès aux soins), problématique, annonce du plan. Aucune donnée extérieure.`, modelAnswer: `Exemple : « Dans plusieurs communes du territoire, aucun cabinet médical n’est plus ouvert, et la moitié des généralistes du département ont plus de 60 ans (doc. 1). Cette situation menace l’égal accès aux soins. Les collectivités, sans compétence directe en matière de santé, disposent pourtant de leviers (doc. 3). Quelles réponses locales permettent d’attirer durablement des médecins ? Après avoir analysé les causes de la désertification (I), la présente note examine les réponses engagées et leurs limites (II). »`, minutes: 10 }),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 10, [
      ul('Objectivité : ni opinion, ni connaissance extérieure.', 'Tableau de dépouillement → plan thématique en 2 × 2.', 'Introduction : accroche, définition, contexte, problématique, annonce.', 'Tous les documents essentiels sont exploités et cités.', 'Gestion du temps : environ 40 % lecture, 15 % plan, 40 % rédaction.'),
      X.card('ns-c1', ['meth.note-synthese'], 'Deux interdits de la note de synthèse ?', 'Donner son opinion ; ajouter des connaissances extérieures au dossier (sauf consigne contraire).'),
      gpt(`« Voici un sujet de note de synthèse de mes annales et ma copie. Corrige-la selon les critères d’un jury : fidélité au dossier, plan, objectivité, expression. Donne une note indicative sur 20. »`),
      tip(`Faites une note complète en conditions réelles dans Rédactions → « Note de synthèse » avec un temps imparti.`),
    ]),
  ],
});


import { session, page, h, p, ul, def, tip, warn, method, ex, table, X, withPageChapters } from '../helpers';

/** Culture numérique — 12 fiches de révision expliquées (pack partiels, décembre 2026). Contenu repris du PDF fourni. */
const raw = session({
  id: 'p-cn',
  week: 2,
  day: 3,
  order: 1,
  optional: true,
  subject: 'culture-numerique',
  goal: 'partiel-cn',
  title: 'Partiel Culture numérique — les 12 fiches',
  summary: 'CRCN, information, partage, dématérialisation, open data, cloud, acteurs, RGPD, sécurité, IA et droits, IA pour réviser.',
  durationMin: 116,
  status: 'verifie',
  exams: ['partiels'],
  sources: [
    { label: 'Culture numérique — fiches de révision expliquées (pack partiels, décembre 2026), d’après les supports de X. Bailly (IPAG, Université de Montpellier) — cours fourni', kind: 'manuel', verified: true },
    { label: 'CNIL — L’essentiel sur les bases légales', url: 'https://www.cnil.fr/fr/les-bases-legales/liceite-essentiel-sur-les-bases-legales', kind: 'officiel', verified: false },
    { label: 'CNIL — Les six grands principes du RGPD', url: 'https://www.cnil.fr/fr/comprendre-le-rgpd/les-six-grands-principes-du-rgpd', kind: 'officiel', verified: false },
    { label: 'CNIL — Entrée en vigueur du règlement européen sur l’IA', url: 'https://www.cnil.fr/fr/entree-en-vigueur-du-reglement-europeen-sur-lia-les-premieres-questions-reponses-de-la-cnil', kind: 'officiel', verified: false },
  ],
  pages: [
    page('prep', 'Préparer l’épreuve (mercredi 16 décembre)', 'intro', 6, [
      p(`Question centrale : **comment améliorer le service public grâce au numérique tout en garantissant les droits, la sécurité, l’accessibilité et la maîtrise des outils ?** Savoir coder ne suffit pas ; connaître les enjeux ne remplace pas les gestes pratiques.`),
      ul(
        'CRCN : rechercher et vérifier l’information, collaborer, produire, protéger et résoudre des problèmes numériques.',
        'Dématérialisation : mesurer l’accès réel, les abandons, l’accessibilité et le maintien d’un accompagnement humain.',
        'Open data / big data : ouverture sous réserve des secrets protégés ; volume ≠ qualité ; anonymisation ≠ pseudonymisation.',
        'Cloud : IaaS, PaaS, SaaS ; public/privé/hybride ; dépendance, réversibilité, interopérabilité, souveraineté.',
        'Acteurs : DINUM, CNIL, ANSSI, CADA, Défenseur des droits, DPO et RSSI — ne pas confondre leurs missions.',
        'RGPD : finalité, minimisation, exactitude, conservation, sécurité, base légale et droits des personnes.',
        'IA : algorithme, IA générative, biais, hallucinations, supervision humaine, transparence, règlement européen IA.',
      ),
      method(`Pour chaque cas pratique : **quelle finalité ? quelles données ? quelle base légale ? quels risques ? qui est responsable ? quels droits et recours ? quelle possibilité de correction humaine ?**`, 'Méthode d’épreuve'),
      warn(`L’horaire de l’épreuve est « à confirmer » dans le support : vérifie-le dans ton calendrier officiel.`),
    ]),

    page('ch01', 'Fiche 1 — Le socle des compétences numériques', 'lesson', 8, [
      def('CRCN', `Cadre de référence des compétences numériques : **seize compétences en cinq domaines**, décrivant une progression de gestes simples à une maîtrise plus autonome et critique.`),
      table(['Domaine', 'Savoir-faire', 'Exemple administratif'], [
        ['Information et données', 'Chercher, évaluer, classer, traiter', 'Retrouver la version à jour d’un texte et vérifier sa source'],
        ['Communication et collaboration', 'Choisir le canal, partager, coopérer', 'Donner un accès lecteur plutôt qu’un lien public à un dossier'],
        ['Création de contenus', 'Produire et adapter un document', 'Titres structurés et mise en page lisible'],
        ['Protection et sécurité', 'Protéger accès, données et personnes', 'Authentification renforcée, vigilance face à l’hameçonnage'],
        ['Environnement numérique', 'Comprendre et résoudre un problème', 'Distinguer panne réseau, erreur de droits et fichier absent'],
      ], 'Les cinq domaines'),
      p(`**Démarche pratique** : définir l’objectif avant l’outil → identifier les contraintes (format, public, confidentialité) → choisir la méthode → réaliser → vérifier. Exemple : trier une colonne de noms sans déplacer les autres colonnes détruit l’association nom/dossier ; on trie tout le tableau puis on vérifie quelques lignes et les en-têtes.`),
      tip(`La compétence numérique associe savoir-faire, compréhension et jugement : protection d’autrui, fiabilité des informations, impacts environnementaux, capacité à apprendre un outil nouveau.`),
      h('Testez-vous'),
      X.mcq('cn-q011', [], 'Le CRCN organise :', ['Cinq compétences en seize domaines', 'Seize compétences en cinq domaines', 'Douze compétences en trois domaines', 'Huit niveaux sans domaines'], 1, 'Seize compétences, cinq domaines.', 1),
      X.card('cn-c01', [], 'Pourquoi connaître un logiciel ne suffit-il pas toujours ?', 'Il faut aussi juger la fiabilité, la sécurité et la pertinence du résultat.'),
    ]),

    page('ch02', 'Fiche 2 — Chercher, vérifier et organiser l’information', 'lesson', 8, [
      p(`Recherche fiable : mots-clés précis, **auteur, date, périmètre, source originale**. Pour une règle juridique : distinguer projet, texte publié, entrée en vigueur et version applicable. Deux sites recopiant le même article ne sont **pas deux confirmations indépendantes**. L’IA générative peut proposer une piste, mais une référence plausible peut être inventée : ouvrir la source, vérifier le passage, citer le document réellement utilisé.`),
      def('Métadonnées', `Informations qui décrivent un fichier (auteur, dates, format, localisation) ; elles peuvent révéler des informations privées.`),
      warn(`Une **synchronisation** réplique les changements, donc aussi une suppression ou un chiffrement malveillant. Une **sauvegarde** permet de revenir à une version antérieure ou à une copie indépendante.`),
      table(['Format', 'Usage'], [
        ['PDF', 'Diffusion stable, mais pas automatiquement accessible'],
        ['DOCX / ODT', 'Édition structurée'],
        ['CSV', 'Tableau simple, sans mises en forme ni formules'],
        ['XLSX / ODS', 'Calculs et feuilles'],
      ], 'Formats (changer l’extension ne convertit pas)'),
      p(`Nommage stable et versions identifiables (ex. 2026-12-02_note_service_v02). Dans un tableur : distinguer texte, nombre et date, vérifier séparateurs décimaux et doublons ; une moyenne ne décrit pas toute une distribution.`),
      h('Testez-vous'),
      X.tf('cn-tf02', [], 'Renommer une photo en « .pdf » la convertit en document PDF.', false, 'Une vraie conversion est nécessaire.'),
      X.mcq('cn-q021', [], 'Une synchronisation :', ['Remplace toute sauvegarde', 'Peut reproduire une suppression', 'Conserve toujours les anciennes versions', 'Chiffre les données'], 1, 'Elle réplique les changements.', 1),
      X.card('cn-c02', [], 'Deux sites qui recopient le même article sont-ils deux vérifications indépendantes ?', 'Pas nécessairement : ils peuvent reproduire la même erreur.'),
    ]),

    page('ch03', 'Fiche 3 — Partager, collaborer et produire un document', 'lesson', 8, [
      def('Moindre privilège', `Donner uniquement l’accès nécessaire, pour la durée et les destinataires pertinents. Lecteur, commentateur et éditeur ne sont pas équivalents.`),
      p(`Un espace partagé indique une **version de référence et un responsable**. La coédition évite les copies multiples mais exige gestion des droits, suivi des modifications et règles de nommage ; envoyer le fichier à chacun crée des versions divergentes.`),
      p(`**Produire pour un public** : titres hiérarchisés, paragraphes courts, liens explicites, tableaux avec en-têtes ; l’information ne dépend pas seulement d’une couleur ; images porteuses d’information décrites. L’**accessibilité** ne se réduit pas à agrandir le texte : ordre de lecture, contrastes, clavier et structure comptent.`),
      p(`**Droit et identité numérique** : droit d’auteur, droit à l’image, vie privée, protection des données. Une ressource visible sur Internet n’est pas automatiquement libre de réutilisation ; une licence précise les conditions.`),
      ex(`Une liste d’élèves peut être partagée avec l’équipe pédagogique autorisée sans être placée sur un lien public. Publier davantage augmente le risque sans améliorer la mission : la compétence numérique consiste aussi à choisir de ne pas diffuser.`),
      h('Testez-vous'),
      X.tf('cn-tf03', [], 'Un PDF est accessible dès lors qu’il s’ouvre.', false, 'Structure, ordre de lecture, contrastes et descriptions peuvent être nécessaires.'),
      X.fill('cn-f03', [], `Bon partage = bons [[destinataires]] + bons [[droits]] + bon [[contenu]].`, 'Fiche 3.', 'Complétez'),
      X.card('cn-c03', [], 'Une ressource visible sur Internet est-elle libre de réutilisation ?', 'Non : droit d’auteur, droit à l’image, vie privée ; une licence précise les conditions d’usage et d’attribution.'),
    ]),

    page('ch04', 'Fiche 4 — Dématérialisation et qualité du service public', 'lesson', 8, [
      table(['Notion', 'Sens'], [
        ['Numériser', 'Convertir un support en fichier'],
        ['Dématérialiser', 'Permettre une démarche ou un échange numérique'],
        ['Transformer', 'Revoir aussi l’organisation, les procédures, les échanges de données et la relation aux usagers'],
      ], 'Numériser n’est pas transformer'),
      p(`**Bénéfices** : disponibilité, moins de déplacements, délais plus courts, traçabilité, mutualisation, moins d’erreurs de ressaisie. L’**interopérabilité** suppose aussi des règles juridiques et sémantiques communes. Le principe **« dites-le-nous une fois »** évite de redemander les mêmes informations lorsque les échanges sont autorisés et fiables ; il ne justifie pas une circulation illimitée des données.`),
      p(`**Risques** : illectronisme ; fracture numérique (accès, équipement, connexion, compétences) ; handicap, langue, complexité. Le tout-numérique peut produire **non-recours aux droits**, surcharge des proches, perte d’un interlocuteur : accompagnement et contact humain sont des éléments de qualité.`),
      tip(`Évaluer : temps réellement gagné, **taux d’abandon**, erreurs, accessibilité, satisfaction, disponibilité, coût complet. La réussite est celle de l’usager, pas seulement la mise en ligne du formulaire.`, 'Comment évaluer ?'),
      h('Testez-vous'),
      X.match('cn-m04', [], [['Numériser', 'Support → fichier'], ['Dématérialiser', 'Démarche numérique'], ['Transformer', 'Revoir l’organisation et la relation à l’usager']], 'Trois niveaux différents.'),
      X.mcq('cn-q041', [], 'Pourquoi mesurer les abandons d’une démarche ?', ['Pour calculer le coût du serveur', 'Parce qu’un coût faible par dossier terminé peut masquer des usagers exclus', 'C’est une obligation du RGPD', 'Pour fixer les délais légaux'], 1, 'La réussite est celle de l’usager.'),
      X.card('cn-c04', [], 'Illectronisme ?', 'Les difficultés à utiliser les outils et services numériques.'),
    ]),

    page('ch05', 'Fiche 5 — Données ouvertes, big data et réutilisation', 'lesson', 8, [
      p(`**Open data** : rendre certaines informations accessibles et réutilisables dans des conditions précisées (transparence, recherche, innovation, évaluation). Une donnée doit être documentée, exploitable et à jour. Ouvrir ne signifie **pas publier tout** : vie privée, secrets protégés et propriété intellectuelle limitent diffusion et réutilisation.`),
      p(`**Big data** : ensembles volumineux, variés, produits rapidement. Le volume ne garantit ni exactitude, ni représentativité, ni pertinence : un fichier massif mais biaisé peut amplifier une erreur. Une valeur brute devient information une fois interprétée dans un contexte.`),
      table(['Notion', 'Sens', 'Données personnelles ?'], [
        ['Anonymisation', 'Rend en pratique impossible l’identification selon des critères exigeants', 'Non, si réussie'],
        ['Pseudonymisation', 'Remplace des identifiants directs ; réidentification possible avec d’autres informations', 'Oui, elles restent personnelles'],
      ], 'Ne pas confondre'),
      p(`**Accès** : le droit d’accès aux documents administratifs permet, sous conditions, de demander des documents existants ; la **CADA** intervient dans les procédures de refus. Publication proactive ≠ communication sur demande. Exemple : publier des statistiques agrégées de délais informe sans exposer les dossiers individuels.`),
      h('Testez-vous'),
      X.tf('cn-tf05', [], 'Supprimer le nom d’un fichier suffit à l’anonymiser.', false, 'Date, commune et profession rare peuvent permettre de reconnaître la personne.'),
      X.mcq('cn-q051', [], 'Des données pseudonymisées :', ['Ne sont plus personnelles', 'Restent des données personnelles', 'Sont publiables librement', 'Sont anonymes'], 1, 'La réidentification reste possible.'),
      X.card('cn-c05', [], 'Une donnée communicable à son titulaire est-elle publiable pour tous ?', 'Non : destinataires, secrets et protection des personnes doivent être examinés.'),
    ]),

    page('ch06', 'Fiche 6 — Cloud, souveraineté et dépendances', 'lesson', 8, [
      table(['Modèle', 'Ce qui est fourni'], [
        ['IaaS', 'Infrastructure : calcul, stockage, réseau'],
        ['PaaS', 'Plateforme pour développer ou déployer des applications'],
        ['SaaS', 'Logiciel fourni comme service'],
      ], 'Trois modèles de service'),
      p(`**Cloud public** = offre mutualisée pour plusieurs clients (pas des données visibles par le public) ; **privé** = réservé à une organisation ; **hybride** = combinaison. Intérêts : adapter les capacités, mutualiser, déployer vite. Les coûts ne baissent pas automatiquement (abonnements, transferts, sécurité, migration).`),
      def('Réversibilité', `Capacité à récupérer données et services dans des formats utilisables pour changer de solution. L’interopérabilité réduit les enfermements ; clauses contractuelles et compétences internes restent indispensables.`),
      p(`**Risques** : dépendance, indisponibilité, accès non autorisé, difficulté de sortie, contraintes juridiques étrangères. La localisation physique du serveur ne suffit pas à savoir qui contrôle le service. **Souveraineté numérique** : maîtrise des infrastructures, données, règles et choix stratégiques — pas simplement « acheter français ». La doctrine « cloud au centre » ne se résume pas à une interdiction universelle d’un logiciel commercial.`),
      h('Testez-vous'),
      X.match('cn-m06', [], [['IaaS', 'Infrastructure'], ['PaaS', 'Plateforme de développement'], ['SaaS', 'Logiciel comme service'], ['Cloud hybride', 'Combinaison d’environnements']], 'Le vocabulaire du cloud.'),
      X.tf('cn-tf06', [], 'Cloud public signifie que les données sont publiques.', false, 'C’est un mode d’offre technique mutualisé.'),
      X.card('cn-c06', [], 'Pourquoi la réversibilité est-elle importante dans le cloud ?', 'Sans export dans un format utile, l’administration devient dépendante du fournisseur et ne peut pas changer de solution.'),
    ]),

    page('ch07', 'Fiche 7 — Les acteurs et les règles de l’administration numérique', 'lesson', 8, [
      table(['Acteur', 'Rôle principal', 'Confusion à éviter'], [
        ['DINUM', 'Stratégie et coordination du numérique de l’État, services et méthodes communs', 'Pas l’autorité générale de sanction du RGPD'],
        ['CNIL', 'Protection des données personnelles : conseil, contrôle, sanctions dans son champ', 'Pas le service informatique de chaque ministère'],
        ['ANSSI', 'Cybersécurité et protection des systèmes d’information', 'La sécurité n’épuise pas la vie privée'],
        ['CADA', 'Accès aux documents administratifs et réutilisation', 'Un avis n’est pas un jugement d’annulation'],
        ['Défenseur des droits', 'Droits, discriminations, relations avec les services publics', 'Ne remplace pas tous les recours juridictionnels'],
        ['DPO / RSSI', 'Référents internes données personnelles / sécurité', 'Fonctions distinctes mais coordonnées'],
      ], 'Qui fait quoi ?'),
      p(`**FranceConnect** facilite l’identification via des identités reconnues ; il n’autorise pas chaque service à lire les données des autres. Collectivités et opérateurs participent aussi à la transformation ; usagers et agents doivent être associés à la conception.`),
      p(`**Union européenne** : le **RGPD** protège les données ; le **DSA** traite la responsabilité et les obligations des services intermédiaires ; le **DMA** encadre certaines grandes plateformes. Objectifs et champs différents.`),
      h('Testez-vous'),
      X.match('cn-m07', [], [['DINUM', 'Coordination du numérique de l’État'], ['CNIL', 'Protection des données personnelles'], ['ANSSI', 'Cybersécurité'], ['CADA', 'Accès aux documents administratifs']], 'Les acteurs.', 'Reliez chaque acteur à sa mission'),
      X.mcq('cn-q071', [], 'Le texte européen qui encadre certaines grandes plateformes est :', ['Le RGPD', 'Le DSA', 'Le DMA', 'Le CRPA'], 2, 'DSA : services intermédiaires ; RGPD : données.'),
      X.card('cn-c07', [], 'FranceConnect autorise-t-il chaque service à lire toutes les données des autres ?', 'Non : identifier une personne n’autorise pas automatiquement tous les échanges de données.'),
    ]),

    page('ch08', 'Fiche 8 — RGPD : données, bases légales et principes', 'lesson', 8, [
      def('Donnée personnelle', `Concerne une personne identifiée ou identifiable (nom, identifiant, localisation, combinaison d’éléments). Collecter, classer, conserver, consulter, transmettre sont des **traitements**.`),
      p(`Le **RGPD** est applicable depuis le **25 mai 2018** ; la **loi Informatique et libertés du 6 janvier 1978**, modifiée, complète le cadre français. Le **responsable de traitement** détermine finalités et moyens ; le **sous-traitant** agit pour son compte.`),
      table(['Six bases légales'], [
        ['Consentement'], ['Contrat'], ['Obligation légale'], ['Intérêts vitaux'], ['Mission d’intérêt public ou exercice de l’autorité publique'], ['Intérêt légitime (dans son champ)'],
      ], 'Base choisie avant le traitement, en cohérence avec la finalité'),
      p(`Les données sensibles (santé, religion, opinions politiques…) exigent une condition particulière en plus d’une base générale. **Principes** : finalité ; minimisation (une tranche d’âge peut suffire au lieu de la date de naissance) ; information ; exactitude ; conservation limitée ; sécurité ; démontrer la conformité. **Privacy by design** (dès la conception) et **by default** (paramètres protecteurs par défaut).`),
      ex(`Une mairie inscrit des enfants à une activité : données nécessaires, personnes autorisées, durée de conservation, information des familles. Publier le tableau nominatif sur Internet est une nouvelle opération qui exige sa propre analyse.`),
      h('Testez-vous'),
      X.tf('cn-tf08', [], 'Le consentement est toujours obligatoire pour traiter des données personnelles.', false, 'Six bases légales existent.'),
      X.mcq('cn-q081', [], 'Le responsable de traitement est :', ['Toujours le prestataire informatique', 'L’acteur qui détermine les finalités et les moyens', 'Le DPO', 'La CNIL'], 1, 'Selon le rôle réel et juridique de chacun.'),
      X.fill('cn-f08', [], `Le RGPD est applicable depuis le [[25 mai 2018]] ; la loi Informatique et libertés date du [[6 janvier 1978]].`, 'Fiche 8.', 'Complétez'),
      X.card('cn-c08', [], 'Base légale, finalité, minimisation ?', 'Base légale : pourquoi a-t-on le droit ? Finalité : pour quoi faire ? Minimisation : quelles données sont vraiment nécessaires ?'),
    ]),

    page('ch09', 'Fiche 9 — Droits, sécurité et gestion des risques', 'lesson', 8, [
      p(`**Droits** : information, accès, rectification, effacement, limitation, opposition, portabilité — selon leurs conditions, pas tous absolus. Une **analyse d’impact** est requise pour certains traitements à risque élevé. Le **DPO** conseille et suit la conformité sans porter seul la responsabilité.`),
      table(['Objectif', 'Question', 'Incident type'], [
        ['Confidentialité', 'Qui voit ?', 'Fuite'],
        ['Intégrité', 'Est-ce intact ?', 'Modification erronée'],
        ['Disponibilité', 'Peut-on y accéder quand nécessaire ?', 'Panne'],
      ], 'Trois objectifs de sécurité'),
      p(`**Mesures** : authentification renforcée, mots de passe adaptés, mises à jour, accès limités, sauvegardes testées, chiffrement, journalisation, formation. Aucune mesure isolée ne supprime le risque. **Hameçonnage** : vérifier le destinataire et le domaine réel. **Rançongiciel** : continuité grâce à des copies isolées et une organisation de crise.`),
      ex(`Un agent envoie un fichier à une mauvaise adresse : potentiellement une violation de données personnelles, même sans piratage. Il alerte par la procédure interne pour analyser le risque et les obligations éventuelles de notification.`),
      h('Testez-vous'),
      X.tf('cn-tf09', [], 'Le cadenas HTTPS prouve qu’un site est honnête.', false, 'Un site frauduleux peut aussi chiffrer ses échanges.'),
      X.match('cn-m09', [], [['Confidentialité', 'Fuite'], ['Intégrité', 'Modification erronée'], ['Disponibilité', 'Panne']], 'Trois incidents différents.'),
      X.card('cn-c09', [], 'Un envoi à la mauvaise adresse est-il un incident de sécurité ?', 'Oui, potentiellement une violation de données personnelles, même sans piratage : alerter par la procédure interne.'),
    ]),

    page('ch10', 'Fiche 10 — IA, algorithmes et IA générative', 'lesson', 8, [
      table(['Notion', 'Sens'], [
        ['Algorithme', 'Suite d’instructions ou de règles de traitement (tous ne sont pas des IA)'],
        ['Apprentissage automatique', 'Ajuste un modèle à partir de données pour une tâche'],
        ['IA générative', 'Produit des contenus : texte, image, son, code'],
        ['Grand modèle de langage', 'Produit des séquences plausibles à partir de régularités apprises : fluidité ≠ vérité'],
      ], 'Trois notions (et une précision)'),
      p(`**Usages** : classer des demandes, rechercher dans des documents, préparer des réponses, détecter des anomalies. **Risques** : erreurs, biais, discrimination, opacité, fuite de données, dépendance, perte de compétences.`),
      def('Biais d’automatisation', `Tendance à trop croire un résultat parce qu’une machine l’a fourni. Une supervision formelle ne suffit pas : l’agent doit comprendre les limites, disposer de temps, pouvoir contredire le résultat et conserver une voie de recours.`),
      p(`Un biais peut venir de données non représentatives, d’un objectif mal choisi ou d’un usage inadéquat. **Sobriété** : outil proportionné à l’utilité réelle (énergie, eau selon les sites, travail d’annotation).`),
      h('Testez-vous'),
      X.tf('cn-tf10', [], 'Tout algorithme est une IA.', false, 'Un algorithme est une suite de règles ; tous ne sont pas des IA.'),
      X.mcq('cn-q101', [], 'Ajouter davantage de données corrige-t-il toujours un biais ?', ['Oui, toujours', 'Non : elles peuvent reproduire le même manque de représentativité', 'Oui, si elles sont récentes', 'Seulement pour l’IA générative'], 1, 'La quantité ne garantit pas la représentativité.'),
      X.card('cn-c10', [], 'Automatiser une tâche transfère-t-il la responsabilité à la machine ?', 'Non : l’agent doit pouvoir vérifier et contredire le résultat.'),
    ]),

    page('ch11', 'Fiche 11 — IA et droits : les garanties à connaître', 'lesson', 8, [
      p(`**Article 22 du RGPD** : encadre les décisions **exclusivement automatisées** produisant des effets juridiques ou significatifs comparables ; exceptions sous conditions et garanties. Aide à la décision ≠ décision entièrement automatisée ; une validation humaine fictive ne suffit pas.`),
      p(`**Article L.311-3-1 du CRPA** : information explicite pour les décisions individuelles prises sur le fondement d’un traitement algorithmique, et communication de certaines caractéristiques à l’intéressé sur demande, sous réserve des secrets protégés. **Transparence** ≠ publier tout le code : comprendre le rôle du traitement et pouvoir contester utilement.`),
      p(`**Règlement européen sur l’IA (adopté en 2024)** : approche fondée sur les risques — pratiques interdites, usages à haut risque fortement encadrés, obligations de transparence, obligations propres aux modèles à usage général. Il **complète le RGPD sans le remplacer**.`),
      warn(`Ne pas apprendre le calendrier initial 2024-2027 comme définitif : la page officielle de la CNIL consultée au 2 décembre 2026 signale une modification du règlement en juillet 2026. Vérifier la version applicable pour toute échéance précise.`),
      tip(`Quel objectif public ? Quelles données et quelle base légale ? Quel niveau de risque ? Quelle qualité des résultats ? Qui contrôle et peut corriger ? Quelle information à l’usager ? Quel recours ? Quel fournisseur et quelles dépendances ?`, 'Grille d’analyse'),
      h('Testez-vous'),
      X.mcq('cn-q111', [], 'L’article 22 du RGPD vise :', ['Toute utilisation d’un algorithme', 'Les décisions exclusivement automatisées à effets juridiques ou significatifs', 'Le droit d’accès aux documents', 'La cybersécurité'], 1, 'Aide à la décision ≠ décision automatisée.'),
      X.tf('cn-tf11', [], 'Le règlement européen sur l’IA remplace le RGPD.', false, 'Il le complète.'),
      X.card('cn-c11', [], 'Transparence signifie-t-elle seulement publier du code ?', 'Non : il faut une information qui permette de comprendre le rôle du traitement et ses conséquences.'),
    ]),

    page('ch12', 'Fiche 12 — Utiliser l’IA pour réviser et répondre au partiel', 'lesson', 8, [
      p(`Méthode : donner le contexte et le niveau, fournir les documents du cours, définir le résultat attendu, demander un exercice puis une correction séparée ; vérifier les références et reformuler soi-même. Exemple : « À partir de ce cours, explique la minimisation avec un exemple communal, puis pose cinq questions sans afficher les réponses. »`),
      warn(`Une réponse plus longue n’est pas meilleure ; un assistant peut changer d’avis pour satisfaire l’utilisateur. Comparer l’argument et la source, pas le ton assuré. Pour un travail évalué, suivre les règles de l’établissement.`),
      ex(`Le numérique peut améliorer la disponibilité, la rapidité et la traçabilité des services publics ; l’échange de données autorisé évite des justificatifs répétés et libère du temps pour les situations complexes. Ces bénéfices supposent de revoir les procédures et d’évaluer le service effectivement rendu. Une dématérialisation exclusive peut exclure les personnes sans équipement, compétence ou accessibilité suffisante, et crée des risques de sécurité, de dépendance et de traitement disproportionné des données. L’amélioration exige des parcours compréhensibles, un accompagnement humain, des solutions accessibles, une protection des données dès la conception et un contrôle des résultats. Le nombre de téléservices ouverts ne suffit pas à mesurer la réussite.`, 'QRC corrigée — Le numérique améliore-t-il nécessairement le service public ?'),
      h('Rappel actif'),
      X.tf('cn-tf121', [], 'Une synchronisation remplace toute sauvegarde.', false, 'Elle peut reproduire une suppression.'),
      X.tf('cn-tf122', [], 'Open data signifie publier des noms.', false, 'Protection des données et secrets à examiner.'),
      X.tf('cn-tf123', [], 'Pseudonymisation égale anonymisation.', false, 'Réidentification encore possible.'),
      X.tf('cn-tf124', [], 'Une réponse d’IA accompagnée d’une référence est vérifiée.', false, 'Il faut ouvrir et contrôler la référence.'),
      X.card('cn-c12', [], 'Pourquoi ne pas apprendre seulement la formulation de l’IA ?', 'Tu dois pouvoir vérifier sa justesse et reconstruire l’idée avec tes propres mots.'),
    ]),

    page('lexique', 'Lexique et dernière révision', 'synthesis', 4, [
      p(`**À mémoriser** : cinq domaines du CRCN ; donnée personnelle ; finalité/minimisation ; responsable/sous-traitant ; CNIL/DINUM/ANSSI/CADA ; open data ; cloud et réversibilité ; illectronisme ; IA générative ; article 22 du RGPD ; transparence et supervision humaine.`),
      X.card('cn-l1', [], 'Interopérabilité', 'Capacité de systèmes à échanger et utiliser des informations de façon compatible.'),
      X.card('cn-l2', [], 'RSSI', 'Responsable de la sécurité des systèmes d’information.'),
      X.card('cn-l3', [], 'Supervision', 'Un contrôle humain réel, avec capacité de comprendre, vérifier et corriger.'),
      X.card('cn-l4', [], 'Hameçonnage', 'Tromperie imitant un interlocuteur pour obtenir une action ou un secret.'),
    ]),

    page('redaction', 'Entraînement : questions prioritaires', 'open', 10, [
      X.open('cn-r1', [], 'La dématérialisation améliore-t-elle nécessairement l’égalité d’accès au service public ?', { kind: 'question', minutes: 15 }),
      X.open('cn-r2', [], 'Quelle différence entre anonymisation et pseudonymisation ?', { kind: 'question', minutes: 10 }),
      X.open('cn-r3', [], 'Pourquoi la réversibilité est-elle importante dans le cloud ?', { kind: 'question', minutes: 10 }),
      X.open('cn-r4', [], 'Quel est le rôle respectif de la CNIL, de l’ANSSI, de la DINUM et de la CADA ?', { kind: 'question', minutes: 10 }),
      X.open('cn-r5', [], 'Quels risques l’IA fait-elle peser sur les droits des usagers ?', { kind: 'question', minutes: 15 }),
    ]),
  ],
});

export const pCn = withPageChapters(raw, { prep: 'Méthode et lexique', lexique: 'Méthode et lexique', redaction: 'Méthode et lexique' });

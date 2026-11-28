import { session, page, p, ul, def, info, tip, warn, exam, table, gpt, X } from '../helpers';

const TEXTE = `**Le télétravail dans les administrations : une révolution silencieuse ?**

Longtemps cantonné à quelques expérimentations, le télétravail s’est imposé dans les administrations à la faveur de la crise sanitaire. Ce basculement, d’abord subi, a révélé des gains que peu d’encadrants avaient anticipés : diminution des temps de trajet, meilleure concentration sur les tâches rédactionnelles, attractivité accrue auprès des jeunes diplômés.

Pour autant, il serait hâtif d’y voir une solution universelle. De nombreux métiers publics – accueil des usagers, entretien des espaces, soins – ne peuvent s’exercer à distance. Le risque est alors de creuser une fracture entre agents « télétravaillables » et agents de terrain, ces derniers pouvant percevoir le dispositif comme un privilège. Par ailleurs, l’éloignement fragilise les collectifs de travail : l’intégration des nouveaux arrivants et la transmission informelle des savoir-faire supposent une présence partagée.

Le véritable enjeu n’est donc pas de choisir entre présence et distance, mais de repenser l’organisation du travail : définir ce qui gagne à être fait ensemble, outiller les managers, garantir l’équité entre les métiers. Le télétravail n’est pas une fin en soi ; il est un révélateur des forces et des fragilités du management public.`;

export const s01JeuIae = session({
  id: 's01-jeu-iae',
  week: 1,
  day: 4,
  order: 2,
  subject: 'expression-francaise',
  track: 'iae-message',
  title: 'Score IAE Message — Compréhension et expression française',
  summary: 'Méthode de lecture active d’un texte argumentatif, accords du participe passé, homophones grammaticaux et connecteurs logiques.',
  durationMin: 30,
  notions: ['fr.comprehension', 'fr.accords', 'fr.homophones', 'fr.connecteurs', 'fr.vocabulaire'],
  exams: ['score-iae', 'tage-mage', 'inet', 'attache'],
  sources: [{ label: 'Site officiel du Score IAE-Message', url: 'https://www.iae-message.fr/', kind: 'officiel', verified: false }],
  pages: [
    page('intro', 'Ce que teste l’épreuve de français', 'intro', 2, [
      p(`D’après les sources de préparation consultées, le Score IAE Message comprend quatre épreuves en QCM, chacune notée sur 100 : culture générale, économique et managériale ; **compréhension et expression écrite en français** ; raisonnement logique et numérique ; anglais. L’épreuve de français mêle questions sur un texte et questions de langue (orthographe, grammaire, vocabulaire).`),
      exam(`Format, durée et barème à confirmer sur le site officiel du Score IAE-Message avant l’inscription.`),
      p(`Ces compétences servent aussi au TAGE MAGE (compréhension, expression) et à toutes les épreuves écrites des concours : une copie truffée de fautes perd immédiatement en crédibilité.`),
    ]),
    page('comprehension', 'Méthode : la lecture active d’un texte argumentatif', 'lesson', 7, [
      ul(
        '**Lire le titre et la première phrase de chaque paragraphe** : ils donnent souvent la structure.',
        '**Repérer les connecteurs** (pour autant, par ailleurs, donc) : ils signalent concession, ajout, conclusion.',
        '**Distinguer la thèse de l’auteur** des opinions qu’il rapporte ou réfute.',
        '**Revenir au texte** pour chaque question : la bonne réponse est justifiée par une phrase précise, pas par vos connaissances.',
      ),
      info(TEXTE, 'Texte à lire attentivement'),
      X.mcq('fr-c1', ['fr.comprehension'], `Quelle est la thèse principale de l’auteur ?`, ['Le télétravail doit être généralisé à tous les agents publics', 'Le télétravail est un privilège injuste qu’il faut supprimer', 'Le télétravail invite à repenser l’organisation du travail plutôt qu’à opposer présence et distance', 'La crise sanitaire a démontré l’inefficacité du travail à distance'], 2, `Le dernier paragraphe (« Le véritable enjeu n’est donc pas… ») formule la thèse, introduite par le connecteur conclusif « donc ».`),
      X.mcq('fr-c2', ['fr.comprehension'], `Le connecteur « Pour autant » (début du 2e paragraphe) introduit :`, ['Une conséquence', 'Une concession / une nuance', 'Un exemple', 'Une addition'], 1, `Après les gains, l’auteur nuance : « il serait hâtif d’y voir une solution universelle ».`),
      X.mcq('fr-c3', ['fr.comprehension'], `Selon le texte, quel risque le télétravail fait-il peser sur les collectifs de travail ?`, ['Une baisse des salaires', 'Des difficultés d’intégration des nouveaux et de transmission des savoir-faire', 'Une hausse de l’absentéisme', 'Une perte de compétences numériques'], 1, `« l’intégration des nouveaux arrivants et la transmission informelle des savoir-faire supposent une présence partagée ».`),
      X.tf('fr-c4', ['fr.comprehension', 'fr.vocabulaire'], `Dans le texte, « hâtif » signifie « fait trop vite, prématuré ».`, true, `« Il serait hâtif d’y voir… » : il serait prématuré de conclure.`),
    ]),
    page('accords', 'Leçon : l’accord du participe passé', 'lesson', 6, [
      table(['Cas', 'Règle', 'Exemple'], [
        ['Sans auxiliaire', 'Accord avec le nom, comme un adjectif', 'Les dossiers **reçus** hier'],
        ['Avec être', 'Accord avec le **sujet**', 'Les candidates sont **arrivées**'],
        ['Avec avoir', 'Accord avec le **COD s’il est placé avant** le verbe ; sinon, pas d’accord', 'J’ai **écrit** des notes / Les notes que j’ai **écrites**'],
        ['Pronominal (cas général)', 'Accord avec le COD placé avant (souvent le pronom réfléchi)', 'Elle s’est **blessée** / Elle s’est **lavé** les mains'],
        ['Pronominal sans COD', 'Pas d’accord si le pronom est complément indirect', 'Elles se sont **parlé** (parler **à** quelqu’un)'],
      ]),
      tip(`Avec *avoir*, posez la question « quoi ? » **après** le verbe : « j’ai écrit quoi ? des notes » → COD après → pas d’accord. Dans « les notes que j’ai écrites », le COD « que » (= les notes) est avant → accord.`),
      warn(`« Les efforts qu’il a **fallu** » : *falloir* est impersonnel, le participe reste invariable. « Les deux heures que j’ai **marché** » : complément de durée, pas un COD → invariable.`),
      X.mcq('fr-a1', ['fr.accords'], `Choisissez la phrase correcte :`, ['Les mesures que le conseil a adopté sont ambitieuses.', 'Les mesures que le conseil a adoptées sont ambitieuses.', 'Les mesures que le conseil a adoptés sont ambitieuses.', 'Les mesures que le conseil à adoptées sont ambitieuses.'], 1, `COD « que » (= les mesures, féminin pluriel) placé avant l’auxiliaire *avoir* → **adoptées**.`),
      X.mcq('fr-a2', ['fr.accords'], `« Elles se sont ___ des messages toute la soirée. »`, ['envoyées', 'envoyé', 'envoyés', 'envoyer'], 1, `Le COD « des messages » est placé après ; « se » est complément indirect (envoyer à) → **envoyé**.`, 3),
    ]),
    page('homophones', 'Homophones grammaticaux', 'definitions', 4, [
      table(['Homophones', 'Astuce de substitution'], [
        ['a / à', '« avait » possible → **a** (verbe avoir)'],
        ['ou / où', '« ou bien » possible → **ou** ; lieu ou temps → **où**'],
        ['ces / ses / c’est / s’est', '« ceux-ci » → ces ; « les siens » → ses ; « cela est » → c’est ; verbe pronominal → s’est'],
        ['quel(le) / qu’elle', '« qu’il » possible → **qu’elle**'],
        ['leur / leurs', 'Devant un verbe : **leur** invariable (= à eux) ; devant un nom pluriel : **leurs**'],
        ['quand / quant / qu’en', 'Temps → quand ; « quant à » → quant ; « que en » → qu’en'],
        ['-é / -er', 'Remplacer par « vendu » (→ -é) ou « vendre » (→ -er)'],
      ]),
      X.fill('fr-h1', ['fr.homophones'], `Le directeur [[a]] demandé [[à]] ses équipes [[où]] en était le projet ; [[quant]] aux élus, il [[leur]] a transmis [[leurs]] dossiers.`, `a (avait) ; à (préposition) ; où (lieu figuré) ; quant à ; leur (= à eux, devant un verbe) ; leurs (devant un nom pluriel).`, 'Complétez avec l’homophone correct'),
    ]),
    page('connecteurs', 'Connecteurs logiques et précision du vocabulaire', 'explanation', 4, [
      table(['Relation', 'Connecteurs'], [
        ['Addition', 'de plus, en outre, par ailleurs'],
        ['Opposition / concession', 'mais, cependant, toutefois, pour autant, néanmoins, en revanche, certes… mais'],
        ['Cause', 'car, en effet, puisque, dans la mesure où'],
        ['Conséquence', 'donc, ainsi, c’est pourquoi, par conséquent'],
        ['Illustration', 'par exemple, notamment, ainsi'],
      ]),
      def('Paronymes fréquents', `**Prolifique** (qui produit beaucoup) / **prolixe** (trop long, bavard) ; **éminent** (remarquable) / **imminent** (sur le point d’arriver) ; **conjecture** (hypothèse) / **conjoncture** (situation économique) ; **perpétrer** (commettre) / **perpétuer** (faire durer).`, 'fr.vocabulaire'),
      X.mcq('fr-v1', ['fr.vocabulaire'], `« La ___ économique s’est dégradée au troisième trimestre. »`, ['conjecture', 'conjoncture', 'jointure', 'conjonction'], 1, `La **conjoncture** désigne la situation économique du moment.`, 1),
    ]),
    page('entrainement', 'Entraînement', 'quiz', 4, [
      X.mcq('fr-e1', ['fr.connecteurs'], `« Le projet est coûteux ; ___, il répond à un besoin réel des habitants. »`, ['donc', 'en effet', 'néanmoins', 'par exemple'], 2, `Relation d’opposition / concession → **néanmoins**.`),
      X.mcq('fr-e2', ['fr.accords'], `« Les réunions se sont ___ dans une bonne ambiance. »`, ['déroulé', 'déroulés', 'déroulées', 'dérouler'], 2, `Verbe essentiellement pronominal → accord avec le sujet « les réunions » : **déroulées**.`),
      X.mcq('fr-e3', ['fr.homophones'], `« ___ projets ont été retenus ; ___ une bonne nouvelle. »`, ['Ses / s’est', 'Ces / c’est', 'Ces / s’est', 'Ses / ces'], 1, `« Ces projets-ci » → ces ; « cela est » → c’est.`, 1),
      X.mcq('fr-e4', ['fr.vocabulaire'], `Un discours « prolixe » est :`, ['très productif', 'trop long et diffus', 'précis et concis', 'enthousiaste'], 1, `Prolixe : qui s’exprime trop longuement. Ne pas confondre avec prolifique.`),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 3, [
      ul(
        'Compréhension : structure, connecteurs, thèse vs opinions rapportées, justification par le texte.',
        'Participe passé : être → sujet ; avoir → COD placé avant ; pronominaux : COD placé avant.',
        'Homophones : méthode de substitution (avait, ou bien, cela est, à eux…).',
        'Connecteurs et paronymes : précision du sens.',
      ),
      X.card('fr-fc1', ['fr.accords'], '« Les lettres que j’ai (écrire) » ?', 'écrites — COD « que » placé avant avoir.'),
      X.card('fr-fc2', ['fr.vocabulaire'], 'Conjecture ou conjoncture ?', 'Conjecture = hypothèse ; conjoncture = situation économique du moment.'),
      X.open('fr-open1', ['fr.comprehension'], `Résumez le texte sur le télétravail en 60 mots environ, sans reprendre ses phrases.`, {
        kind: 'question',
        modelAnswer: `Exemple : « Généralisé par la crise sanitaire, le travail à distance a apporté aux administrations des gains de temps, de concentration et d’attractivité. Il ne convient pourtant pas à tous les métiers, risque d’opposer agents de bureau et de terrain et affaiblit les collectifs. L’enjeu consiste donc à réorganiser le travail et à outiller les managers en garantissant l’équité. »`,
        minutes: 5,
      }),
      gpt(`« Donne-moi un texte argumentatif de 300 mots sur un sujet de société avec 6 questions de compréhension type Score IAE Message, puis 10 questions de langue (accords, homophones, vocabulaire). Ne donne les corrigés qu’après mes réponses. »`),
    ]),
  ],
});


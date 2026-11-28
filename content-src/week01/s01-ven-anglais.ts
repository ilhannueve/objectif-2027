import { session, page, p, ul, def, info, tip, warn, exam, table, gpt, X } from '../helpers';

const EMAIL = `**From:** Claire Morel, HR Department
**To:** All staff
**Subject:** New training programme

Dear colleagues,

I am pleased to announce that our organisation will launch a new training programme on project management next month. The programme consists of four half-day sessions, held on Tuesday mornings in Conference Room B. Participation is free of charge, but places are limited to 20 people per group.

Priority will be given to staff members who are currently managing a project or who will take on such responsibilities within the next six months. If you wish to register, please complete the online form by March 15. Applications received after this date will be placed on a waiting list.

For further information, please contact me directly at extension 4512.

Best regards,
Claire Morel`;

const NOTICE = `**NOTICE TO RESIDENTS — Road works on Victoria Avenue**

The city council wishes to inform residents that resurfacing works will take place on Victoria Avenue from Monday 6 to Friday 17. During this period, the avenue will be closed to traffic between 8 a.m. and 6 p.m. Access for emergency vehicles and local residents will be maintained at all times.

Bus line 12 will be diverted via Park Street, and two temporary stops will be installed. Residents who need assistance are invited to call the city helpline. We apologise for any inconvenience and thank you for your understanding.`;

export const s01VenAnglais = session({
  id: 's01-ven-anglais',
  week: 1,
  day: 5,
  order: 2,
  subject: 'anglais',
  track: 'toeic',
  title: 'Anglais — Compréhension écrite et exercices de type TOEIC',
  summary: 'La structure du TOEIC Listening & Reading et des stratégies pour les parties 5, 6 et 7, avec des documents professionnels authentiques par leur forme.',
  durationMin: 30,
  prerequisites: ['s01-mar-anglais'],
  notions: ['en.toeic-part5', 'en.toeic-part6', 'en.toeic-part7', 'en.vocab-pro', 'en.toeic-listening'],
  exams: ['toeic', 'score-iae'],
  sources: [{ label: 'ETS Global — TOEIC Listening and Reading', url: 'https://www.etsglobal.org/', kind: 'officiel', verified: false }],
  pages: [
    page('intro', 'Le TOEIC : un test de stratégie autant que de niveau', 'intro', 2, [
      p(`Le TOEIC Listening & Reading est très demandé pour les admissions en école de commerce, en master et par les employeurs. Il valorise la **compréhension rapide** de documents professionnels : e-mails, annonces, articles, formulaires. La gestion du temps est déterminante en partie Reading.`),
      exam(`Format de référence : 200 questions en 2 heures (100 Listening en 45 minutes environ, 100 Reading en 75 minutes), score de 10 à 990. Vérifiez sur le site d’ETS Global avant votre inscription.`),
    ]),
    page('structure', 'Leçon : la structure du test', 'lesson', 5, [
      table(['Section', 'Partie', 'Tâche'], [
        ['Listening', '1 — Photographs', 'Choisir la phrase qui décrit le mieux une photo'],
        ['Listening', '2 — Question-Response', 'Choisir la meilleure réponse à une question entendue'],
        ['Listening', '3 — Conversations', 'Répondre à des questions sur des dialogues'],
        ['Listening', '4 — Talks', 'Répondre à des questions sur des exposés, annonces'],
        ['Reading', '5 — Incomplete Sentences', 'Compléter une phrase (grammaire, vocabulaire)'],
        ['Reading', '6 — Text Completion', 'Compléter un texte (mots, phrases)'],
        ['Reading', '7 — Reading Comprehension', 'Questions sur un ou plusieurs documents'],
      ], 'Les 7 parties'),
      tip(`Gestion du temps conseillée en Reading : environ 10 minutes pour la partie 5, 8 minutes pour la partie 6, et le reste pour la partie 7, qui est la plus longue. Ne restez jamais bloqué sur une question : il n’y a pas de pénalité à répondre au hasard au TOEIC.`),
      def('Skimming / scanning', `**Skimming** : lecture rapide pour saisir l’idée générale. **Scanning** : recherche ciblée d’une information précise (date, nom, chiffre). En partie 7, lisez d’abord les questions, puis scannez le document.`, 'en.toeic-part7'),
    ]),
    page('part5', 'Stratégies pour la partie 5', 'explanation', 5, [
      ul(
        '**Regardez d’abord les choix** : s’ils sont de la même famille (*decide, decision, decisive, decisively*), c’est une question de **nature de mot** ; s’ils sont des temps différents, une question de **conjugaison** ; s’ils ont des sens différents, une question de **vocabulaire**.',
        'Nature de mot : un **nom** après un article ou un adjectif possessif ; un **adjectif** devant un nom ; un **adverbe** devant un verbe ou un adjectif.',
        'Prépositions fréquentes : *in charge of, responsible for, interested in, according to, due to, in addition to*.',
      ),
      X.mcq('en5-1', ['en.toeic-part5'], `"The new policy will be implemented ___ in all departments."`, ['gradual', 'gradually', 'graduality', 'graduate'], 1, `Un **adverbe** modifie le verbe « will be implemented » → gradually.`, 1),
      X.mcq('en5-2', ['en.toeic-part5'], `"Ms Garcia is responsible ___ the coordination of the regional programme."`, ['of', 'to', 'for', 'with'], 2, `Collocation : **responsible for**.`, 1),
      X.mcq('en5-3', ['en.toeic-part5'], `"Our ___ to the conference was approved by the director."`, ['attend', 'attendance', 'attendant', 'attended'], 1, `Après le possessif « Our », il faut un **nom** : attendance.`, 2),
    ]),
    page('part6', 'Partie 6 : texte à compléter', 'exercises', 6, [
      p(`En partie 6, lisez le texte en entier : la bonne réponse dépend souvent du **contexte** (temps des autres verbes, connecteur logique, cohérence de la phrase insérée).`),
      X.fill('en6-1', ['en.toeic-part6', 'en.vocab-pro'], `Dear Mr Patel, Thank you for your [[application]] for the position of financial assistant. We are pleased to [[invite]] you to an interview on Thursday at 10 a.m. Please bring a copy of your diploma [[and]] two references. If this time is not convenient, do not [[hesitate]] to contact us.`, `application (candidature) ; invite you to an interview ; and (addition) ; do not hesitate to contact us (formule figée).`, 'Complétez la lettre (un mot par trou)'),
      X.mcq('en6-2', ['en.toeic-part6'], `Quelle phrase complète le mieux la lettre après « If this time is not convenient, do not hesitate to contact us. » ?`, ['We look forward to meeting you.', 'We regret to inform you that the position has been filled.', 'Please send your application by Friday.', 'The interview took place last week.'], 0, `Formule de clôture cohérente avec une convocation : **We look forward to meeting you**. Les autres phrases contredisent le contexte.`),
    ]),
    page('part7', 'Partie 7 : compréhension de documents', 'exercises', 8, [
      info(EMAIL, 'Document 1 — E-mail'),
      X.mcq('en7-1', ['en.toeic-part7'], `What is the main purpose of the e-mail?`, ['To announce a new training programme', 'To recruit a project manager', 'To change the location of a meeting', 'To introduce a new HR director'], 0, `« I am pleased to announce that our organisation will launch a new training programme… »`, 1),
      X.mcq('en7-2', ['en.toeic-part7'], `Who will be given priority?`, ['New employees', 'Staff members managing or about to manage a project', 'Members of the HR department', 'The first 20 people who register'], 1, `« Priority will be given to staff members who are currently managing a project or who will take on such responsibilities… »`),
      X.mcq('en7-3', ['en.toeic-part7'], `What will happen to applications received after March 15?`, ['They will be rejected', 'They will be placed on a waiting list', 'They will be accepted for the next session', 'They will be sent back'], 1, `« Applications received after this date will be placed on a waiting list. » Attention au piège « rejected ».`),
      info(NOTICE, 'Document 2 — Avis'),
      X.mcq('en7-4', ['en.toeic-part7'], `According to the notice, what is true about the road works?`, ['The avenue will be closed day and night', 'Emergency vehicles will not be able to access the avenue', 'Bus line 12 will follow a different route', 'The works will last one week'], 2, `« Bus line 12 will be diverted via Park Street ». La fermeture est de 8 h à 18 h, l’accès des secours est maintenu, et les travaux durent deux semaines.`),
      X.mcq('en7-5', ['en.toeic-part7', 'en.vocab-pro'], `The word "diverted" in the notice is closest in meaning to:`, ['cancelled', 'redirected', 'delayed', 'entertained'], 1, `*To divert* a bus = le dévier, le **rediriger**. Piège : *to divert* peut aussi signifier « divertir », sens sans rapport ici.`, 2),
      warn(`En partie 7, la bonne réponse **reformule** le texte avec d’autres mots ; une option qui reprend mot pour mot un passage est souvent un piège.`),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 4, [
      ul(
        'TOEIC L&R : 200 questions, 2 h, 7 parties, score 10-990 ; pas de pénalité pour une mauvaise réponse.',
        'Partie 5 : identifier le type de question en regardant les choix (nature de mot, temps, vocabulaire).',
        'Partie 6 : lire tout le texte, contexte et cohérence.',
        'Partie 7 : lire les questions d’abord, scanner, se méfier des reprises mot à mot.',
      ),
      X.card('ent-fc1', ['en.toeic-part5'], 'Quel mot après un possessif (our, their…) ?', 'Un nom (ou un adjectif + nom).'),
      X.card('ent-fc2', ['en.toeic-part7'], 'Skimming vs scanning ?', 'Skimming : idée générale ; scanning : information précise.'),
      X.card('ent-fc3', ['en.toeic-listening'], 'Parties du Listening ?', '1 Photographs, 2 Question-Response, 3 Conversations, 4 Talks.'),
      gpt(`« Crée un mini-test TOEIC Reading : 10 questions de partie 5, un texte de partie 6 avec 4 trous et 2 documents de partie 7 avec 5 questions. Corrige ensuite en expliquant chaque piège. » Pour le Listening, demandez des scripts à lire à voix haute ou utilisez les ressources audio officielles d’ETS.`),
    ]),
  ],
});

import { session, page, p, ul, def, tip, warn, exam, pro, ex, table, gpt, X } from '../helpers';

export const s01MarAnglais = session({
  id: 's01-mar-anglais',
  week: 1,
  day: 2,
  order: 2,
  subject: 'anglais',
  track: 'toeic',
  title: 'Anglais — Grammaire fondamentale et vocabulaire professionnel',
  summary: 'Les temps du présent et du passé, les erreurs les plus pénalisantes au TOEIC et au Score IAE Message, et un premier lexique professionnel.',
  durationMin: 30,
  notions: ['en.present-tenses', 'en.past-tenses', 'en.vocab-pro', 'en.faux-amis', 'en.toeic-part5'],
  exams: ['toeic', 'score-iae', 'insp', 'ast'],
  sources: [{ label: 'ETS Global — présentation du TOEIC Listening and Reading', url: 'https://www.etsglobal.org/', kind: 'officiel', verified: false }],
  pages: [
    page('intro', 'Why grammar still matters', 'intro', 2, [
      p(`Au TOEIC, la **partie 5** (phrases incomplètes) teste surtout la grammaire et le vocabulaire ; au Score IAE Message, une grande partie de l’épreuve d’anglais porte sur la maîtrise écrite (grammaire, conjugaison, vocabulaire). Les erreurs de temps sont les plus fréquentes chez les francophones, parce que le français utilise le passé composé là où l’anglais distingue deux temps.`),
      exam(`TOEIC Listening & Reading : 200 questions en 2 heures, 7 parties, score de 10 à 990. Vérifiez les modalités sur le site d’ETS Global.`),
      pro(`En alternance comme en concours (épreuve de langue de l’INSP, entretiens d’écoles), savoir rédiger un e-mail professionnel correct est une compétence directement valorisée.`),
    ]),
    page('present', 'Leçon : présent simple ou présent continu ?', 'lesson', 6, [
      table(['Temps', 'Forme', 'Emplois', 'Marqueurs'], [
        ['Present simple', 'I work / she works / does he work?', 'Habitudes, vérités générales, horaires, états', 'usually, always, every day, often'],
        ['Present continuous', 'I am working / is she working?', 'Action en cours, situation temporaire, futur programmé', 'now, at the moment, currently, this week'],
      ]),
      def('Verbes d’état (stative verbs)', `Verbes qui expriment un état et non une action : *know, believe, understand, want, need, belong, own, seem*. Ils ne s’emploient normalement pas à la forme continue : **I know** the answer (et non *I am knowing*).`, 'en.present-tenses'),
      ex(`The finance department **closes** the accounts every quarter (habitude). This week, the team **is preparing** the budget (situation temporaire). Our director **is meeting** the mayor tomorrow (futur programmé).`),
      warn(`N’oubliez pas le **-s** de la 3e personne du singulier au présent simple : *The manager approves*, *the city council meets*. C’est la faute la plus sanctionnée dans les productions écrites.`),
      X.mcq('en-q1', ['en.present-tenses'], `Choose the correct option: "Ms Laurent ___ the training department at the moment, while the director is on leave."`, ['manages', 'is managing', 'manage', 'has manage'], 1, `Situation **temporaire** (« at the moment, while the director is on leave ») → present continuous.`),
    ]),
    page('passe', 'Leçon : prétérit ou present perfect ?', 'lesson', 7, [
      p(`Le français « j’ai travaillé » se traduit tantôt par *I worked* (prétérit), tantôt par *I have worked* (present perfect). Le critère est le **lien avec le présent**.`),
      table(['Temps', 'Forme', 'Emploi', 'Marqueurs'], [
        ['Simple past (prétérit)', 'I worked / I went / did you go?', 'Action terminée, située dans un passé **daté** et coupé du présent', 'yesterday, last year, in 2019, two weeks ago, when…'],
        ['Present perfect', 'I have worked / she has gone', 'Bilan présent d’une action passée ; action commencée dans le passé et qui dure', 'since, for, already, yet, ever, never, just, so far'],
      ]),
      ex(`We **launched** the project **in 2023** (date précise → prétérit). We **have launched** three projects **so far** (bilan → present perfect). She **has worked** here **since** 2021 / **for** five years (action qui dure jusqu’à maintenant).`),
      tip(`**Since** + point de départ (since January, since 2020) ; **for** + durée (for three months). Avec un marqueur daté (*yesterday, ago, last*), le present perfect est **toujours** fautif.`),
      def('Verbes irréguliers essentiels', `go – went – gone ; take – took – taken ; write – wrote – written ; meet – met – met ; send – sent – sent ; choose – chose – chosen ; lead – led – led ; rise – rose – risen.`, 'en.past-tenses'),
      X.mcq('en-q2', ['en.past-tenses'], `"The regional council ___ the new transport plan two weeks ago."`, ['has adopted', 'adopted', 'adopts', 'has been adopting'], 1, `« two weeks ago » situe l’action dans un passé daté → **prétérit** (adopted).`),
      X.mcq('en-q3', ['en.past-tenses'], `"Since the beginning of the year, the agency ___ more than 200 applications."`, ['received', 'receives', 'has received', 'was receiving'], 2, `« Since the beginning of the year » : période qui dure jusqu’à maintenant → **present perfect**.`),
    ]),
    page('vocabulaire', 'Vocabulaire professionnel et faux amis', 'definitions', 6, [
      table(['Anglais', 'Français', 'Exemple'], [
        ['budget / to budget for', 'budget / prévoir au budget', 'We need to budget for new equipment.'],
        ['revenue', 'recettes, chiffre d’affaires', 'Tax revenue increased last year.'],
        ['expenditure / spending', 'dépenses', 'Public expenditure on health'],
        ['deadline', 'date limite', 'The deadline for applications is Friday.'],
        ['to submit', 'soumettre, remettre', 'Please submit your report by noon.'],
        ['stakeholder', 'partie prenante', 'All stakeholders were consulted.'],
        ['local authority', 'collectivité territoriale', 'Local authorities manage schools in many countries.'],
        ['to implement', 'mettre en œuvre', 'to implement a policy'],
        ['shortlisted', 'présélectionné', 'You have been shortlisted for an interview.'],
        ['apprenticeship / work-study', 'alternance, apprentissage', 'a work-study master’s degree'],
      ], 'Lexique de base'),
      table(['Faux ami', 'Sens réel', 'Pour dire…'], [
        ['actually', 'en fait, réellement', '« actuellement » : currently'],
        ['eventually', 'finalement', '« éventuellement » : possibly'],
        ['to assist', 'aider', '« assister à » : to attend'],
        ['library', 'bibliothèque', '« librairie » : bookshop'],
        ['sensible', 'raisonnable', '« sensible » : sensitive'],
        ['to resume', 'reprendre', '« résumer » : to summarise'],
      ], 'Faux amis fréquents'),
      X.match('en-match1', ['en.faux-amis', 'en.vocab-pro'], [['currently', 'actuellement'], ['eventually', 'finalement'], ['to attend', 'assister à'], ['deadline', 'date limite'], ['stakeholder', 'partie prenante']], `Les faux amis *actually / eventually / assist* sont des classiques des tests.`),
    ]),
    page('entrainement', 'Entraînement type TOEIC partie 5', 'quiz', 5, [
      X.mcq('en-t1', ['en.toeic-part5', 'en.present-tenses'], `"The committee usually ___ on the first Monday of each month."`, ['meet', 'meets', 'is meeting', 'has met'], 1, `Habitude (« usually ») + 3e personne → **meets**.`, 1),
      X.mcq('en-t2', ['en.toeic-part5', 'en.past-tenses'], `"Mr Dubois ___ for the city of Toulouse for ten years before he joined the Region."`, ['has worked', 'works', 'had worked', 'is working'], 2, `Antériorité dans le passé (avant « he joined ») → **past perfect** : had worked. Un temps à approfondir avec votre professeur.`, 3),
      X.mcq('en-t3', ['en.toeic-part5', 'en.vocab-pro'], `"All candidates must ___ their applications before 5 p.m. on Friday."`, ['submit', 'resume', 'assist', 'attend'], 0, `**To submit an application** : déposer une candidature.`, 1),
      X.mcq('en-t4', ['en.toeic-part5'], `"The new software has been installed, but the staff ___ trained yet."`, ['didn’t', 'haven’t been', 'weren’t', 'aren’t'], 1, `« yet » appelle le present perfect ; voix passive : **haven’t been** trained.`, 2),
      X.fill('en-fill1', ['en.past-tenses'], `I [[have lived|’ve lived]] in Montpellier since 2022. Last summer I [[went]] (go) to London for an internship.`, `Since 2022 → present perfect ; last summer → prétérit irrégulier (go – went – gone).`, 'Conjuguez les verbes (live, go)'),
    ]),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 4, [
      ul(
        'Present simple : habitudes, vérités générales ; present continuous : action en cours, temporaire.',
        'Verbes d’état (know, want, need…) : pas de forme continue.',
        'Passé daté → prétérit ; bilan, since/for, yet/already → present perfect.',
        'Faux amis : actually (en fait), eventually (finalement), attend (assister à).',
      ),
      X.card('en-fc1', ['en.past-tenses'], 'since ou for : « … three years » ?', 'for three years (durée) ; since 2023 (point de départ).'),
      X.card('en-fc2', ['en.faux-amis'], 'Comment dit-on « actuellement » ?', 'currently / at present (et non actually).'),
      X.open('en-open1', ['en.vocab-pro', 'en.past-tenses'], `Write a short professional e-mail (80-100 words) to an HR manager to apply for a work-study position in a local authority. Use at least one present perfect and one simple past.`, {
        kind: 'question',
        guidance: `Structure : greeting (Dear Ms/Mr…), purpose, experience (present perfect + past), availability, closing (Kind regards).`,
        modelAnswer: `Exemple de structure : « Dear Ms Martin, I am writing to apply for the work-study position in your finance department. I have studied economics and management for three years, and last year I completed an internship in a town hall, where I helped prepare the budget. I would be available from September. Please find my CV attached. Kind regards, … » Faites corriger votre texte par ChatGPT.`,
        minutes: 6,
      }),
      gpt(`« Corrige mon e-mail en anglais : souligne chaque erreur, explique la règle en français, puis propose une version améliorée de niveau B2-C1. Ensuite donne-moi 10 phrases à trous de type TOEIC partie 5 sur les temps. »`),
    ]),
  ],
});


import { session, page, p, ul, tip, warn, info, table, dialogue, gpt, X } from '../helpers';

const SRC = [{ label: 'Transcriptions courantes du darija (variables selon les régions) — à confronter à des locuteurs natifs', kind: 'autre' as const, verified: false }];

export const darija1 = session({
  id: 'dar-01',
  week: 1,
  day: 6,
  order: 3,
  optional: true,
  subject: 'darija',
  goal: 'darija',
  title: 'Darija 1 — Saluer, se présenter, les mots de politesse',
  summary: 'Premiers échanges réels : salutations, « ça va ? », se présenter, remercier, prendre congé. Prononciation des lettres propres à l’arabe.',
  durationMin: 30,
  notions: ['dar.salutations', 'dar.presentations', 'dar.prononciation', 'dar.expressions'],
  sources: SRC,
  pages: [
    page('intro', 'Le darija, une langue de conversation', 'intro', 2, [
      p(`Le darija est l’arabe dialectal marocain, langue de la vie quotidienne. Il emprunte au berbère (amazigh), au français et à l’espagnol. Il s’écrit en caractères arabes ou, très souvent dans les messages, en lettres latines avec des chiffres pour certains sons.`),
      warn(`Les transcriptions varient selon les régions et les personnes : celles de ce cours sont des usages courants, pas une norme officielle. Privilégiez l’oral et faites-vous corriger par des locuteurs natifs.`),
    ]),
    page('prononciation', 'Prononciation : les sons à connaître', 'definitions', 5, [
      table(['Notation', 'Lettre', 'Son'], [
        ['3', 'ع', 'Son guttural du fond de la gorge (ʿayn), sans équivalent en français'],
        ['7', 'ح', '« h » soufflé et appuyé, fond de gorge'],
        ['9 ou q', 'ق', '« k » prononcé très en arrière'],
        ['kh', 'خ', 'comme la « jota » espagnole ou le « ch » allemand de « Bach »'],
        ['gh', 'غ', '« r » grasseyé, proche du r parisien'],
        ['ch', 'ش', 'comme « ch » dans « chat »'],
      ], 'Chiffres et lettres de l’écriture latine du darija'),
      tip(`Répétez chaque son à voix haute dix fois. Les voyelles sont souvent très brèves en darija : « mzyan » se prononce presque « mzyèn ».`),
    ]),
    page('dialogue1', 'Dialogue : la rencontre', 'lesson', 8, [
      dialogue([
        { speaker: 'Yassine', ar: 'السلام عليكم', latin: 'Salam alikoum', fr: 'Bonjour (que la paix soit sur vous)' },
        { speaker: 'Vous', ar: 'وعليكم السلام', latin: 'Wa alikoum salam', fr: 'Et sur vous la paix (réponse)' },
        { speaker: 'Yassine', ar: 'لاباس؟ كيداير؟', latin: 'Labas ? Kidayr ?', fr: 'Ça va ? Comment vas-tu ? (à un homme)' },
        { speaker: 'Vous', ar: 'لاباس، الحمد لله. ونتا؟', latin: 'Labas, lhamdoulah. W nta ?', fr: 'Ça va, Dieu merci. Et toi ?' },
        { speaker: 'Yassine', ar: 'بخير. شنو سميتك؟', latin: 'Bikhir. Chno smitek ?', fr: 'Bien. Comment tu t’appelles ?' },
        { speaker: 'Vous', ar: 'سميتي ...، أنا من فرنسا', latin: 'Smiti …, ana mn Fransa', fr: 'Je m’appelle …, je suis de France' },
        { speaker: 'Yassine', ar: 'مرحبا بيك! متشرفين', latin: 'Merhba bik ! Mtcharfin', fr: 'Bienvenue ! Enchanté' },
      ], 'Première rencontre'),
      info(`À une femme : **kidayra ?** (comment vas-tu ?) et **nti** (toi). À un homme : **kidayr ?** et **nta**. Le masculin et le féminin changent souvent la fin des mots.`),
    ]),
    page('politesse', 'Les mots de tous les jours', 'examples', 6, [
      table(['Darija', 'Arabe', 'Français'], [
        ['Choukran (bezzaf)', 'شكرا (بزاف)', 'Merci (beaucoup)'],
        ['Bla jmil / l3afw', 'بلا جميل / العفو', 'De rien'],
        ['3afak', 'عافاك', 'S’il te plaît'],
        ['Smeh liya', 'سمح ليا', 'Pardon, excuse-moi'],
        ['Iyeh / La', 'إيه / لا', 'Oui / Non'],
        ['Wakha', 'واخا', 'D’accord'],
        ['Mzyan', 'مزيان', 'Bien, bon'],
        ['Ma fhemtch', 'ما فهمتش', 'Je n’ai pas compris'],
        ['3awd 3afak', 'عاود عافاك', 'Répète, s’il te plaît'],
        ['Bslama', 'بسلامة', 'Au revoir'],
      ]),
      dialogue([
        { speaker: 'Vous', ar: 'سمح ليا، ما فهمتش. عاود عافاك', latin: 'Smeh liya, ma fhemtch. 3awd 3afak', fr: 'Pardon, je n’ai pas compris. Répète, s’il te plaît' },
        { speaker: 'Amina', ar: 'واخا، شوية بشوية', latin: 'Wakha, chwiya b chwiya', fr: 'D’accord, doucement (petit à petit)' },
        { speaker: 'Vous', ar: 'شكرا بزاف! بسلامة', latin: 'Choukran bezzaf ! Bslama', fr: 'Merci beaucoup ! Au revoir' },
      ], 'Survivre dans une conversation'),
    ]),
    page('exercices', 'Exercices', 'exercises', 6, [
      X.match('dar1-m1', ['dar.salutations', 'dar.expressions'], [['Salam alikoum', 'Bonjour'], ['Choukran', 'Merci'], ['Bslama', 'Au revoir'], ['3afak', 'S’il te plaît'], ['Wakha', 'D’accord']], `Les cinq mots les plus utiles pour commencer.`),
      X.mcq('dar1-q1', ['dar.salutations'], `On vous dit « Salam alikoum ». Vous répondez :`, ['Bslama', 'Wa alikoum salam', 'Choukran', 'Labas'], 1, `La réponse consacrée est « Wa alikoum salam ».`, 1),
      X.mcq('dar1-q2', ['dar.presentations'], `Comment dire « Je m’appelle Karim » ?`, ['Chno smitek Karim', 'Smiti Karim', 'Ana mn Karim', 'Karim labas'], 1, `« Smiti » = mon nom ; « chno smitek ? » = comment tu t’appelles ?`, 1),
      X.mcq('dar1-q3', ['dar.prononciation'], `Dans l’écriture latine du darija, le chiffre « 3 » note :`, ['le son ع (ʿayn)', 'le chiffre trois', 'le son « ch »', 'une voyelle longue'], 0, `3 = ع, 7 = ح, 9 = ق.`),
      X.order('dar1-o1', ['dar.salutations'], `Remettez le dialogue dans l’ordre.`, ['Salam alikoum', 'Wa alikoum salam', 'Labas ?', 'Labas, lhamdoulah', 'Bslama'], `Salutation, réponse, prise de nouvelles, réponse, au revoir.`),
    ]),
    page('synthese', 'Mémoriser et pratiquer', 'synthesis', 3, [
      X.card('dar1-c1', ['dar.salutations'], 'Comment demander « ça va ? » ?', 'Labas ? (لاباس؟) — réponse : Labas, lhamdoulah.'),
      X.card('dar1-c2', ['dar.presentations'], '« D’où viens-tu ? » (à un homme)', 'Mnin nta ? (منين نتا؟) — à une femme : Mnin nti ?'),
      X.card('dar1-c3', ['dar.expressions'], '« Je n’ai pas compris »', 'Ma fhemtch (ما فهمتش)'),
      ul('Dites chaque phrase du dialogue à voix haute, en jouant les deux rôles.', 'Enregistrez-vous avec le dictaphone de l’iPad et comparez avec un locuteur natif.'),
      gpt(`« Joue le rôle d’un commerçant marocain qui parle darija (en écriture latine avec chiffres, et en arabe). Fais une conversation de salutation très simple avec moi, corrige mes erreurs avec bienveillance et donne la traduction en français. »`),
    ]),
  ],
});

export const darija2 = session({
  id: 'dar-02',
  week: 1,
  day: 7,
  order: 1,
  optional: true,
  subject: 'darija',
  goal: 'darija',
  prerequisites: ['dar-01'],
  title: 'Darija 2 — Au café, au marché : commander et payer',
  summary: 'Commander à boire et à manger, demander un prix, négocier, compter jusqu’à dix, demander l’addition.',
  durationMin: 30,
  notions: ['dar.nourriture', 'dar.achats', 'dar.expressions'],
  sources: SRC,
  pages: [
    page('intro', 'Objectif : se débrouiller seul', 'intro', 2, [
      p(`Au café, au restaurant ou au marché, quelques structures suffisent : **bghit** (je veux), **kayn ?** (il y a ?), **bchhal ?** (combien ?). On les combine avec le vocabulaire de la nourriture.`),
    ]),
    page('vocabulaire', 'Vocabulaire : manger et boire', 'definitions', 6, [
      table(['Darija', 'Arabe', 'Français'], [
        ['atay', 'أتاي', 'thé (à la menthe)'],
        ['qahwa', 'قهوة', 'café'],
        ['lma', 'الما', 'eau'],
        ['lhlib', 'الحليب', 'lait'],
        ['lkhobz', 'الخبز', 'pain'],
        ['ttajin', 'الطاجين', 'tajine'],
        ['seksou', 'كسكسو', 'couscous'],
        ['djaj', 'دجاج', 'poulet'],
        ['lhout', 'الحوت', 'poisson'],
        ['lkhodra', 'الخضرة', 'légumes'],
        ['bnin', 'بنين', 'délicieux'],
      ]),
      table(['Chiffre', 'Darija', 'Arabe'], [['1', 'wahed', 'واحد'], ['2', 'jouj', 'جوج'], ['3', 'tlata', 'تلاتة'], ['4', 'rb3a', 'ربعة'], ['5', 'khamsa', 'خمسة'], ['6', 'stta', 'ستة'], ['7', 'sb3a', 'سبعة'], ['8', 'tmnya', 'تمنية'], ['9', 'ts3oud', 'تسعود'], ['10', '3achra', 'عشرة']], 'Compter de 1 à 10'),
      info(`« Jouj » (deux) est propre au darija ; l’arabe standard dit « ithnan ». Les prix se disent en dirhams : « 3achra drahm » (dix dirhams).`),
    ]),
    page('cafe', 'Dialogue : au café', 'lesson', 6, [
      dialogue([
        { speaker: 'Serveur', ar: 'مرحبا! شنو بغيتي؟', latin: 'Merhba ! Chno bghiti ?', fr: 'Bienvenue ! Qu’est-ce que tu veux ?' },
        { speaker: 'Vous', ar: 'بغيت أتاي عافاك', latin: 'Bghit atay 3afak', fr: 'Je voudrais un thé, s’il te plaît' },
        { speaker: 'Serveur', ar: 'واخا. شي حاجة أخرى؟', latin: 'Wakha. Chi haja khra ?', fr: 'D’accord. Autre chose ?' },
        { speaker: 'Vous', ar: 'كاين الخبز؟', latin: 'Kayn lkhobz ?', fr: 'Il y a du pain ?' },
        { speaker: 'Serveur', ar: 'إيه، كاين', latin: 'Iyeh, kayn', fr: 'Oui, il y en a' },
        { speaker: 'Vous', ar: 'الحساب عافاك', latin: 'Lhsab 3afak', fr: 'L’addition, s’il te plaît' },
      ], 'Commander'),
    ]),
    page('marche', 'Dialogue : au marché', 'examples', 7, [
      dialogue([
        { speaker: 'Vous', ar: 'بشحال هادي؟', latin: 'Bchhal hadi ?', fr: 'Combien coûte celle-ci ?' },
        { speaker: 'Vendeur', ar: 'عشرين درهم', latin: '3achrin drahm', fr: 'Vingt dirhams' },
        { speaker: 'Vous', ar: 'غالي بزاف! نقص شوية', latin: 'Ghali bezzaf ! Nqes chwiya', fr: 'C’est trop cher ! Baisse un peu' },
        { speaker: 'Vendeur', ar: 'خمستاش درهم، آخر ثمن', latin: 'Khmstach drahm, akhir taman', fr: 'Quinze dirhams, dernier prix' },
        { speaker: 'Vous', ar: 'واخا، مزيان. شكرا', latin: 'Wakha, mzyan. Choukran', fr: 'D’accord, c’est bon. Merci' },
      ], 'Négocier'),
      tip(`La négociation est courante au souk, beaucoup moins dans les magasins à prix affichés. Restez souriant : c’est un échange social autant que commercial.`),
    ]),
    page('exercices', 'Exercices', 'exercises', 6, [
      X.match('dar2-m1', ['dar.nourriture'], [['atay', 'thé'], ['lkhobz', 'pain'], ['lma', 'eau'], ['djaj', 'poulet'], ['qahwa', 'café']], `Vocabulaire de base du café et du repas.`, undefined, 1),
      X.mcq('dar2-q1', ['dar.achats'], `Comment demander un prix ?`, ['Fin ?', 'Bchhal ?', 'Chno smitek ?', 'Kidayr ?'], 1, `« Bchhal ? » = combien ?`, 1),
      X.mcq('dar2-q2', ['dar.achats'], `« Ghali bezzaf » signifie :`, ['Très bon', 'Trop cher', 'Beaucoup de pain', 'Merci beaucoup'], 1, `Ghali = cher ; bezzaf = beaucoup, trop.`),
      X.mcq('dar2-q3', ['dar.achats'], `Quel mot signifie « deux » en darija ?`, ['Tlata', 'Jouj', 'Wahed', 'Khamsa'], 1, `Wahed (1), jouj (2), tlata (3), khamsa (5).`, 1),
      X.fill('dar2-f1', ['dar.nourriture', 'dar.expressions'], `[[Bghit]] atay 3afak. — Je voudrais un thé, s’il te plaît. / [[Kayn]] lkhobz ? — Il y a du pain ? / [[Lhsab]] 3afak. — L’addition, s’il te plaît.`, `Bghit (je veux), kayn (il y a), lhsab (l’addition).`, 'Complétez en darija (écriture latine)'),
    ]),
    page('synthese', 'Mémoriser et pratiquer', 'synthesis', 3, [
      X.card('dar2-c1', ['dar.achats'], '« Combien ? » / « Trop cher ! »', 'Bchhal ? (بشحال؟) / Ghali bezzaf ! (غالي بزاف)'),
      X.card('dar2-c2', ['dar.nourriture'], '« Je voudrais de l’eau, s’il te plaît »', 'Bghit lma 3afak (بغيت الما عافاك)'),
      X.card('dar2-c3', ['dar.achats'], 'Compter de 1 à 5', 'wahed, jouj, tlata, rb3a, khamsa'),
      gpt(`« Simule un dialogue au marché de Marrakech en darija (arabe + transcription latine + français). Je joue le client : fais-moi négocier le prix d’un tajine et corrige mes phrases. »`),
    ]),
  ],
});

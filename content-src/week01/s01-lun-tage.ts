import { session, page, h, p, ul, def, info, tip, warn, exam, ex, formula, table, gpt, X } from '../helpers';

export const s01LunTage = session({
  id: 's01-lun-tage',
  week: 1,
  day: 1,
  order: 2,
  subject: 'mathematiques',
  track: 'tage-mage',
  title: 'TAGE MAGE — Fractions, pourcentages et proportions',
  summary: 'Les automatismes de calcul indispensables au sous-test Calcul : fractions, coefficients multiplicateurs, évolutions successives, règle de trois.',
  durationMin: 30,
  notions: ['maths.fractions', 'maths.pourcentages', 'maths.proportions', 'cm.automatismes'],
  exams: ['tage-mage', 'score-iae', 'ast'],
  sources: [
    { label: 'Site officiel du TAGE MAGE (format et inscriptions)', url: 'https://www.tagemage.fr/', kind: 'officiel', verified: false },
  ],
  pages: [
    page('intro', 'Pourquoi ces automatismes sont décisifs', 'intro', 2, [
      p(`Au TAGE MAGE, chaque sous-test compte **15 questions en 20 minutes** : environ 80 secondes par question. Il est impossible de poser de longs calculs. La réussite repose sur des **automatismes** : reconnaître une fraction usuelle, traduire « +25 % » en « × 1,25 », raisonner par proportionnalité.`),
      exam(`Le format décrit ici (6 sous-tests : calcul, conditions minimales, compréhension, expression, raisonnement et argumentation, logique ; score sur 600) provient de sources de préparation consultées en novembre 2026. Le barème des réponses fausses a évolué selon les sources : vérifiez les règles en vigueur sur tagemage.fr avant le test.`, 'Format à vérifier'),
      p(`Ces mêmes compétences servent au Score IAE Message (raisonnement numérique), aux épreuves de finances publiques (taux d’évolution, parts du PIB) et à la vie professionnelle (budget, tableaux de bord).`),
    ]),
    page('fractions', 'Leçon : maîtriser les fractions', 'lesson', 6, [
      def('Fraction', `Quotient a/b de deux entiers (b ≠ 0). Une fraction est **irréductible** lorsque a et b n’ont aucun diviseur commun autre que 1.`, 'maths.fractions'),
      ul(
        '**Additionner** : mettre au même dénominateur. 1/4 + 1/6 = 3/12 + 2/12 = 5/12.',
        '**Multiplier** : numérateurs entre eux, dénominateurs entre eux. 2/3 × 9/4 = 18/12 = 3/2. Simplifiez avant de multiplier : 2/3 × 9/4 = (2 × 9)/(3 × 4) → on simplifie 9 et 3, 2 et 4 → 3/2.',
        '**Diviser** : multiplier par l’inverse. (3/5) ÷ (9/10) = 3/5 × 10/9 = 30/45 = 2/3.',
        '**Comparer** : produits en croix. 5/7 et 7/10 : 5 × 10 = 50 > 7 × 7 = 49, donc 5/7 > 7/10.',
      ),
      table(['Fraction', 'Décimal', 'Pourcentage'], [
        ['1/2', '0,5', '50 %'], ['1/3', '0,333…', '33,3 %'], ['1/4', '0,25', '25 %'], ['1/5', '0,2', '20 %'], ['1/6', '0,1666…', '16,7 %'], ['1/8', '0,125', '12,5 %'], ['3/8', '0,375', '37,5 %'], ['1/9', '0,111…', '11,1 %'], ['1/12', '0,0833…', '8,3 %'],
      ], 'Équivalences à connaître par cœur'),
      tip(`Calculer 37,5 % de 64 ? 37,5 % = 3/8, donc 64 × 3/8 = 8 × 3 = **24**. Beaucoup plus rapide que 64 × 0,375.`),
      X.num('tm-num1', ['maths.fractions'], `Calculez 3/4 − 2/3 + 1/6, sous forme décimale arrondie au centième (ou en fraction).`, 0.25, `3/4 − 2/3 + 1/6 = 9/12 − 8/12 + 2/12 = 3/12 = **1/4 = 0,25**.`, { tolerance: 0.005 }),
    ]),
    page('pourcentages', 'Leçon : pourcentages et coefficients multiplicateurs', 'lesson', 6, [
      def('Coefficient multiplicateur (CM)', `Nombre par lequel on multiplie une valeur pour obtenir sa valeur après évolution. Une hausse de t % correspond à **CM = 1 + t/100** ; une baisse de t % à **CM = 1 − t/100**.`, 'maths.pourcentages'),
      formula('Taux d’évolution = (valeur finale − valeur initiale) / valeur initiale', `Exemple : de 80 à 100, le taux est (100 − 80)/80 = 25 %. Mais de 100 à 80, il est de −20 % : le taux dépend de la **base**.`),
      table(['Évolution', 'Coefficient'], [['+10 %', '× 1,10'], ['+25 %', '× 1,25 (= 5/4)'], ['−20 %', '× 0,80 (= 4/5)'], ['+50 %', '× 1,5'], ['−25 %', '× 0,75'], ['× 2', '+100 %']]),
      warn(`Une hausse de 25 % est « annulée » par une baisse de 20 % (1,25 × 0,8 = 1), et non par une baisse de 25 %. Les pourcentages ne s’additionnent pas et ne se compensent pas symétriquement.`),
      h('Retrouver une valeur initiale'),
      p(`Un prix TTC de 120 € inclut une TVA de 20 %. Le prix HT n’est pas 120 − 20 % × 120 = 96 € ! Il faut **diviser** par le coefficient : 120 / 1,2 = **100 €**.`),
      X.num('tm-num2', ['maths.pourcentages'], `Après une baisse de 15 %, un article coûte 68 €. Quel était son prix initial (en €) ?`, 80, `68 / 0,85 = **80 €**. Vérification : 80 × 0,85 = 68.`, { unit: '€' }),
    ]),
    page('evolutions', 'Explications : évolutions successives et parts', 'explanation', 4, [
      p(`Des évolutions successives se **multiplient** : une hausse de 10 % suivie d’une hausse de 20 % donne 1,1 × 1,2 = 1,32, soit **+32 %** (et non +30 %).`),
      ex(`Un budget augmente de 20 % puis baisse de 20 %. Coefficient global : 1,2 × 0,8 = 0,96, soit une **baisse de 4 %**.`, 'Piège classique'),
      def('Point de pourcentage', `Unité de mesure d’un écart entre deux pourcentages. Si le taux de chômage passe de 7 % à 8 %, il augmente d’**1 point** de pourcentage, mais de **14,3 %** en valeur relative (1/7).`, 'maths.pourcentages'),
      info(`En finances publiques, on dit qu’un déficit passe de 5 % à 4 % du PIB : il baisse d’un point de PIB. Confondre « points » et « pour cent » est une erreur fréquente dans les copies et dans la presse.`),
      X.num('tm-num3', ['maths.pourcentages'], `Une population augmente de 10 % la première année puis de 10 % la deuxième. Quelle est l’augmentation globale, en % ?`, 21, `1,1 × 1,1 = 1,21, soit **+21 %**.`, { unit: '%', tolerance: 0.01, difficulty: 1 }),
    ]),
    page('proportions', 'Proportionnalité et règle de trois', 'mechanisms', 4, [
      def('Grandeurs proportionnelles', `Deux grandeurs sont proportionnelles si l’on passe de l’une à l’autre en multipliant toujours par le même nombre (coefficient de proportionnalité). Les grandeurs **inversement proportionnelles** ont un produit constant (vitesse × temps = distance fixe).`, 'maths.proportions'),
      ex(`5 kg de pommes coûtent 12 €. Combien coûtent 8 kg ? Prix d’1 kg = 12/5 = 2,4 € ; 8 kg = 19,2 €. Ou directement : 12 × 8/5 = **19,2 €**.`, 'Règle de trois directe'),
      ex(`6 agents traitent un stock de dossiers en 10 jours. En combien de jours 4 agents le traitent-ils, au même rythme ? Travail total = 6 × 10 = 60 jours-agent → 60/4 = **15 jours**.`, 'Proportionnalité inverse'),
      tip(`Avant de calculer, demandez-vous : « si l’une augmente, l’autre augmente-t-elle ou diminue-t-elle ? » Cela évite les erreurs de sens.`),
    ]),
    page('entrainement', 'Entraînement chronométré type TAGE MAGE', 'exam', 5, [
      p(`6 questions en 5 minutes. Sans calculatrice, comme le jour du test. Les corrections s’affichent quand vous remettez votre copie.`),
      X.mcq('tm-e1', ['maths.fractions', 'cm.automatismes'], `Combien vaut 12,5 % de 72 ?`, ['7,2', '8', '9', '12'], 2, `12,5 % = 1/8 ; 72/8 = **9**.`, 1),
      X.mcq('tm-e2', ['maths.pourcentages'], `Un prix augmente de 30 % puis baisse de 30 %. Globalement, il :`, ['ne change pas', 'baisse de 9 %', 'augmente de 9 %', 'baisse de 3 %'], 1, `1,3 × 0,7 = 0,91 : **baisse de 9 %**.`),
      X.mcq('tm-e3', ['maths.proportions'], `Un véhicule parcourt 150 km en 1 h 30. À la même vitesse, combien parcourt-il en 2 h 20 ?`, ['210 km', '225 km', '233,3 km', '240 km'], 2, `Vitesse = 100 km/h. 2 h 20 = 7/3 h → 100 × 7/3 ≈ **233,3 km**.`),
      X.mcq('tm-e4', ['maths.fractions'], `Quelle est la plus grande fraction ?`, ['4/7', '5/9', '7/12', '3/5'], 3, `En décimal : 0,571 ; 0,556 ; 0,583 ; **0,6**. 3/5 est la plus grande.`),
      X.mcq('tm-e5', ['maths.pourcentages'], `Les effectifs d’un service passent de 40 à 50 agents. Le taux d’évolution est de :`, ['+10 %', '+20 %', '+25 %', '+80 %'], 2, `(50 − 40)/40 = 10/40 = **25 %**. Attention : la base est la valeur de départ (40).`, 1),
      X.mcq('tm-e6', ['maths.pourcentages'], `Le taux de réussite passe de 60 % à 66 %. Il a augmenté de :`, ['6 %', '6 points et 10 %', '10 points', '6 points et 6 %'], 1, `Écart absolu : **6 points** ; écart relatif : 6/60 = **10 %**.`, 3),
    ], true),
    page('synthese', 'Synthèse et échange avec ChatGPT', 'synthesis', 3, [
      ul(
        'Fractions usuelles ⇄ pourcentages : 1/8 = 12,5 %, 3/8 = 37,5 %, 1/6 ≈ 16,7 %.',
        'Évolution de t % → coefficient 1 ± t/100 ; on **multiplie** les coefficients successifs.',
        'Retrouver une valeur initiale : **diviser** par le coefficient.',
        'Points de pourcentage ≠ pourcentage d’évolution.',
        'Règle de trois : vérifier d’abord le sens (proportionnalité directe ou inverse).',
      ),
      X.card('tm-fc1', ['maths.pourcentages'], 'Quelle baisse annule une hausse de 25 % ?', 'Une baisse de 20 % (1,25 × 0,8 = 1).'),
      X.card('tm-fc2', ['maths.fractions'], '3/8 en pourcentage ?', '37,5 %'),
      X.card('tm-fc3', ['maths.pourcentages'], 'Prix TTC 240 € avec TVA 20 % : prix HT ?', '240 / 1,2 = 200 €'),
      gpt(`« Génère 15 questions de calcul type TAGE MAGE (fractions, pourcentages, proportions), 5 réponses possibles chacune, sans me donner les corrigés. Je te répondrai en 20 minutes et tu corrigeras en expliquant la méthode la plus rapide. »`),
    ]),
  ],
});

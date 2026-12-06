import { session, page, h, p, ul, def, tip, warn, method, ex, table, formula, X, withPageChapters } from '../helpers';

/**
 * Économie politique — programme communiqué et annale 2025-2026
 * (Master de préparation aux partiels IPAG L3, version du 6 décembre 2026).
 */
const raw = session({
  id: 'p-eco-annale',
  week: 2,
  day: 1,
  order: 2,
  optional: true,
  subject: 'economie-politique',
  goal: 'partiel-eco',
  title: 'Partiel Économie — programme communiqué et annale (Triffin, monnaie-confiance, cryptoactifs…)',
  summary: 'Les notions que l’annale 2025-2026 demande en dix lignes, le paradoxe de Triffin, « monnaie et confiance » et l’analyse de dossier sur les crypto-monnaies.',
  durationMin: 71,
  status: 'verifie',
  exams: ['partiels'],
  sources: [
    { label: 'Master de préparation aux partiels IPAG L3 SEM (6 décembre 2026), partie V — document fourni', kind: 'manuel', verified: true },
    { label: 'Annale IPAG MAP Économie politique 2025-2026 (citée par le master)', kind: 'manuel', verified: true },
  ],
  pages: [
    page('intro', 'Ce que l’épreuve demande (lundi 14 décembre, 9 h–12 h)', 'intro', 4, [
      p(`**Programme communiqué** : rappel introductif ; monnaie – système monétaire international ; inégalités ; environnement. **Format connu** : notions courtes, réflexion, analyse de dossier.`),
      table(['L’annale demande en dix lignes'], [
        ['Externalité et coût social'], ['Développement durable'], ['Les fonctions de la monnaie'], ['Système monétaire international'], ['Pauvreté'], ['La malédiction des richesses'], ['Institutions'], ['Paradoxe de Triffin'], ['Monnaie et confiance'], ['Analyse de dossier : les crypto-monnaies, quels enjeux ?'],
      ], 'Annale 2025-2026'),
      method(`Pour une notion en dix lignes : **définition précise → mécanisme → exemple → limite**. Pour l’analyse de dossier : distinguer les notions, organiser en deux parties, conclure en nuançant.`, 'Méthode'),
      warn(`Révise ces notions **en plus** des 14 fiches : elles correspondent au programme communiqué et à l’annale.`),
    ]),

    page('ch-a1', 'Annale — Rareté, institutions et PIB', 'lesson', 6, [
      p(`L’économie étudie les choix des agents face à des ressources limitées ; le **coût d’opportunité** est la meilleure possibilité à laquelle on renonce. Microéconomie : comportements et marchés ; macroéconomie : production, inflation, chômage, croissance.`),
      ul(
        'Agents : ménages, entreprises, administrations publiques, institutions financières, reste du monde.',
        'Production : travail, capital, ressources naturelles et technologie.',
        'PIB : production réalisée sur un territoire pendant une période ; il ne mesure pas à lui seul le bien-être.',
      ),
      def('Institutions', `Règles formelles et informelles qui structurent les comportements et réduisent l’incertitude.`),
      h('Testez-vous'),
      X.mcq('ecoa-q1', [], 'Les institutions, au sens économique, sont :', ['Uniquement les administrations publiques', 'Des règles formelles et informelles qui structurent les comportements et réduisent l’incertitude', 'Les banques centrales', 'Les entreprises publiques'], 1, 'Notion de l’annale.', 1),
      X.card('ecoa-c1', [], 'Le PIB mesure-t-il le bien-être ?', 'Non : il mesure la production sur un territoire pendant une période, pas à lui seul le bien-être.'),
    ]),

    page('ch-a2', 'Annale — Monnaie : fonctions et création', 'lesson', 7, [
      p(`La monnaie est un actif généralement accepté pour régler les échanges. **Trois fonctions** : intermédiaire des échanges (évite le troc), unité de compte (prix dans une unité commune), réserve de valeur (si sa valeur est suffisamment stable). Formes : fiduciaire, scripturale ; un moyen de paiement n’est pas nécessairement une monnaie distincte.`),
      p(`Les **banques commerciales** créent la monnaie scripturale en accordant des crédits (dépôt au compte, créance à l’actif) ; le remboursement du principal la détruit. Limites : demande de crédit, solvabilité, exigences prudentielles, liquidité, coût de refinancement, politique monétaire. La **banque centrale** émet la monnaie centrale (billets et réserves des banques) et pilote les conditions monétaires (taux directeurs, refinancement, achats d’actifs selon les périodes).`),
      ex(`La monnaie remplit trois fonctions : intermédiaire des échanges, unité de compte et réserve de valeur. Elle réduit les coûts du troc, permet de comparer les prix et de transférer du pouvoir d’achat dans le temps. Sa stabilité dépend de la confiance dans l’émetteur, les institutions monétaires et le système financier.`, 'Corrigé en dix lignes — Les fonctions de la monnaie'),
      h('Testez-vous'),
      X.fill('ecoa-f2', [], `Les banques créent de la monnaie scripturale en accordant des [[crédits|credits]] ; le remboursement du [[principal]] la détruit. La banque centrale émet la monnaie [[centrale]].`, 'Partie V.2.', 'Complétez'),
      X.tf('ecoa-tf2', [], 'Le remboursement d’un crédit détruit de la monnaie scripturale.', true, 'Le remboursement du principal détruit la monnaie créée.'),
    ]),

    page('ch-a3', 'Annale — Système monétaire international et paradoxe de Triffin', 'lesson', 9, [
      def('Système monétaire international (SMI)', `Règles, institutions et pratiques qui organisent paiements internationaux, taux de change, réserves et mouvements de capitaux.`),
      table(['Repère', 'Contenu'], [
        ['Bretton Woods (1944)', 'Changes fixes mais ajustables ; dollar convertible en or pour les autorités monétaires étrangères ; création du FMI et de la Banque mondiale'],
        ['Rupture 1971–1973', 'Fin de la convertibilité du dollar en or, puis changes flottants pour les grandes monnaies'],
        ['FMI', 'Surveillance, assistance financière, soutien aux États en difficulté de balance des paiements'],
        ['Réserves de change', 'Actifs des banques centrales pour intervenir sur le marché des changes et assurer les paiements extérieurs'],
        ['Régimes de change', 'Fixe (parité défendue), flottant (offre et demande), intermédiaire (gestion encadrée)'],
      ], 'Les repères'),
      ex(`Le paradoxe décrit la contradiction d’un système monétaire international reposant sur une monnaie nationale utilisée comme principale monnaie de réserve. Le monde a besoin de liquidités pour financer échanges et réserves ; le pays émetteur doit fournir cette monnaie, souvent par des déficits extérieurs. Mais l’accumulation de créances sur ce pays peut affaiblir la confiance dans sa monnaie et dans sa capacité à respecter ses engagements. Le système a donc besoin de déficits pour fournir des liquidités, alors que ces déficits peuvent fragiliser la confiance. Le paradoxe révèle la difficulté de faire reposer un bien public monétaire mondial sur la politique d’un seul État.`, 'Corrigé — Expliquez le paradoxe de Triffin'),
      h('Testez-vous'),
      X.mcq('ecoa-q3', [], 'Le paradoxe de Triffin montre que :', ['Les changes flottants sont toujours instables', 'Le pays émetteur de la monnaie de réserve doit fournir des liquidités par des déficits qui peuvent miner la confiance dans sa monnaie', 'L’or ne peut pas servir de réserve', 'Le FMI crée la monnaie mondiale'], 1, 'Besoin de liquidités ↔ confiance dans l’émetteur.'),
      X.order('ecoa-o3', [], 'Remettez dans l’ordre chronologique.', ['Accords de Bretton Woods', 'Fin de la convertibilité du dollar en or', 'Généralisation des changes flottants'], '1944, puis 1971, puis 1973.'),
      X.match('ecoa-m3', [], [['Bretton Woods', '1944'], ['Fin de la convertibilité or du dollar', '1971'], ['Changes flottants généralisés', '1973']], 'Les dates du SMI.'),
    ]),

    page('ch-a4', 'Annale — Monnaie et confiance', 'lesson', 6, [
      p(`La monnaie fonctionne parce que les agents l’acceptent et **anticipent que les autres l’accepteront**. La confiance repose sur la stabilité de la valeur, la capacité de paiement, la crédibilité de la banque centrale, le cadre juridique et la solidité du système bancaire.`),
      table(['Dimension', 'Contenu'], [
        ['Confiance institutionnelle', 'Banque centrale, État, règles de paiement, garantie des dépôts dans les limites légales'],
        ['Confiance collective', 'Acceptation sociale et réseau d’utilisateurs'],
        ['Inflation', 'Perte de pouvoir d’achat ; instable, elle fragilise la réserve de valeur'],
        ['Crise bancaire', 'Retraits, tensions de liquidité, contraction du crédit'],
      ], 'Ce qui fonde ou détruit la confiance'),
      h('Testez-vous'),
      X.mcq('ecoa-q4', [], 'Une inflation instable fragilise surtout :', ['La fonction d’unité de compte uniquement', 'La fonction de réserve de valeur', 'La création monétaire', 'Le commerce international'], 1, 'Perte de pouvoir d’achat dans le temps.', 1),
      X.card('ecoa-c4', [], 'Pourquoi accepte-t-on une monnaie ?', 'Parce qu’on anticipe que les autres l’accepteront à leur tour ; la confiance repose sur la stabilité, la banque centrale, le droit et le système bancaire.'),
    ]),

    page('ch-a5', 'Annale — Inégalités et pauvreté', 'lesson', 7, [
      table(['Notion', 'Sens'], [
        ['Pauvreté absolue', 'Incapacité à satisfaire des besoins essentiels'],
        ['Pauvreté relative', 'Niveau de vie inférieur à un seuil défini par rapport au niveau de vie médian ; souvent 60 % du médian en France et en Europe'],
        ['Inégalités de revenus', 'Salaires, revenus du patrimoine, transferts'],
        ['Inégalités de patrimoine', 'Logements, actifs financiers, héritages'],
        ['Inégalités de chances', 'Accès inégal à l’éducation, la santé, le logement, l’emploi, les réseaux'],
        ['Indice de Gini', '0 = égalité parfaite ; 1 = concentration maximale (convention usuelle)'],
      ], 'Définitions'),
      tip(`Impôts progressifs, transferts, services publics, éducation et santé réduisent les inégalités ; mais la redistribution ne remplace pas les politiques agissant sur les causes structurelles : qualité de l’emploi, logement, ségrégation territoriale, transmission du patrimoine.`),
      h('Testez-vous'),
      X.mcq('ecoa-q5', [], 'Un indice de Gini égal à 0 correspond :', ['À la concentration maximale', 'À l’égalité parfaite', 'À la pauvreté absolue', 'À un revenu médian nul'], 1, 'Convention usuelle : 0 = égalité, 1 = concentration maximale.', 1),
      X.fill('ecoa-f5', [], `La pauvreté monétaire relative est souvent mesurée à [[60]] % du niveau de vie [[médian|median]].`, 'Partie V.5.', 'Complétez'),
    ]),

    page('ch-a6', 'Annale — Externalités et développement durable', 'lesson', 8, [
      formula('Coût social = coût privé + dommage externe', 'Externalité négative : coût social > coût privé (pollution industrielle). Externalité positive : bénéfice social > bénéfice privé (vaccination, rénovation énergétique).'),
      table(['Instrument', 'Principe'], [
        ['Taxe pigouvienne', 'Renchérit l’activité polluante pour rapprocher coût privé et coût social'],
        ['Normes', 'Limites techniques ou obligations'],
        ['Marché de quotas', 'Plafond global et échange de droits d’émission'],
        ['Subventions', 'Soutien aux comportements à externalité positive'],
        ['Information', 'Labels, affichage, transparence, sensibilisation'],
      ], 'Corriger une externalité'),
      def('Développement durable', `Répondre aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs ; articule dimensions économique, sociale et environnementale.`),
      ex(`Une externalité apparaît lorsqu’une décision de production ou de consommation affecte un tiers sans que cet effet soit entièrement pris en compte dans le prix. Une externalité négative, comme la pollution, impose un dommage à la collectivité. Le coût social est alors égal au coût privé augmenté du coût externe. Le marché tend à produire une quantité trop importante du bien polluant, car le prix ne reflète pas tous les dommages. L’État peut corriger cette défaillance par une taxe, une norme, un système de quotas ou une subvention à des solutions moins polluantes. L’instrument doit être choisi selon la capacité à mesurer le dommage, le contrôle possible et les effets distributifs.`, 'Corrigé — Externalité et coût social'),
      h('Testez-vous'),
      X.match('ecoa-m6', [], [['Taxe pigouvienne', 'Renchérir l’activité polluante'], ['Marché de quotas', 'Plafond global et droits échangeables'], ['Norme', 'Limite technique obligatoire'], ['Subvention', 'Soutenir une externalité positive']], 'Les instruments.'),
      X.mcq('ecoa-q6', [], 'En présence d’une externalité négative, le marché tend à produire :', ['Trop peu du bien', 'Trop du bien', 'La quantité optimale', 'Rien'], 1, 'Le prix ne reflète pas tous les dommages.'),
    ]),

    page('ch-a7', 'Annale — Crypto-monnaies : quels enjeux ? (analyse de dossier)', 'lesson', 9, [
      warn(`Distinguer **cryptoactif** et **monnaie** : un cryptoactif comme le bitcoin repose sur un registre distribué et un protocole informatique ; il n’est pas automatiquement une monnaie stable, un moyen de paiement largement accepté ou une créance sur un émetteur.`),
      table(['Notion', 'Sens'], [
        ['Blockchain', 'Registre partagé et distribué ; opérations regroupées et validées selon un protocole'],
        ['Volatilité', 'Fluctuations du prix qui fragilisent la réserve de valeur'],
        ['Décentralisation', 'Pas d’émetteur central unique pour certains protocoles — pas pour autant absence de gouvernance ou de concentration technique'],
        ['Monnaie numérique de banque centrale', 'Forme numérique de monnaie de banque centrale, distincte d’un cryptoactif privé'],
      ], 'Vocabulaire'),
      p(`**Risques** : spéculation, escroqueries, cybersécurité, protection des consommateurs, blanchiment, stabilité financière, coût environnemental selon le mécanisme de validation. **Opportunités** : innovation, paiements transfrontaliers, traçabilité, programmabilité, accès à certains services financiers.`),
      method(`I. Les cryptoactifs portent une innovation technologique et financière susceptible de transformer les paiements et certains services. II. Leur volatilité, les risques de fraude, les enjeux de stabilité et la souveraineté monétaire justifient un encadrement public. **Conclusion** : ni interdire toute innovation, ni considérer tout cryptoactif comme une monnaie ; distinguer usages, risques et régimes juridiques.`, 'Plan de l’analyse de dossier'),
      h('Testez-vous'),
      X.tf('ecoa-tf7', [], 'Un cryptoactif privé et une monnaie numérique de banque centrale sont la même chose.', false, 'La MNBC est une monnaie de banque centrale ; le cryptoactif privé n’en est pas une.'),
      X.mcq('ecoa-q7', [], 'La volatilité d’un cryptoactif fragilise surtout :', ['Sa fonction de réserve de valeur', 'Sa blockchain', 'Sa décentralisation', 'Sa traçabilité'], 0, 'Fluctuations fortes du prix.', 1),
      X.card('ecoa-c7', [], 'Décentralisé veut-il dire sans gouvernance ?', 'Non : absence d’émetteur central unique pour certains protocoles, mais gouvernance et concentration technique peuvent exister.'),
    ]),

    page('ch-a8', 'Annale — La malédiction des ressources naturelles', 'lesson', 5, [
      ex(`La malédiction des ressources désigne le paradoxe selon lequel certains pays riches en ressources naturelles connaissent croissance faible, diversification limitée ou institutions fragiles. La dépendance à une ressource peut provoquer volatilité des recettes, corruption, conflits pour la rente et appréciation du taux de change qui pénalise les autres secteurs (maladie hollandaise). Les institutions, la transparence, la diversification et la gestion de long terme des revenus déterminent si la richesse naturelle devient un levier de développement.`, 'Corrigé en dix lignes'),
      h('Testez-vous'),
      X.mcq('ecoa-q8', [], 'La « maladie hollandaise » désigne :', ['Une crise bancaire', 'L’appréciation du taux de change liée à une ressource, qui pénalise les autres secteurs', 'Une inflation importée', 'Un déficit public excessif'], 1, 'Mécanisme de la malédiction des ressources.'),
    ]),

    page('redaction', 'Entraînement : les notions en dix lignes', 'open', 10, [
      X.open('ecoa-r1', [], 'Expliquez le paradoxe de Triffin (dix lignes).', { kind: 'question', minutes: 8 }),
      X.open('ecoa-r2', [], 'Monnaie et confiance (dix lignes).', { kind: 'question', minutes: 8 }),
      X.open('ecoa-r3', [], 'Pauvreté (dix lignes).', { kind: 'question', minutes: 8 }),
      X.open('ecoa-r4', [], 'Développement durable (dix lignes).', { kind: 'question', minutes: 8, modelAnswer: 'Le développement durable répond aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs. Il articule dimensions économique, sociale et environnementale. Il implique de prendre en compte externalités, ressources limitées, justice entre générations et résilience.' }),
      X.open('ecoa-r5', [], 'Analyse de dossier : les crypto-monnaies, quels enjeux ?', { kind: 'question', minutes: 45 }),
    ]),
  ],
});

export const pEcoAnnale = withPageChapters(raw, { intro: 'Annale — méthode et notions en dix lignes', redaction: 'Annale — méthode et notions en dix lignes' });

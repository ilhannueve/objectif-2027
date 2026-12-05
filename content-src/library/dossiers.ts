import type { LibDossier } from '../../src/core/schema';

const mcq = (id: string, question: string, options: string[], correct: number, explanation: string, notions: string[] = []) => ({
  id, type: 'mcq' as const, question, options, correct: [correct], multiple: false, explanation, notions, difficulty: 2, points: 1,
});

export const dossiers: LibDossier[] = [
  {
    id: 'dos-bce-2022-2025',
    title: 'La politique monétaire de la zone euro face au retour de l’inflation (2021-2025)',
    date: '2026-12-05',
    theme: 'politique-monetaire',
    subject: 'culture-financiere',
    status: 'provisoire',
    sections: {
      introduction: `Après une décennie d’inflation faible et de taux d’intérêt nuls ou négatifs, la zone euro a connu à partir de 2021 une poussée d’inflation inédite depuis la création de l’euro. La Banque centrale européenne (BCE) a répondu par un resserrement monétaire rapide, puis a commencé à assouplir sa politique à partir de 2024. Ce dossier analyse les causes de cette inflation, la réponse de la BCE et les débats qu’elle suscite.

**Avertissement** : les données de ce dossier s’arrêtent aux informations disponibles à la mi-2025. Vérifiez les décisions et chiffres plus récents sur le site de la BCE et de la Banque de France avant tout usage à l’écrit.`,
      contexte: `- **1998** : création de la BCE ; **1999** : naissance de l’euro (monnaie scripturale), billets et pièces en **2002**.
- **2008-2012** : crise financière puis crise des dettes souveraines ; « whatever it takes » (Mario Draghi, 2012).
- **2014-2015** : taux de dépôt négatif, puis programme d’achats d’actifs (APP) pour lutter contre le risque de déflation.
- **Mars 2020** : programme d’achats d’urgence face à la pandémie (PEPP).
- **2021** : la BCE révise sa stratégie et adopte une cible d’inflation de **2 % à moyen terme, symétrique**.
- **2021-2022** : reprise post-Covid, tensions sur les chaînes d’approvisionnement, puis guerre en Ukraine (février 2022) et flambée des prix de l’énergie.`,
      economie: `**Nature de l’inflation** : principalement une inflation **par les coûts** (énergie, alimentation, goulets d’étranglement), renforcée par une demande dynamique à la sortie de la crise sanitaire, puis diffusée aux services et aux salaires.

**Mécanismes de transmission de la politique monétaire** : la hausse des taux directeurs renchérit le crédit (canal du taux d’intérêt et du crédit), réduit la valeur des actifs (canal des prix d’actifs), tend à apprécier l’euro (canal du change) et, surtout, ancre les **anticipations d’inflation**. Ces effets agissent avec des **délais longs et variables** (souvent estimés à un à deux ans).

**Dilemme** : une inflation d’origine énergétique est en partie hors de portée de la politique monétaire ; resserrer trop fort risque de provoquer une récession, ne pas réagir risque de désancrer les anticipations (spirale prix-salaires).`,
      politique: `La BCE est **indépendante** (art. 130 TFUE) et son mandat principal est la **stabilité des prix** (art. 127 TFUE) ; sans préjudice de cet objectif, elle soutient les politiques économiques générales de l’Union. Son indépendance est contestée par certains qui y voient un déficit démocratique, mais elle rend compte au Parlement européen. Le resserrement monétaire a des effets sur le coût de la dette publique des États, ce qui crée des tensions avec les politiques budgétaires nationales.`,
      geopolitique: `La guerre en Ukraine a révélé la dépendance énergétique européenne au gaz russe. La politique monétaire de la Réserve fédérale américaine, qui a relevé ses taux dès mars 2022, a pesé sur le taux de change de l’euro. La fragmentation financière de la zone euro (écarts de taux entre pays du Nord et du Sud) reste un enjeu de souveraineté et de cohésion.`,
      acteurs: `- **Conseil des gouverneurs de la BCE** : les six membres du directoire et les gouverneurs des banques centrales nationales de la zone euro ; il décide des taux.
- **Présidente de la BCE** : Christine Lagarde (depuis novembre 2019).
- **Banque de France** : membre de l’Eurosystème ; son gouverneur siège au Conseil des gouverneurs ; elle met en œuvre la politique monétaire en France et assure la supervision bancaire avec l’ACPR.
- **États membres** : responsables de la politique budgétaire.
- **Banques commerciales, ménages, entreprises** : destinataires de la transmission.`,
      enjeux: `- Ramener durablement l’inflation vers 2 % sans provoquer de récession.
- Éviter la fragmentation financière de la zone euro.
- Préserver la crédibilité et l’indépendance de la banque centrale.
- Gérer la réduction du bilan de l’Eurosystème (« resserrement quantitatif »).
- Intégrer les enjeux climatiques dans la politique monétaire.`,
      donnees: `Chiffres repères (à vérifier sur le site de la BCE / Eurostat) :
- Inflation de la zone euro (IPCH) : pic à environ **10,6 % sur un an en octobre 2022**.
- Taux de la facilité de dépôt : **−0,50 %** jusqu’en juillet 2022 ; première hausse en **juillet 2022** ; **4 %** à partir de **septembre 2023** ; première baisse en **juin 2024** ; **2 %** à partir de **juin 2025** selon les dernières informations disponibles lors de la rédaction.
- Enveloppe du PEPP : 1 850 milliards d’euros (fixée en décembre 2020).`,
      exemples: `- **Juillet 2022** : la BCE relève ses taux pour la première fois depuis 2011 et sort des taux négatifs.
- **Juillet 2022** : création de l’**instrument de protection de la transmission (TPI)** pour contrer des écarts de taux injustifiés entre États.
- **2023** : hausse des taux de crédit immobilier en France et recul de la production de crédits nouveaux (illustration du canal du crédit).`,
      debats: `- La BCE a-t-elle réagi **trop tard** (inflation qualifiée de « transitoire » en 2021) ou **trop fort** (risque pour la croissance) ?
- Une banque centrale peut-elle agir sur une inflation d’origine énergétique ?
- **Indépendance** des banques centrales et légitimité démocratique.
- Effets **redistributifs** des taux : épargnants contre emprunteurs, États endettés.
- Faut-il « verdir » la politique monétaire ?`,
      perspectives: `Normalisation de la politique monétaire, réflexion sur le niveau du taux neutre, réduction du bilan, articulation avec la gouvernance budgétaire européenne réformée en 2024, et projet d’euro numérique porté par la BCE.`,
      sources: `- Banque centrale européenne : décisions de politique monétaire (communiqués de presse) — https://www.ecb.europa.eu/
- Banque de France : publications et statistiques — https://www.banque-france.fr/
- Traité sur le fonctionnement de l’Union européenne, art. 127 et 130 — EUR-Lex / Légifrance
- Eurostat : indice des prix à la consommation harmonisé (IPCH)`,
      questions: `1. Pourquoi une inflation d’origine énergétique pose-t-elle un dilemme particulier à une banque centrale ?
2. Expliquez les canaux de transmission d’une hausse des taux directeurs.
3. En quoi la politique monétaire de la BCE influence-t-elle les finances publiques françaises ?
4. L’indépendance de la BCE est-elle compatible avec l’exigence démocratique ?`,
      exercices: `Rédigez une note de 2 pages à l’attention d’un directeur : « L’impact de la hausse des taux de 2022-2023 sur une collectivité territoriale fortement endettée ». Utilisez la rubrique Rédactions de l’application, puis faites corriger votre note par ChatGPT.`,
    },
    exercises: [
      mcq('dos-bce-q1', 'Quel est le mandat principal de la BCE ?', ['Le plein emploi', 'La stabilité des prix', 'La stabilité du taux de change', 'Le financement des États'], 1, 'Article 127 TFUE : l’objectif principal du SEBC est la stabilité des prix.', ['cf.bce']),
      mcq('dos-bce-q2', 'Depuis la revue stratégique de 2021, la cible d’inflation de la BCE est :', ['Inférieure mais proche de 2 %', '2 % à moyen terme, symétrique', '3 % maximum', 'Une fourchette de 1 à 3 %'], 1, 'La formulation « inférieure à, mais proche de 2 % » a été remplacée en 2021 par une cible symétrique de 2 %.', ['cf.inflation']),
      mcq('dos-bce-q3', 'Une hausse des taux directeurs tend, toutes choses égales par ailleurs, à :', ['Déprécier l’euro', 'Augmenter la demande de crédit', 'Renchérir le crédit et freiner la demande', 'Augmenter les prix immobiliers'], 2, 'Canal du taux d’intérêt et du crédit : le coût de l’emprunt augmente, ce qui freine l’investissement et la consommation à crédit.', ['cf.taux']),
      mcq('dos-bce-q4', 'Le TPI (2022) vise à :', ['Financer directement les États', 'Contrer des écarts de taux souverains injustifiés qui gênent la transmission de la politique monétaire', 'Augmenter l’inflation', 'Remplacer les taux directeurs'], 1, 'L’instrument de protection de la transmission doit éviter la fragmentation financière de la zone euro.', ['cf.politique-monetaire']),
    ],
  },
];

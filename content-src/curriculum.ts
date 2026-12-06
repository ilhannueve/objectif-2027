/** Référentiel pédagogique évolutif → chatgpt/CURRICULUM.json */
import type { Curriculum } from '../src/core/schema';
import { CONTENT_SCHEMA_VERSION } from '../src/core/schema';

const PUB = ['inet', 'insp', 'iass', 'ta-caa', 'crc', 'assemblees', 'dsp', 'dpip', 'attache', 'ira'];
const PUB_CORE = ['inet', 'insp', 'iass', 'assemblees', 'attache', 'ira'];
const TERR = ['inet', 'attache', 'insp', 'crc', 'ta-caa'];
const JUR = ['inet', 'insp', 'ta-caa', 'crc', 'assemblees', 'dsp', 'dpip', 'attache', 'ira', 'partiels'];
const ECO = ['inet', 'bdf', 'insp', 'crc', 'assemblees', 'score-iae', 'ast', 'master', 'attache', 'ira', 'partiels'];
const PRIV = ['tage-mage', 'score-iae', 'ast', 'master', 'iae'];
const ALL_CG = [...PUB, 'score-iae', 'ast', 'entretien'];
const ORAL = [...PUB, 'entretien', 'ast', 'master', 'iae', 'dossier'];

const n = (id: string, name: string, exams: string[]) => ({ id, name, exams });
const GEO = ['inet', 'bdf'];
const BDF = ['bdf'];
const INET = ['inet', 'partiels'];
const DAR: string[] = [];
const ch = (id: string, name: string, notions: [string, string][], exams: string[]) => ({ id, name, notions: notions.map(([i, nm]) => n(i, nm, exams)) });

export const curriculum: Curriculum = {
  type: 'curriculum',
  schemaVersion: CONTENT_SCHEMA_VERSION,
  version: 2,
  updatedAt: '2026-12-05',
  exams: [
    { id: 'bdf', name: 'Cadre de la Banque de France', sector: 'public', priority: 1, officialUrl: 'https://www.recrutement.banque-france.fr/', programStatus: 'a-verifier', notes: 'Objectif principal. Structure retenue selon les informations de l’utilisateur (tests d’aptitude, étude de dossier, anglais, économie et culture financière) : à confirmer sur l’avis de concours officiel. Date de travail de l’écrit : 20 mars 2027, non confirmée.' },
    { id: 'partiels', name: 'Partiels universitaires de décembre 2026', sector: 'public', priority: 1, programStatus: 'a-verifier', notes: 'Du 5 au 17 décembre 2026 : priorité absolue.' },
    { id: 'inet', name: 'Administrateur territorial (INET)', sector: 'public', priority: 1, officialUrl: 'https://inet.cnfpt.fr/', programStatus: 'a-verifier', notes: 'Priorité absolue. Programme et épreuves à confronter à l’arrêté en vigueur (Légifrance) et aux rapports de jury.' },
    { id: 'insp', name: 'Administrateur de l’État (INSP)', sector: 'public', priority: 2, officialUrl: 'https://insp.gouv.fr/', programStatus: 'a-verifier' },
    { id: 'iass', name: 'Inspecteur de l’action sanitaire et sociale', sector: 'public', priority: 3, officialUrl: 'https://www.ehesp.fr/', programStatus: 'a-verifier' },
    { id: 'ta-caa', name: 'Magistrat administratif (TA-CAA)', sector: 'public', priority: 3, officialUrl: 'https://www.conseil-etat.fr/', programStatus: 'a-verifier' },
    { id: 'crc', name: 'Magistrat financier (chambres régionales des comptes)', sector: 'public', priority: 3, officialUrl: 'https://www.ccomptes.fr/', programStatus: 'a-verifier' },
    { id: 'assemblees', name: 'Administrateur du Sénat / de l’Assemblée nationale', sector: 'public', priority: 3, officialUrl: 'https://www.senat.fr/', programStatus: 'a-verifier' },
    { id: 'dsp', name: 'Directeur des services pénitentiaires', sector: 'public', priority: 3, officialUrl: 'https://www.enap.justice.fr/', programStatus: 'a-verifier' },
    { id: 'dpip', name: 'Directeur pénitentiaire d’insertion et de probation', sector: 'public', priority: 3, officialUrl: 'https://www.enap.justice.fr/', programStatus: 'a-verifier' },
    { id: 'attache', name: 'Attaché territorial (autre concours A)', sector: 'public', priority: 4, officialUrl: 'https://www.cnfpt.fr/', programStatus: 'a-verifier' },
    { id: 'ira', name: 'Attaché d’administration de l’État (IRA)', sector: 'public', priority: 4, officialUrl: 'https://www.fonction-publique.gouv.fr/', programStatus: 'a-verifier' },
    { id: 'tage-mage', name: 'TAGE MAGE', sector: 'prive', priority: 2, officialUrl: 'https://www.tagemage.fr/', programStatus: 'a-verifier', notes: '6 sous-tests de 15 questions (calcul, conditions minimales, compréhension, expression, raisonnement, logique), score sur 600 selon les sources consultées en novembre 2026 ; barème des réponses fausses à vérifier.' },
    { id: 'score-iae', name: 'Score IAE Message', sector: 'prive', priority: 2, officialUrl: 'https://www.iae-message.fr/', programStatus: 'a-verifier', notes: '4 épreuves QCM notées chacune sur 100 (culture générale économique et managériale ; compréhension et expression écrite en français ; raisonnement logique et numérique ; anglais), d’après des sources de préparation — à confirmer sur le site officiel.' },
    { id: 'toeic', name: 'TOEIC Listening & Reading', sector: 'prive', priority: 2, officialUrl: 'https://www.etsglobal.org/', programStatus: 'a-verifier', notes: '200 questions, 2 h, 7 parties, score de 10 à 990.' },
    { id: 'ast', name: 'Admissions parallèles en école de commerce', sector: 'prive', priority: 3, programStatus: 'a-verifier', notes: 'Concours Passerelle, Tremplin, admissions sur titre (TBS Education, Montpellier Business School en Occitanie).' },
    { id: 'master', name: 'Masters universitaires (Mon Master)', sector: 'prive', priority: 3, officialUrl: 'https://www.monmaster.gouv.fr/', programStatus: 'a-verifier' },
    { id: 'iae', name: 'IAE (Toulouse, Montpellier…)', sector: 'prive', priority: 3, programStatus: 'a-verifier' },
    { id: 'entretien', name: 'Entretiens de motivation', sector: 'prive', priority: 3, programStatus: 'a-verifier' },
    { id: 'dossier', name: 'Dossiers de candidature', sector: 'prive', priority: 3, programStatus: 'a-verifier' },
  ],
  subjects: [
    {
      id: 'microeconomie', name: 'Microéconomie', color: '#5189D5', group: 'economie',
      chapters: [
        { id: 'micro.marche', name: 'Marché et prix', notions: [n('micro.offre-demande', 'Offre, demande et équilibre', ECO), n('micro.elasticite', 'Élasticités', ECO), n('micro.surplus', 'Surplus et efficacité', ECO)] },
        { id: 'micro.defaillances', name: 'Défaillances de marché', notions: [n('micro.externalites', 'Externalités', ECO), n('micro.biens-publics', 'Biens publics et biens communs', ECO), n('micro.asymetrie', 'Asymétries d’information', ECO), n('micro.concurrence-imparfaite', 'Monopole et concurrence imparfaite', ECO)] },
      ],
    },
    {
      id: 'macroeconomie', name: 'Macroéconomie', color: '#5189D5', group: 'economie',
      chapters: [
        { id: 'macro.agregats', name: 'Production et agrégats', notions: [n('eco.pib', 'PIB et ses trois approches', ECO), n('eco.va', 'Valeur ajoutée', ECO), n('eco.nominal-reel', 'PIB nominal, PIB réel et déflateur', ECO), n('eco.pib-habitant-ppa', 'PIB par habitant et parités de pouvoir d’achat', ECO), n('eco.limites-pib', 'Limites du PIB et indicateurs alternatifs', [...ECO, ...ALL_CG])] },
        { id: 'macro.croissance', name: 'Croissance économique', notions: [n('eco.croissance', 'Croissance économique et taux de croissance', ECO), n('eco.facteurs-croissance', 'Facteurs de production et productivité globale des facteurs', ECO), n('eco.theories-croissance', 'Théories de la croissance (Solow, croissance endogène)', ECO)] },
        { id: 'macro.politiques', name: 'Politiques macroéconomiques', notions: [n('macro.inflation', 'Inflation et politique monétaire', ECO), n('macro.chomage', 'Chômage', ECO), n('macro.politique-budgetaire', 'Politique budgétaire et multiplicateur', ECO), n('macro.bce', 'BCE et zone euro', ECO)] },
      ],
    },
    {
      id: 'theories-economiques', name: 'Théories économiques', color: '#5189D5', group: 'economie',
      chapters: [{ id: 'theo.courants', name: 'Grands courants', notions: [n('theo.classiques', 'Économistes classiques', ECO), n('theo.keynes', 'Keynes et le keynésianisme', ECO), n('theo.neoclassiques', 'Néoclassiques et monétaristes', ECO), n('theo.schumpeter', 'Schumpeter et l’innovation', ECO)] }],
    },
    {
      id: 'droit-constitutionnel', name: 'Droit constitutionnel', color: '#9673CE', group: 'droit',
      chapters: [
        { id: 'dc.etat', name: 'L’État', notions: [n('dc.etat', 'L’État : éléments constitutifs et souveraineté', JUR), n('dc.formes-etat', 'État unitaire, fédéral, décentralisé', JUR)] },
        { id: 'dc.constitution', name: 'La Constitution', notions: [n('dc.constitution', 'Notion de Constitution', JUR), n('dc.hierarchie-normes', 'Hiérarchie des normes', JUR), n('dc.bloc-constitutionnalite', 'Bloc de constitutionnalité', JUR), n('dc.controle-constitutionnalite', 'Contrôle de constitutionnalité (DC, QPC)', JUR), n('dc.traites', 'Traités, droit de l’UE et contrôle de conventionnalité', JUR), n('dc.loi-reglement', 'Domaine de la loi et du règlement (art. 34 et 37)', JUR)] },
        { id: 'dc.ve', name: 'Institutions de la Ve République', notions: [n('dc.president', 'Président de la République', JUR), n('dc.gouvernement', 'Gouvernement et responsabilité', JUR), n('dc.parlement', 'Parlement et procédure législative', JUR)] },
      ],
    },
    {
      id: 'droit-administratif', name: 'Droit administratif', color: '#9673CE', group: 'droit',
      chapters: [
        { id: 'da.sources', name: 'Sources et légalité', notions: [n('da.legalite', 'Principe de légalité', JUR), n('da.acte', 'Acte administratif unilatéral', JUR), n('da.contrats', 'Contrats administratifs et commande publique', JUR)] },
        { id: 'da.action', name: 'Action administrative', notions: [n('da.service-public', 'Service public et ses lois', JUR), n('da.police', 'Police administrative', JUR), n('da.responsabilite', 'Responsabilité administrative', JUR), n('da.juge', 'Juge administratif et recours', JUR)] },
      ],
    },
    {
      id: 'institutions-administratives', name: 'Institutions administratives', color: '#9673CE', group: 'droit',
      chapters: [{ id: 'ia.organisation', name: 'Organisation administrative', notions: [n('ia.centralisation', 'Centralisation, déconcentration, décentralisation', PUB), n('ia.prefet', 'Le préfet et l’administration territoriale de l’État', PUB), n('ia.autorites-independantes', 'Autorités administratives indépendantes', PUB)] }],
    },
    {
      id: 'collectivites-territoriales', name: 'Collectivités territoriales', color: '#4CAAA8', group: 'collectivites',
      chapters: [
        { id: 'ct.principes', name: 'Principes et histoire', notions: [n('ct.libre-administration', 'Libre administration et principes constitutionnels', TERR), n('ct.decentralisation', 'Les étapes de la décentralisation', TERR), n('ct.controle-legalite', 'Contrôle de légalité', TERR)] },
        { id: 'ct.niveaux', name: 'Niveaux de collectivités', notions: [n('ct.commune', 'La commune', TERR), n('ct.departement', 'Le département', TERR), n('ct.region', 'La région', TERR), n('ct.intercommunalite', 'L’intercommunalité (EPCI)', TERR), n('ct.statuts-particuliers', 'Collectivités à statut particulier et outre-mer', TERR)] },
        { id: 'ct.competences', name: 'Compétences', notions: [n('ct.competences', 'Répartition des compétences', TERR), n('ct.occitanie', 'La région Occitanie et ses territoires', ['inet', 'attache'])] },
      ],
    },
    {
      id: 'finances-publiques', name: 'Finances publiques', color: '#D77878', group: 'finances',
      chapters: [
        { id: 'fp.agregats', name: 'Agrégats', notions: [n('fp.apu', 'Périmètre des administrations publiques', PUB), n('fp.recettes', 'Recettes publiques et prélèvements obligatoires', PUB), n('fp.depenses', 'Dépenses publiques', PUB), n('fp.deficit', 'Solde public : effectif, primaire, structurel', PUB), n('fp.dette', 'Dette publique et sa dynamique', PUB)] },
        { id: 'fp.cadre', name: 'Cadre juridique', notions: [n('fp.lolf', 'LOLF et budget de l’État', PUB), n('fp.regles-ue', 'Règles budgétaires européennes', PUB), n('fp.principes', 'Principes budgétaires', PUB), n('fp.lfss', 'Lois de financement de la sécurité sociale', PUB)] },
        { id: 'fp.m1', name: 'Programme du partiel M1', notions: [n('fp.consentement', 'Le consentement à l’impôt', PUB), n('fp.procedure', 'La procédure budgétaire', PUB), n('fp.pilotage', 'Le pilotage des finances publiques', PUB), n('fp.impact', 'L’impact du budget sur les politiques publiques', PUB), n('fp.evaluation', 'L’évaluation des politiques publiques', PUB)] },
      ],
    },
    {
      id: 'finances-locales', name: 'Finances locales', color: '#D77878', group: 'finances',
      chapters: [{ id: 'fl.budget', name: 'Budget local', notions: [n('fl.budget-local', 'Budget local : sections et équilibre', TERR), n('fl.fiscalite', 'Fiscalité locale', TERR), n('fl.dotations', 'Dotations et péréquation', TERR), n('fl.emprunt', 'Emprunt et règle d’or locale', TERR)] }],
    },
    {
      id: 'culture-generale', name: 'Culture générale', color: '#C49B4C', group: 'culture',
      chapters: [
        { id: 'cg.politique', name: 'Démocratie et État', notions: [n('cg.democratie', 'Démocratie : origines et formes', ALL_CG), n('cg.citoyennete', 'Citoyenneté', ALL_CG), n('cg.etat-de-droit', 'État de droit', ALL_CG), n('cg.separation-pouvoirs', 'Séparation des pouvoirs', ALL_CG), n('cg.crise-democratie', 'Défiance et renouvellement démocratique', ALL_CG)] },
        { id: 'cg.societe', name: 'Grands enjeux', notions: [n('cg.laicite', 'Laïcité', ALL_CG), n('cg.ecologie', 'Transition écologique', ALL_CG), n('cg.numerique', 'Numérique et société', ALL_CG), n('cg.travail', 'Travail et emploi', ALL_CG), n('cg.demographie', 'Démographie', ALL_CG), n('cg.sante', 'Santé', ALL_CG), n('cg.education', 'Éducation', ALL_CG), n('cg.ia', 'Intelligence artificielle', ALL_CG), n('cg.inegalites', 'Inégalités', ALL_CG)] },
      ],
    },
    { id: 'histoire-contemporaine', name: 'Histoire contemporaine', color: '#C49B4C', group: 'culture', chapters: [{ id: 'hc.france', name: 'France depuis 1789', notions: [n('hc.republiques', 'Les Républiques françaises', ALL_CG), n('hc.etat-providence', 'Naissance de l’État-providence', ALL_CG), n('hc.construction-europeenne', 'Construction européenne', ALL_CG)] }] },
    { id: 'sociologie', name: 'Sociologie', color: '#7F9A55', group: 'societe', chapters: [{ id: 'soc.base', name: 'Fondamentaux', notions: [n('soc.classiques', 'Durkheim, Weber, Bourdieu', ALL_CG), n('soc.inegalites', 'Inégalités et mobilité sociale', ALL_CG), n('soc.lien-social', 'Lien social et intégration', ALL_CG)] }] },
    { id: 'politiques-publiques', name: 'Politiques publiques', color: '#4CAAA8', group: 'collectivites', chapters: [{ id: 'pp.cycle', name: 'Analyse des politiques', notions: [n('pp.cycle', 'Cycle d’une politique publique', PUB), n('pp.evaluation', 'Évaluation des politiques publiques', PUB), n('pp.logement', 'Logement et urbanisme', TERR), n('pp.education', 'Éducation et formation', PUB)] }] },
    { id: 'management-public', name: 'Management public', color: '#8395AC', group: 'methodo', chapters: [{ id: 'mp.base', name: 'Management des organisations publiques', notions: [n('mp.npm', 'Nouveau management public', PUB), n('mp.rh', 'Gestion des ressources humaines publiques', PUB), n('mp.projet', 'Conduite de projet et du changement', PUB), n('mp.performance', 'Pilotage de la performance', PUB), n('mp.leadership', 'Leadership', PUB), n('mp.crise', 'Gestion de crise', PUB)] }] },
    { id: 'union-europeenne', name: 'Union européenne', color: '#9673CE', group: 'droit', chapters: [{ id: 'ue.institutions', name: 'Institutions et politiques', notions: [n('ue.institutions', 'Institutions de l’UE', PUB), n('ue.droit', 'Primauté et effet direct', JUR), n('ue.politiques', 'Grandes politiques européennes', PUB), n('ue.elargissement', 'Élargissement', PUB)] }] },
    { id: 'relations-internationales', name: 'Relations internationales', color: '#C49B4C', group: 'culture', chapters: [{ id: 'ri.base', name: 'Monde contemporain', notions: [n('ri.multilateralisme', 'Multilatéralisme et ONU', ALL_CG), n('ri.geopolitique', 'Grands enjeux géopolitiques', ALL_CG)] }] },
    { id: 'droit-du-travail', name: 'Droit du travail', color: '#7F9A55', group: 'societe', chapters: [{ id: 'dt.base', name: 'Relations de travail', notions: [n('dt.contrat', 'Contrat de travail', ['dpip']), n('dt.dialogue-social', 'Dialogue social et négociation collective', ['inet']), n('dt.sante-securite', 'Santé et sécurité au travail', [])] }] },
    { id: 'sante-protection-sociale', name: 'Santé et protection sociale', color: '#7F9A55', group: 'societe', chapters: [{ id: 'sps.base', name: 'Système de santé et protection sociale', notions: [n('sps.securite-sociale', 'Organisation de la sécurité sociale', ['iass', 'inet', 'insp']), n('sps.hopital', 'Organisation hospitalière', []), n('sps.action-sociale', 'Action sociale et médico-sociale', ['iass', 'inet'])] }] },
    { id: 'justice-penitentiaire', name: 'Justice et administration pénitentiaire', color: '#7F9A55', group: 'societe', chapters: [{ id: 'jp.base', name: 'Justice et peine', notions: [n('jp.organisation', 'Organisation de la justice', ['dsp', 'dpip', 'ta-caa']), n('jp.peine', 'Sens et exécution de la peine', ['dsp', 'dpip']), n('jp.probation', 'Insertion et probation', ['dpip', 'dsp'])] }] },
    { id: 'finance-entreprise', name: 'Finance d’entreprise', color: '#5C9BB8', group: 'gestion', chapters: [{ id: 'fe.base', name: 'Analyse financière', notions: [n('fe.bilan', 'Bilan et compte de résultat', ['ast', 'master', 'iae', 'score-iae']), n('fe.rentabilite', 'Rentabilité et effet de levier', ['ast', 'master', 'iae']), n('fe.investissement', 'Choix d’investissement (VAN)', ['ast', 'master', 'iae'])] }] },
    { id: 'comptabilite-gestion', name: 'Comptabilité et gestion', color: '#5C9BB8', group: 'gestion', chapters: [{ id: 'cpt.base', name: 'Comptabilité', notions: [n('cpt.partie-double', 'Partie double et écritures', ['ast', 'master', 'iae']), n('cpt.couts', 'Calcul des coûts', ['ast', 'master', 'iae'])] }] },
    {
      id: 'mathematiques', name: 'Mathématiques', color: '#E6A14E', group: 'logique',
      chapters: [
        { id: 'maths.calcul', name: 'Calcul', notions: [n('maths.fractions', 'Fractions', [...PRIV]), n('maths.pourcentages', 'Pourcentages et coefficients multiplicateurs', [...PRIV, ...PUB_CORE]), n('maths.proportions', 'Proportionnalité et règle de trois', PRIV)] },
        { id: 'maths.problemes', name: 'Problèmes', notions: [n('maths.equations', 'Équations et systèmes', PRIV), n('maths.vitesses', 'Vitesses, débits, mélanges', PRIV), n('maths.probabilites', 'Dénombrement et probabilités', PRIV), n('maths.conditions-minimales', 'Conditions minimales', ['tage-mage'])] },
      ],
    },
    { id: 'calcul-mental', name: 'Calcul mental', color: '#E6A14E', group: 'logique', chapters: [{ id: 'cm.base', name: 'Automatismes', notions: [n('cm.automatismes', 'Tables, carrés, fractions usuelles', PRIV), n('cm.estimation', 'Ordres de grandeur et estimation', PRIV)] }] },
    {
      id: 'logique', name: 'Logique', color: '#E6A14E', group: 'logique',
      chapters: [
        { id: 'log.suites', name: 'Suites', notions: [n('log.suites-arith', 'Suites arithmétiques', PRIV), n('log.suites-geo', 'Suites géométriques', PRIV), n('log.suites-mixtes', 'Suites composées, alternées, différences', PRIV)] },
        { id: 'log.raisonnement', name: 'Raisonnement', notions: [n('log.raisonnement', 'Raisonnement déductif', PRIV), n('log.argumentation', 'Raisonnement et argumentation (TAGE MAGE)', ['tage-mage']), n('log.visuelle', 'Logique visuelle et dominos', ['tage-mage'])] },
      ],
    },
    {
      id: 'expression-francaise', name: 'Expression française', color: '#C27BA0', group: 'francais',
      chapters: [
        { id: 'fr.langue', name: 'Langue', notions: [n('fr.accords', 'Accords du participe passé', ['score-iae', 'tage-mage', ...PUB]), n('fr.homophones', 'Homophones grammaticaux', ['score-iae', 'tage-mage']), n('fr.vocabulaire', 'Vocabulaire et sens des mots', ['score-iae', 'tage-mage']), n('fr.connecteurs', 'Connecteurs logiques', ['score-iae', 'tage-mage', ...PUB])] },
        { id: 'fr.textes', name: 'Textes', notions: [n('fr.comprehension', 'Compréhension de texte', ['score-iae', 'tage-mage', ...PUB]), n('fr.resume', 'Résumé et synthèse', PUB)] },
      ],
    },
    {
      id: 'anglais', name: 'Anglais', color: '#50A88A', group: 'anglais',
      chapters: [
        { id: 'en.grammaire', name: 'Grammaire', notions: [n('en.present-tenses', 'Présent simple et présent continu', ['toeic', 'score-iae', 'insp']), n('en.past-tenses', 'Prétérit et present perfect', ['toeic', 'score-iae', 'insp']), n('en.prepositions', 'Prépositions et collocations', ['toeic', 'score-iae'])] },
        { id: 'en.vocab', name: 'Vocabulaire', notions: [n('en.vocab-pro', 'Vocabulaire professionnel', ['toeic', 'score-iae', 'insp', 'ast']), n('en.faux-amis', 'Faux amis', ['toeic', 'score-iae']), n('en.vocab-banque', 'Vocabulaire bancaire et financier', ['bdf']), n('en.presse', 'Lecture de la presse économique', ['bdf', 'inet'])] },
        { id: 'en.toeic', name: 'Épreuves TOEIC', notions: [n('en.toeic-listening', 'TOEIC Listening (parties 1-4)', ['toeic']), n('en.toeic-part5', 'TOEIC partie 5 : phrases incomplètes', ['toeic']), n('en.toeic-part6', 'TOEIC partie 6 : textes à compléter', ['toeic']), n('en.toeic-part7', 'TOEIC partie 7 : compréhension écrite', ['toeic', 'score-iae'])] },
      ],
    },
    {
      id: 'methodologie', name: 'Méthodologie des concours', color: '#8395AC', group: 'methodo',
      chapters: [
        { id: 'meth.dissertation', name: 'Dissertation', notions: [n('meth.problematique', 'Construire une problématique', PUB), n('meth.plan', 'Construire un plan', PUB), n('meth.introduction', 'Rédiger introduction et conclusion', PUB), n('meth.argumentation', 'Argumenter : idée, explication, exemple', [...PUB, 'ast'])] },
        { id: 'meth.notes', name: 'Notes', notions: [n('meth.note-synthese', 'Note de synthèse', PUB), n('meth.note-operationnelle', 'Note opérationnelle / cas pratique', ['inet', 'attache', 'iass'])] },
      ],
    },
    { id: 'oraux', name: 'Préparation des oraux', color: '#8395AC', group: 'methodo', chapters: [{ id: 'oral.base', name: 'Oraux', notions: [n('oral.presentation', 'Présentation de parcours', ORAL), n('oral.motivation', 'Motivation et projet professionnel', ORAL), n('oral.mise-situation', 'Mises en situation', ORAL)] }] },
    {
      id: 'institutions-politiques', name: 'Institutions politiques', color: '#9673CE', group: 'droit',
      chapters: [
        ch('ip.constitution', 'Constitution et Ve République', [['ip.ve', 'Genèse et esprit de la Ve République'], ['ip.revision', 'Révision de la Constitution']], INET),
        ch('ip.executif', 'Pouvoir exécutif', [['ip.president', 'Président de la République'], ['ip.premier-ministre', 'Premier ministre et Gouvernement'], ['ip.cohabitation', 'Cohabitation et fait majoritaire']], INET),
        ch('ip.parlement', 'Parlement', [['ip.bicamerisme', 'Assemblée nationale et Sénat'], ['ip.procedure', 'Procédure législative'], ['ip.controle', 'Contrôle du Gouvernement (49 al. 3, motion de censure)']], INET),
        ch('ip.cc', 'Conseil constitutionnel', [['ip.cc-composition', 'Composition et saisine'], ['ip.cc-role', 'Rôle et jurisprudence']], INET),
        ch('ip.vie-politique', 'Vie politique', [['ip.partis', 'Partis politiques'], ['ip.elections', 'Systèmes électoraux'], ['ip.comparaison', 'Régimes politiques comparés']], INET),
      ],
    },
    {
      id: 'fonction-publique', name: 'Fonction publique', color: '#9673CE', group: 'droit',
      chapters: [
        ch('fpub.statut', 'Statut général', [['fpub.versants', 'Les trois versants et le CGFP'], ['fpub.categories', 'Catégories, corps et cadres d’emplois'], ['fpub.contractuels', 'Titulaires et contractuels']], INET),
        ch('fpub.droits', 'Droits et obligations', [['fpub.obligations', 'Obligations déontologiques'], ['fpub.droits', 'Droits et garanties']], INET),
        ch('fpub.carriere', 'Carrière', [['fpub.recrutement', 'Recrutement et concours'], ['fpub.carriere', 'Carrière, mobilité, discipline']], INET),
      ],
    },
    {
      id: 'economie-internationale', name: 'Économie internationale et européenne', color: '#5189D5', group: 'economie',
      chapters: [
        ch('ei.developpement', 'Développement', [['ei.developpement', 'Croissance et développement']], GEO),
        ch('ei.commerce', 'Commerce international et mondialisation', [['ei.commerce', 'Théories du commerce international'], ['ei.mondialisation', 'Mondialisation et ses limites']], GEO),
        ch('ei.europe', 'Économie européenne', [['ei.zone-euro', 'Zone euro et union monétaire'], ['ei.marche-unique', 'Marché unique']], GEO),
        ch('ei.travail', 'Économie du travail', [['ei.marche-travail', 'Marché du travail et chômage']], GEO),
      ],
    },
    {
      id: 'geopolitique', name: 'Géopolitique', color: '#B5643C', group: 'geopolitique',
      chapters: [
        ch('geo.histoire', 'Histoire des relations internationales', [['geo.1945', 'Le monde depuis 1945'], ['geo.guerre-froide', 'Guerre froide et après']], GEO),
        ch('geo.puissances', 'Grandes puissances', [['geo.etats-unis', 'États-Unis'], ['geo.chine', 'Chine'], ['geo.russie', 'Russie'], ['geo.europe', 'Europe']], GEO),
        ch('geo.regions', 'Espaces régionaux', [['geo.afrique', 'Afrique'], ['geo.moyen-orient', 'Moyen-Orient'], ['geo.asie', 'Asie'], ['geo.amerique-latine', 'Amérique latine']], GEO),
        ch('geo.enjeux', 'Enjeux transversaux', [['geo.mondialisation', 'Mondialisation'], ['geo.ressources', 'Ressources stratégiques et énergie'], ['geo.conflits', 'Conflits et diplomatie'], ['geo.puissance', 'Rapports de puissance'], ['geo.commerce', 'Commerce international']], GEO),
      ],
    },
    {
      id: 'culture-financiere', name: 'Économie et culture financière (Banque de France)', color: '#1F5FA8', group: 'bdf',
      chapters: [
        ch('cf.banque-centrale', 'Banque centrale et politique monétaire', [['cf.banque-centrale', 'Rôle d’une banque centrale'], ['cf.bce', 'BCE et Eurosystème'], ['cf.politique-monetaire', 'Instruments de politique monétaire'], ['cf.inflation', 'Inflation et stabilité des prix'], ['cf.taux', 'Taux d’intérêt et transmission']], BDF),
        ch('cf.monnaie', 'Monnaie et banques', [['cf.monnaie', 'Monnaie et création monétaire'], ['cf.banques', 'Système bancaire et supervision'], ['cf.marches', 'Marchés financiers']], BDF),
        ch('cf.macro', 'Macroéconomie appliquée', [['cf.dette', 'Dette publique et marchés'], ['cf.international', 'Économie internationale'], ['cf.statistiques', 'Statistiques économiques']], BDF),
      ],
    },
    {
      id: 'etude-dossier', name: 'Étude de dossier', color: '#1F5FA8', group: 'bdf',
      chapters: [
        ch('ed.methode', 'Méthode', [['ed.epreuve', 'Comprendre l’épreuve'], ['ed.lecture', 'Lecture rapide et sélection des documents'], ['ed.plan', 'Construire une réponse structurée'], ['ed.redaction', 'Rédaction et gestion du temps']], BDF),
        ch('ed.donnees', 'Données', [['ed.tableaux', 'Lire un tableau'], ['ed.graphiques', 'Interpréter un graphique'], ['ed.statistiques', 'Indicateurs statistiques (évolutions, indices, moyennes)'], ['ed.comparaison', 'Croiser plusieurs documents']], BDF),
      ],
    },
    {
      id: 'aptitude', name: 'Tests d’aptitude', color: '#E6A14E', group: 'logique',
      chapters: [
        ch('apt.numerique', 'Raisonnement numérique', [['apt.calcul', 'Calcul mental'], ['apt.proportions', 'Pourcentages et proportions'], ['apt.suites', 'Suites numériques']], BDF),
        ch('apt.logique', 'Raisonnement logique et verbal', [['apt.deduction', 'Déductions'], ['apt.verbal', 'Raisonnement verbal et compréhension']], BDF),
        ch('apt.abstrait', 'Raisonnement abstrait', [['apt.formes', 'Suites de formes'], ['apt.matrices', 'Matrices']], BDF),
      ],
    },
    {
      id: 'darija', name: 'Darija marocain', color: '#C0392B', group: 'darija',
      chapters: [
        ch('dar.bases', 'Premiers échanges', [['dar.salutations', 'Salutations'], ['dar.presentations', 'Se présenter'], ['dar.prononciation', 'Prononciation et transcription'], ['dar.famille', 'La famille']], DAR),
        ch('dar.quotidien', 'Vie quotidienne', [['dar.nourriture', 'Nourriture et restaurant'], ['dar.achats', 'Achats et prix'], ['dar.deplacements', 'Déplacements'], ['dar.expressions', 'Expressions courantes']], DAR),
      ],
    },
    { id: 'revision', name: 'Révisions', color: '#8E7CC3', group: 'revision', chapters: [] },
    {
      id: 'ppse', name: 'Problèmes politiques, sociaux et environnementaux', color: '#DB2777', group: 'societe',
      chapters: [
        { id: 'ppse.frontieres', name: 'Thème 1 — Frontières', notions: [] },
        { id: 'ppse.organisations', name: 'Thème 2 — Limites des organisations administratives', notions: [] },
        { id: 'ppse.fortunes', name: 'Thème 3 — L’État, l’argent et les grandes fortunes', notions: [] },
        { id: 'ppse.argent-pouvoir', name: 'Thème 4 — L’argent et le pouvoir', notions: [] },
        { id: 'ppse.geopolitique', name: 'Thème 5 — Géopolitique mondiale', notions: [] },
        { id: 'ppse.travail', name: 'Thème 6 — Progrès technique et travail', notions: [] },
        { id: 'ppse.inegalites', name: 'Thème 7 — Les inégalités', notions: [] },
      ],
    },
    {
      id: 'gestion-publique', name: 'Gestion publique', color: '#D77878', group: 'finances',
      chapters: [
        { id: 'gp.territoires', name: 'Thème 1 — Le millefeuille territorial', notions: [] },
        { id: 'gp.cycles', name: 'Thème 2 — Les cycles budgétaires', notions: [] },
        { id: 'gp.ratios', name: 'Thème 3 — Les ratios financiers', notions: [] },
        { id: 'gp.ppi', name: 'Thème 4 — Le PPI', notions: [] },
      ],
    },
    {
      id: 'economie-politique', name: 'Économie politique (partiel)', color: '#5189D5', group: 'economie',
      chapters: [
        { id: 'ecop.fiches', name: 'Les 14 fiches du cours', notions: [] },
      ],
    },
    {
      id: 'culture-numerique', name: 'Culture numérique', color: '#0E9F8E', group: 'culture',
      chapters: [
        { id: 'cn.fiches', name: 'Les 12 fiches du cours', notions: [] },
      ],
    },
    {
      id: 'culture-administrative', name: 'Culture administrative générale', color: '#9673CE', group: 'droit',
      chapters: [
        { id: 'cag.discipline', name: 'Thème 1 — Sanctions disciplinaires', notions: [] },
        { id: 'cag.deconcentration', name: 'Thème 2 — Administrations déconcentrées', notions: [] },
        { id: 'cag.agriculture', name: 'Thème 3 — Agriculture', notions: [] },
        { id: 'cag.habitat', name: 'Thème 4 — Habitat et rénovation urbaine', notions: [] },
        { id: 'cag.agences', name: 'Thème 5 — Agences publiques', notions: [] },
        { id: 'cag.securite', name: 'Thème 6 — Sécurité intérieure', notions: [] },
      ],
    },
    {
      id: 'gpac', name: 'Grands problèmes administratifs contemporains', color: '#DB2777', group: 'societe',
      chapters: [{ id: 'gpac.axes', name: 'Six axes transversaux (programme détaillé non retrouvé)', notions: [] }],
    },
    {
      id: 'droit-des-contrats', name: 'Droit des contrats', color: '#9673CE', group: 'droit',
      chapters: [{ id: 'ctr.cours', name: 'Cours et dissertations', notions: [] }],
    },
  ],
  tracks: [
    {
      id: 'bdf', name: 'Parcours Banque de France', exam: 'bdf',
      categories: [
        { id: 'bdf-aptitude', name: 'Tests d’aptitude (18 h)', subject: 'aptitude', notions: ['apt.calcul', 'apt.proportions', 'apt.suites', 'apt.deduction', 'apt.verbal', 'apt.formes', 'apt.matrices'] },
        { id: 'bdf-dossier', name: 'Étude de dossier (48 h)', subject: 'etude-dossier', notions: ['ed.epreuve', 'ed.lecture', 'ed.plan', 'ed.redaction', 'ed.tableaux', 'ed.graphiques', 'ed.statistiques', 'ed.comparaison'] },
        { id: 'bdf-anglais', name: 'Anglais (24 h)', subject: 'anglais', notions: ['en.present-tenses', 'en.past-tenses', 'en.vocab-pro', 'en.vocab-banque', 'en.presse', 'en.toeic-part7'] },
        { id: 'bdf-eco', name: 'Économie et culture financière (8 h)', subject: 'culture-financiere', notions: ['cf.banque-centrale', 'cf.bce', 'cf.politique-monetaire', 'cf.inflation', 'cf.taux', 'cf.monnaie', 'cf.banques', 'cf.marches', 'cf.dette', 'cf.statistiques'] },
      ],
    },
    {
      id: 'tage-mage', name: 'Parcours TAGE MAGE', exam: 'tage-mage',
      categories: [
        { id: 'tm-calcul', name: 'Calcul', subject: 'mathematiques', notions: ['maths.fractions', 'maths.pourcentages', 'maths.proportions', 'maths.equations', 'maths.vitesses', 'maths.probabilites', 'cm.automatismes'] },
        { id: 'tm-cm', name: 'Conditions minimales', subject: 'mathematiques', notions: ['maths.conditions-minimales'] },
        { id: 'tm-comprehension', name: 'Compréhension de textes', subject: 'expression-francaise', notions: ['fr.comprehension'] },
        { id: 'tm-expression', name: 'Expression', subject: 'expression-francaise', notions: ['fr.accords', 'fr.homophones', 'fr.vocabulaire', 'fr.connecteurs'] },
        { id: 'tm-raisonnement', name: 'Raisonnement et argumentation', subject: 'logique', notions: ['log.argumentation', 'log.raisonnement'] },
        { id: 'tm-logique', name: 'Logique', subject: 'logique', notions: ['log.suites-arith', 'log.suites-geo', 'log.suites-mixtes', 'log.visuelle'] },
      ],
    },
    {
      id: 'iae-message', name: 'Parcours Score IAE Message', exam: 'score-iae',
      categories: [
        { id: 'iae-cg', name: 'Culture générale, économique et managériale', subject: 'culture-generale', notions: ['eco.pib', 'eco.croissance', 'cg.democratie', 'macro.bce', 'fe.bilan'] },
        { id: 'iae-francais', name: 'Compréhension et expression écrite en français', subject: 'expression-francaise', notions: ['fr.comprehension', 'fr.accords', 'fr.homophones', 'fr.vocabulaire', 'fr.connecteurs'] },
        { id: 'iae-raisonnement', name: 'Raisonnement logique et numérique', subject: 'logique', notions: ['log.suites-arith', 'log.suites-geo', 'log.raisonnement', 'maths.pourcentages', 'maths.proportions'] },
        { id: 'iae-anglais', name: 'Anglais', subject: 'anglais', notions: ['en.present-tenses', 'en.past-tenses', 'en.prepositions', 'en.vocab-pro', 'en.toeic-part7'] },
      ],
    },
    {
      id: 'toeic', name: 'Parcours TOEIC', exam: 'toeic',
      categories: [
        { id: 'toeic-l', name: 'Listening (photos, questions-réponses, conversations, exposés)', subject: 'anglais', notions: ['en.toeic-listening'] },
        { id: 'toeic-5', name: 'Partie 5 — phrases incomplètes', subject: 'anglais', notions: ['en.toeic-part5', 'en.present-tenses', 'en.past-tenses', 'en.prepositions'] },
        { id: 'toeic-6', name: 'Partie 6 — textes à compléter', subject: 'anglais', notions: ['en.toeic-part6'] },
        { id: 'toeic-7', name: 'Partie 7 — compréhension écrite', subject: 'anglais', notions: ['en.toeic-part7', 'en.vocab-pro'] },
      ],
    },
  ],
};

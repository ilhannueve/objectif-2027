import { session, page, h, p, ul, def, warn, method, ex, table, timeline, X, withPageChapters } from '../helpers';

const MASTER = (part: string) => ({ label: `Master de préparation aux partiels IPAG L3 SEM (6 décembre 2026), ${part} — document fourni`, kind: 'manuel' as const, verified: true });

/* ---------- Institutions administratives ---------- */
const instit = session({
  id: 'p-instit-admin',
  week: 2,
  day: 4,
  order: 2,
  optional: true,
  subject: 'institutions-administratives',
  title: 'Institutions administratives — organisation administrative française',
  summary: 'Centralisation, déconcentration, décentralisation ; administrations centrales ; conseil et contrôle ; préfet ; collectivités ; établissements publics.',
  durationMin: 34,
  status: 'verifie',
  exams: ['partiels', 'inet'],
  sources: [MASTER('partie VIII (support « LAP - Institutions administratives »)'), { label: 'Vie publique — Les collectivités territoriales et la décentralisation', url: 'https://www.vie-publique.fr/catalogue/23094-les-collectivites-territoriales-et-la-decentralisation', kind: 'institutionnel', verified: false }],
  pages: [
    page('ch1', 'Chapitre 1 — Centralisation, déconcentration, décentralisation', 'lesson', 10, [
      table(['Mode', 'Principe', 'Atout / limite'], [
        ['Centralisation', 'Décisions essentielles au niveau des autorités centrales', 'Unité, égalité, cohérence / décision éloignée du terrain, engorgement'],
        ['Déconcentration', 'Décisions réparties au sein de l’État (préfets, services déconcentrés), sous hiérarchie', 'Rapproche de l’usager / pas d’autonomie juridique locale'],
        ['Décentralisation', 'Compétences transférées à des personnes morales distinctes, organes élus, libre administration', 'Autonomie / respect de la loi, contrôle de légalité'],
      ], 'Trois modes d’organisation'),
      timeline([
        { date: '17 février 1800', label: 'Loi du 28 pluviôse an VIII : création des préfets' },
        { date: '5 avril 1884', label: 'Loi municipale : élection du maire par le conseil municipal' },
        { date: '1982', label: 'Lois Defferre : acte I, fin de la tutelle a priori, région collectivité territoriale' },
        { date: '28 mars 2003', label: 'Révision constitutionnelle : République décentralisée, autonomie financière' },
        { date: '13 août 2004', label: 'Nouveaux transferts de compétences' },
        { date: '7 août 2015', label: 'Loi NOTRe : réorganisation territoriale, intercommunalité' },
        { date: '21 février 2022', label: 'Loi 3DS : différenciation, décentralisation, déconcentration, simplification' },
      ], 'Repères historiques'),
      h('Testez-vous'),
      X.match('inst-m1', [], [['An VIII (1800)', 'Création des préfets'], ['1884', 'Loi municipale'], ['1982', 'Lois Defferre'], ['2015', 'Loi NOTRe'], ['2022', 'Loi 3DS']], 'Les grandes dates.'),
      X.order('inst-o1', [], 'Classez ces textes chronologiquement.', ['Loi du 28 pluviôse an VIII', 'Loi du 5 avril 1884', 'Lois Defferre', 'Révision constitutionnelle du 28 mars 2003', 'Loi NOTRe', 'Loi 3DS'], '1800, 1884, 1982, 2003, 2015, 2022.'),
      X.open('inst-r1', [], 'Quelle différence entre déconcentration et décentralisation ?', { kind: 'question', minutes: 10, modelAnswer: 'La déconcentration est une organisation interne de l’État : les préfets et services territoriaux agissent au nom de l’État, personne morale unique, dans une relation hiérarchique avec les autorités centrales. La décentralisation transfère des compétences à des personnes morales distinctes, notamment les collectivités territoriales, dirigées par des organes élus et bénéficiant du principe de libre administration consacré par l’article 72 de la Constitution. Dans le premier cas, l’autorité locale représente l’État ; dans le second, elle exerce une compétence propre au nom de la collectivité. Le contrôle de légalité du préfet ne constitue pas une tutelle générale.' }),
    ]),
    page('ch2', 'Chapitre 2 — Administrations centrales, conseil et contrôle', 'lesson', 9, [
      ul(
        'Président : pouvoirs administratifs et de nomination ; article 13 (décrets délibérés en Conseil des ministres, certaines nominations).',
        'Premier ministre : article 21, direction de l’action du Gouvernement et pouvoir réglementaire sous réserve de l’article 13.',
        'Ministres : dirigent leur administration ; pouvoir réglementaire d’organisation du service (CE, Jamart, 7 février 1936).',
        'Secrétariat général du Gouvernement : coordination de la procédure normative et des relations entre ministères.',
      ),
      table(['Organisme', 'Rôle'], [
        ['Conseil d’État', 'Conseiller du Gouvernement sur les projets de textes et juge suprême de l’ordre administratif'],
        ['CESE', 'Assemblée consultative représentant la société civile organisée'],
        ['Cour des comptes', 'Contrôle des comptes et de la gestion, certification des comptes de l’État, évaluation, information'],
        ['IGF, IGA, IGAS', 'Inspections générales : finances, administration, affaires sociales'],
      ], 'Conseil et contrôle'),
      h('Testez-vous'),
      X.mcq('inst-q2', [], 'Le pouvoir réglementaire des ministres pour organiser leur service a été reconnu par :', ['CE, Blanco', 'CE, Jamart, 7 février 1936', 'CE, Benjamin', 'TC, Bac d’Eloka'], 1, 'Jamart, 1936.'),
      X.match('inst-m2', [], [['Conseil d’État', 'Conseiller du Gouvernement et juge administratif suprême'], ['CESE', 'Assemblée consultative de la société civile'], ['Cour des comptes', 'Contrôle des comptes et évaluation'], ['IGF', 'Inspection générale des finances']], 'Les organismes.'),
    ]),
    page('ch3', 'Chapitre 3 — Préfet, collectivités et établissements publics', 'lesson', 9, [
      p(`Le **préfet** représente l’État et le Gouvernement : application des lois, ordre public, coordination des services. Réformes successives (RGPP, modernisation de l’action publique, plan Préfectures nouvelle génération, Action publique 2022…) : expliquer objectifs et effets plutôt que réciter des sigles.`),
      def('Article 72 de la Constitution', `Les collectivités s’administrent librement par des conseils élus, dans les conditions prévues par la loi ; pouvoir réglementaire pour leurs compétences ; le représentant de l’État est chargé des intérêts nationaux, du contrôle administratif et du respect des lois.`),
      def('Établissement public', `Personne morale de droit public spécialisée, rattachée à l’État ou à une collectivité ; autonomie administrative et financière dans les limites du principe de spécialité ; distinction EPA/EPIC selon l’activité et le régime.`),
      warn(`La libre administration n’est pas une souveraineté locale : le préfet exerce un contrôle de légalité et peut déférer un acte au juge administratif.`),
      h('Testez-vous'),
      X.tf('inst-tf3', [], 'Depuis 1982, le préfet peut annuler lui-même un acte d’une collectivité qu’il juge inopportun.', false, 'Il exerce un contrôle de légalité et saisit le juge (déféré) ; c’est le juge qui annule.'),
      X.open('inst-r3', [], 'Le préfet exerce-t-il une tutelle sur les collectivités ?', { kind: 'question', minutes: 8, modelAnswer: 'Depuis les lois de décentralisation de 1982, le préfet n’exerce plus une tutelle d’opportunité. Il représente l’État et exerce un contrôle de légalité : il vérifie que les actes locaux respectent les normes et compétences. S’il estime un acte illégal, il peut saisir le juge administratif par un déféré préfectoral. Le juge décide de l’annulation éventuelle. Cette organisation concilie libre administration, garantie par l’article 72, et respect de l’État de droit.' }),
    ]),
    page('redaction', 'À retenir', 'synthesis', 6, [
      X.card('inst-c1', [], 'Libre administration = souveraineté locale ?', 'Non : les collectivités s’administrent librement dans les conditions prévues par la loi, sous contrôle de légalité.'),
      X.card('inst-c2', [], 'Principe de spécialité ?', 'Un établissement public n’agit que dans le champ de la mission qui lui est confiée.'),
      X.card('inst-c3', [], 'Article 21 de la Constitution ?', 'Le Premier ministre dirige l’action du Gouvernement et exerce le pouvoir réglementaire sous réserve de l’article 13.'),
    ]),
  ],
});
export const pInstit = withPageChapters(instit, { redaction: 'À retenir — institutions administratives' });

/* ---------- Institutions politiques : Ve République ---------- */
const verep = session({
  id: 'p-ve-republique',
  week: 2,
  day: 4,
  order: 3,
  optional: true,
  subject: 'institutions-politiques',
  title: 'Institutions politiques — la Ve République (articles clés)',
  summary: 'Président, Gouvernement, Parlement, Conseil constitutionnel : les articles à connaître et les pièges.',
  durationMin: 23,
  status: 'verifie',
  exams: ['partiels', 'inet'],
  sources: [MASTER('partie IX (complément fondé sur la Constitution)'), { label: 'Constitution du 4 octobre 1958 — Légifrance', url: 'https://www.legifrance.gouv.fr/loda/texte_lc/LEGITEXT000006071194/', kind: 'officiel', verified: false }],
  pages: [
    page('ch1', 'Chapitre 1 — Constitution et Président de la République', 'lesson', 8, [
      p(`La Constitution du **4 octobre 1958** : régime parlementaire rationalisé, exécutif fort, mécanismes de stabilisation ; la pratique varie selon le fait majoritaire et les cohabitations. Complément de révision : le plan exact du cours n’a pas été retrouvé.`),
      table(['Article', 'Contenu'], [
        ['Art. 5', 'Respect de la Constitution, fonctionnement régulier des pouvoirs publics, continuité de l’État'],
        ['Art. 8', 'Nomme le Premier ministre ; fin de fonctions sur présentation de la démission du Gouvernement'],
        ['Art. 11', 'Référendum dans les domaines prévus'],
        ['Art. 12', 'Dissolution de l’Assemblée nationale après consultations'],
        ['Art. 13', 'Signe ordonnances et décrets délibérés en Conseil des ministres ; nominations'],
        ['Art. 16', 'Pouvoirs exceptionnels soumis à conditions'],
      ], 'Le Président'),
      X.match('verep-m1', [], [['Art. 8', 'Nomination du Premier ministre'], ['Art. 11', 'Référendum'], ['Art. 12', 'Dissolution'], ['Art. 16', 'Pouvoirs exceptionnels']], 'Les articles présidentiels.'),
    ]),
    page('ch2', 'Chapitre 2 — Gouvernement et Parlement', 'lesson', 9, [
      table(['Article', 'Contenu'], [
        ['Art. 20', 'Le Gouvernement détermine et conduit la politique de la Nation ; dispose de l’administration et de la force armée'],
        ['Art. 21', 'Le Premier ministre dirige l’action du Gouvernement, exécute les lois, pouvoir réglementaire sous réserve de l’art. 13'],
        ['Art. 22', 'Contreseing des actes du Premier ministre par les ministres chargés de leur exécution'],
        ['Art. 24', 'Le Parlement vote la loi, contrôle le Gouvernement, évalue les politiques publiques'],
        ['Art. 34 / 37', 'Domaine de la loi / domaine réglementaire'],
        ['Art. 38', 'Ordonnances sur habilitation du Parlement'],
        ['Art. 39 / 44', 'Initiative des lois / droit d’amendement'],
        ['Art. 49', 'Responsabilité du Gouvernement : question de confiance, motion de censure, engagement sur un texte'],
        ['Art. 50', 'Démission du Gouvernement après censure ou désapprobation'],
      ], 'Gouvernement et Parlement'),
      X.mcq('verep-q2', [], 'Le domaine réglementaire est défini par :', ['L’article 34', 'L’article 37', 'L’article 38', 'L’article 49'], 1, 'Art. 34 : loi ; art. 37 : règlement.', 1),
      X.fill('verep-f2', [], `Le Gouvernement détermine et conduit la politique de la Nation (art. [[20]]) ; le Premier ministre dirige son action (art. [[21]]) ; les ordonnances sur habilitation relèvent de l’art. [[38]].`, 'Partie IX.', 'Complétez'),
    ]),
    page('ch3', 'Chapitre 3 — Conseil constitutionnel et pièges', 'lesson', 6, [
      p(`Le **Conseil constitutionnel** contrôle la conformité des lois à la Constitution (articles 61 et 61-1). La **QPC** permet à un justiciable de soutenir qu’une disposition législative porte atteinte aux droits et libertés garantis par la Constitution, selon les conditions de filtrage.`),
      warn(`Ne pas confondre pouvoir réglementaire du Premier ministre (art. 21) et décrets délibérés en Conseil des ministres (art. 13). Le Gouvernement est responsable devant l’Assemblée nationale. L’article 49 al. 3 n’est pas un pouvoir général de légiférer sans Parlement : il engage la responsabilité du Gouvernement sur un texte.`),
      X.tf('verep-tf3', [], 'L’article 49 al. 3 permet au Gouvernement de légiférer sans aucun contrôle du Parlement.', false, 'Il engage sa responsabilité sur un texte ; une motion de censure reste possible.'),
      X.card('verep-c3', [], 'QPC (article 61-1) ?', 'Un justiciable soutient qu’une disposition législative porte atteinte aux droits et libertés garantis par la Constitution, selon les conditions de filtrage.'),
    ]),
  ],
});
export const pVeRep = withPageChapters(verep);

/* ---------- Activité et fonctionnement des administrations ---------- */
const activite = session({
  id: 'p-activite-admin',
  week: 2,
  day: 4,
  order: 4,
  optional: true,
  subject: 'droit-administratif',
  title: 'Activité et fonctionnement des administrations — jusqu’aux actes unilatéraux',
  summary: 'Pourquoi un droit administratif, sources de la légalité, circonstances exceptionnelles, service public, SPA/SPIC, police administrative, acte administratif unilatéral.',
  durationMin: 58,
  status: 'verifie',
  exams: ['partiels', 'inet'],
  sources: [MASTER('partie X (support « 06_activite_fonctionnement_administrations »)')],
  pages: [
    page('ch1', 'Chapitre 1 — Pourquoi un droit administratif ? Les sources de la légalité', 'lesson', 9, [
      p(`Le droit administratif organise l’action des administrations et le contrôle de leurs pouvoirs : intérêt général, mais respect de la légalité, des libertés et des droits ; prérogatives de puissance publique (décisions unilatérales). **Limite de programme : réviser jusqu’aux actes administratifs unilatéraux.**`),
      table(['Repère', 'Apport'], [
        ['Loi du 24 mai 1872', 'Justice déléguée : le Conseil d’État statue au nom du peuple français'],
        ['TC, Blanco, 8 février 1873', 'Autonomie de la responsabilité administrative, compétence du juge administratif'],
        ['CE, Cadot, 13 décembre 1889', 'Étape décisive dans l’abandon de la théorie du ministre-juge'],
      ], 'Les fondations'),
      ul(
        'Bloc de constitutionnalité : Constitution de 1958, DDHC 1789, Préambule de 1946, Charte de l’environnement 2004, principes reconnus par le Conseil constitutionnel.',
        'Traités et droit de l’Union : art. 55 (supériorité des traités sur les lois sous conditions) ; art. 88-1.',
        'Loi : domaine de l’article 34 ; règlement : article 37 ou application des lois.',
        'Principes généraux du droit : droits de la défense (CE, Aramu, 1945), égalité.',
      ),
      X.match('act-m1', [], [['Blanco (1873)', 'Responsabilité administrative autonome'], ['Cadot (1889)', 'Fin du ministre-juge'], ['Aramu (1945)', 'Droits de la défense, principe général du droit'], ['Loi du 24 mai 1872', 'Justice déléguée']], 'Les repères.'),
    ]),
    page('ch2', 'Chapitre 2 — La légalité en période de crise', 'lesson', 5, [
      p(`Les circonstances exceptionnelles peuvent adapter certaines règles sans faire disparaître l’État de droit ; le juge contrôle conditions, nécessité et proportionnalité. **CE, Heyriès, 1918** : théorie des circonstances exceptionnelles (continuité en temps de guerre). **CE, Dames Dol et Laurent, 1919** : adaptation des pouvoirs de police.`),
      X.tf('act-tf2', [], 'La théorie des circonstances exceptionnelles autorise une suspension générale et indéfinie de la légalité.', false, 'Le juge contrôle conditions, nécessité et proportionnalité.'),
    ]),
    page('ch3', 'Chapitre 3 — Le service public : identification, SPA/SPIC, principes', 'lesson', 11, [
      def('Service public', `Activité d’intérêt général assumée ou contrôlée par une personne publique ; une personne privée peut gérer un service public.`),
      table(['Arrêt', 'Apport'], [
        ['CE, Narcy, 1963', 'Faisceau d’indices : intérêt général, contrôle de l’administration, prérogatives de puissance publique'],
        ['CE, APREI, 2007', 'Mission de service public reconnue même sans prérogatives, selon l’intention de l’administration'],
        ['CE, Commune d’Aix-en-Provence, 2007', 'Service public confié à une personne privée'],
        ['TC, Bac d’Eloka, 1921', 'Reconnaissance des SPIC'],
      ], 'Jurisprudence'),
      table(['Question', 'SPA', 'SPIC'], [
        ['Usagers', 'En principe relations de droit public', 'En principe relations de droit privé'],
        ['Personnel', 'Agents publics en principe', 'Majoritairement de droit privé, avec exceptions'],
        ['Juge', 'Juge administratif', 'Juge judiciaire pour de nombreux litiges, avec exceptions'],
      ], 'SPA / SPIC (critères : objet, ressources, modalités de fonctionnement)'),
      p(`**Principes** : continuité ; égalité (différences possibles si situations différentes ou intérêt général en rapport avec l’objet) ; mutabilité / adaptabilité ; neutralité et laïcité. La **gratuité** n’est pas un principe général.`),
      X.mcq('act-q3', [], 'La catégorie des SPIC a été reconnue par :', ['CE, Narcy', 'TC, Bac d’Eloka, 1921', 'CE, Benjamin', 'TC, Blanco'], 1, 'Bac d’Eloka.'),
      X.tf('act-tf3', [], 'La gratuité est un principe général applicable à tous les services publics.', false, 'Certains services peuvent être payants.'),
    ]),
    page('ch4', 'Chapitre 4 — La police administrative', 'lesson', 11, [
      p(`La police administrative **prévient** les troubles à l’ordre public ; la police judiciaire constate les infractions. La qualification dépend de la **finalité** de l’opération. Ordre public : sécurité, tranquillité, salubrité ; **dignité humaine** (CE, Commune de Morsang-sur-Orge, 27 octobre 1995).`),
      table(['Arrêt', 'Apport'], [
        ['CE, Néris-les-Bains, 1902', 'L’autorité locale peut aggraver une mesure nationale si des circonstances locales le justifient'],
        ['CE, Labonne, 1919', 'Pouvoir de police générale nationale (Premier ministre)'],
        ['CE, Benjamin, 19 mai 1933', 'Mesure de police nécessaire et proportionnée'],
        ['CE, Morsang-sur-Orge, 1995', 'Dignité humaine, composante de l’ordre public'],
      ], 'Jurisprudence'),
      p(`**Autorités** : Premier ministre (police générale nationale), préfet, maire (police municipale, CGCT), polices spéciales. **Contrôle** : compétence, réalité du risque, adaptation, nécessité, proportionnalité ; une interdiction générale et absolue est suspecte si des mesures moins restrictives suffisent.`),
      X.match('act-m4', [], [['Benjamin', 'Proportionnalité de la mesure de police'], ['Labonne', 'Police générale nationale'], ['Morsang-sur-Orge', 'Dignité humaine'], ['Néris-les-Bains', 'Aggravation locale d’une mesure nationale']], 'Les arrêts de police.'),
      X.open('act-r4', [], 'Une mesure de police interdit toute manifestation dans une ville pour éviter des incidents possibles. Quels contrôles effectuer ?', { kind: 'question', minutes: 12, modelAnswer: 'Identifier l’autorité compétente et vérifier la réalité du risque pour l’ordre public. Rechercher si des mesures moins restrictives (encadrement, itinéraire, horaires, effectifs) suffisent. Selon CE, Benjamin, la mesure doit être nécessaire et proportionnée. Une interdiction générale et absolue est en principe disproportionnée si une mesure moins restrictive permet de prévenir le trouble.' }),
    ]),
    page('ch5', 'Chapitre 5 — L’acte administratif unilatéral', 'lesson', 14, [
      def('Acte administratif unilatéral (AAU)', `Manifestation de volonté d’une autorité administrative qui modifie l’ordonnancement juridique sans l’accord des destinataires ; réglementaire (général et impersonnel) ou individuel.`),
      ul(
        'Décision explicite ou implicite (silence de l’administration ; « silence vaut acceptation » connaît de nombreuses exceptions).',
        'Acte décisoire (peut faire grief) / non décisoire (avis, mesures préparatoires, actes confirmatifs, mesures d’ordre intérieur).',
        'Légalité : compétence, forme, procédure, motivation (CRPA L.211-2 et s.), contenu (normes supérieures, faits, qualification, détournement de pouvoir).',
        'Entrée en vigueur : publicité pour un règlement ; notification pour une décision individuelle.',
      ),
      table(['Notion', 'Effet'], [
        ['Retrait', 'Disparition rétroactive de l’acte'],
        ['Abrogation', 'Fin des effets pour l’avenir'],
        ['CRPA L.242-1', 'Décision créatrice de droits illégale : retrait ou abrogation dans les quatre mois suivant sa prise, sauf régimes particuliers'],
      ], 'Retrait et abrogation (CRPA L.240-1 et s. ; CE, Ternon, 2001 ; CE, Coulibaly, 2009)'),
      p(`**Exécution** : caractère exécutoire, mais exécution forcée matérielle strictement encadrée (TC, Société immobilière de Saint-Just, 1902). **TC, Bergoend, 2013** : définition resserrée de la voie de fait.`),
      X.fill('act-f5', [], `Le retrait fait disparaître l’acte de manière [[rétroactive|retroactive]] ; l’abrogation met fin à ses effets pour l’[[avenir]]. Une décision créatrice de droits illégale peut être retirée dans un délai de [[quatre|4]] mois.`, 'Partie X.10.', 'Complétez'),
      X.mcq('act-q5', [], 'Le délai de retrait d’une décision créatrice de droits illégale est prévu par :', ['CRPA L.211-2', 'CRPA L.242-1', 'CGCT', 'Constitution art. 37'], 1, 'Quatre mois suivant la prise de décision.'),
      X.open('act-r5', [], 'Qu’est-ce qu’un acte administratif unilatéral ?', { kind: 'question', minutes: 12, modelAnswer: 'L’acte administratif unilatéral est une manifestation de volonté d’une autorité administrative qui modifie l’ordonnancement juridique sans recueillir l’accord de ses destinataires. Il peut être réglementaire ou individuel. Il est soumis à des conditions de légalité : compétence de l’auteur, respect des formes et procédures, conformité du contenu aux normes supérieures et absence de détournement de pouvoir. Son entrée en vigueur suppose les formalités de publicité ou de notification prévues. Il bénéficie en principe du caractère exécutoire, mais l’exécution forcée matérielle est strictement encadrée. Enfin, son retrait ou son abrogation dépend notamment de son caractère créateur de droits et de sa légalité, selon le CRPA.' }),
    ]),
    page('redaction', 'Entraînement', 'open', 8, [
      X.open('act-r6', [], 'Quelle différence entre retrait et abrogation ?', { kind: 'question', minutes: 8, modelAnswer: 'Le retrait fait disparaître un acte de manière rétroactive : il est réputé n’avoir jamais existé. L’abrogation met fin à ses effets uniquement pour l’avenir. Ces mécanismes sont encadrés par le CRPA. Pour une décision individuelle créatrice de droits illégale, l’article L.242-1 prévoit en principe un délai de quatre mois à compter de la prise de décision, sous réserve des exceptions. Les règlements illégaux ou devenus illégaux doivent être abrogés dans les conditions prévues.' }),
      X.open('act-r7', [], 'Comment identifier un service public géré par une personne privée ?', { kind: 'question', minutes: 10 }),
    ]),
  ],
});
export const pActivite = withPageChapters(activite, { redaction: 'Entraînement — droit administratif' });

/* ---------- Droit des contrats ---------- */
const contrats = session({
  id: 'p-contrats',
  week: 2,
  day: 4,
  order: 5,
  optional: true,
  subject: 'droit-des-contrats',
  title: 'Droit des contrats — cours, dissertations et cas pratique',
  summary: 'Liberté contractuelle, force obligatoire, bonne foi, formation et validité, vices du consentement, clauses abusives, imprévision, inexécution et force majeure.',
  durationMin: 50,
  status: 'verifie',
  exams: ['partiels'],
  sources: [MASTER('partie XI'), { label: 'Code civil, le contrat — Légifrance', url: 'https://www.legifrance.gouv.fr/codes/id/LEGISCTA000032006712', kind: 'officiel', verified: false }],
  pages: [
    page('ch1', 'Chapitre 1 — Définition et principes', 'lesson', 7, [
      def('Contrat (art. 1101)', `Accord de volontés entre deux ou plusieurs personnes destiné à créer, modifier, transmettre ou éteindre des obligations.`),
      table(['Article', 'Principe'], [
        ['1102', 'Liberté contractuelle : contracter ou non, choisir son partenaire, déterminer contenu et forme, dans les limites de la loi et de l’ordre public'],
        ['1103', 'Force obligatoire : les contrats légalement formés tiennent lieu de loi à ceux qui les ont faits'],
        ['1104', 'Bonne foi : négociation, formation et exécution ; disposition d’ordre public'],
      ], 'Trois principes'),
      X.match('ctr-m1', [], [['Art. 1102', 'Liberté contractuelle'], ['Art. 1103', 'Force obligatoire'], ['Art. 1104', 'Bonne foi']], 'Les principes du Code civil.'),
    ]),
    page('ch2', 'Chapitre 2 — Négociations et formation', 'lesson', 8, [
      table(['Article', 'Contenu'], [
        ['1112', 'Négociations libres, mais déroulement et rupture conformes à la bonne foi'],
        ['1112-1', 'Devoir d’information déterminante ; ne porte pas sur l’estimation de la valeur de la prestation'],
        ['1112-2', 'Confidentialité des informations obtenues pendant les négociations'],
        ['1113 et s.', 'Rencontre de l’offre et de l’acceptation'],
        ['1123', 'Pacte de préférence : priorité si le promettant décide de contracter'],
        ['1124', 'Promesse unilatérale : droit d’option sur un contrat dont les éléments essentiels sont déterminés'],
      ], 'Formation du contrat'),
      X.mcq('ctr-q2', [], 'Le devoir d’information de l’article 1112-1 ne porte pas sur :', ['Une information déterminante', 'L’estimation de la valeur de la prestation', 'Les caractéristiques essentielles', 'Une information que l’autre ignore légitimement'], 1, 'Exclusion expresse.'),
      X.card('ctr-c2', [], 'Promesse unilatérale ou pacte de préférence ?', 'Promesse : droit d’option sur un contrat déterminé. Pacte : priorité si le promettant décide de contracter.'),
    ]),
    page('ch3', 'Chapitre 3 — Validité et vices du consentement', 'lesson', 9, [
      p(`**Art. 1128** : consentement des parties, capacité de contracter, contenu licite et certain.`),
      table(['Vice', 'Définition', 'Exemple'], [
        ['Erreur', 'Représentation inexacte sur une qualité essentielle', 'Acheter un objet en croyant qu’il est authentique'],
        ['Dol', 'Manœuvres, mensonges ou dissimulation intentionnelle d’une information déterminante', 'Vendeur qui cache un défaut essentiel'],
        ['Violence', 'Contrainte inspirant la crainte d’un mal considérable ; violence économique selon les conditions légales', 'Menace illégitime pour obtenir la signature'],
      ], 'Vices du consentement (art. 1130 et s.) — sanction : nullité relative'),
      X.match('ctr-m3', [], [['Erreur', 'Représentation inexacte'], ['Dol', 'Dissimulation intentionnelle'], ['Violence', 'Contrainte et crainte d’un mal considérable']], 'Les vices.'),
      X.fill('ctr-f3', [], `L’article 1128 exige le [[consentement]] des parties, leur [[capacité|capacite]] de contracter et un contenu licite et [[certain]].`, 'Partie XI.3.', 'Complétez'),
    ]),
    page('ch4', 'Chapitre 4 — Clauses abusives et exécution', 'lesson', 8, [
      p(`**Art. 1171** : dans un contrat d’adhésion, une clause non négociable, déterminée à l’avance, créant un **déséquilibre significatif** est **réputée non écrite** ; le contrat subsiste sans elle. Pas de contrôle sur l’objet principal ni sur l’adéquation du prix. Distinguer du droit de la consommation.`),
      table(['Article', 'Contenu'], [
        ['1193', 'Modification ou révocation par consentement mutuel ou causes légales'],
        ['1194', 'Le contrat oblige aux suites que lui donnent équité, usage ou loi'],
        ['1195', 'Imprévision : changement imprévisible rendant l’exécution excessivement onéreuse ; renégociation puis mécanismes prévus'],
      ], 'Effets'),
      X.tf('ctr-tf4', [], 'Une clause abusive au sens de l’article 1171 entraîne la nullité de tout le contrat.', false, 'Elle est réputée non écrite ; le contrat subsiste en principe.'),
    ]),
    page('ch5', 'Chapitre 5 — Inexécution et sanctions', 'lesson', 9, [
      p(`**Art. 1217** : refuser ou suspendre sa prestation, exécution forcée, réduction du prix, résolution, réparation ; sanctions compatibles cumulables.`),
      table(['Article', 'Contenu'], [
        ['1218', 'Force majeure : événement hors contrôle, imprévisible, effets inévitables, empêchant l’exécution'],
        ['1221', 'Exécution forcée en nature, sauf impossibilité ou disproportion manifeste'],
        ['1224', 'Résolution : clause résolutoire, notification ou décision de justice'],
        ['1231-1', 'Dommages-intérêts pour inexécution ou retard, sauf force majeure'],
      ], 'Les sanctions'),
      table(['Notions', 'Différence'], [
        ['Imprévision / force majeure', 'Exécution excessivement onéreuse mais possible / empêchement d’exécuter'],
        ['Nullité / résolution', 'Défaut de formation / sanction d’une inexécution'],
        ['Réduction du prix / dommages-intérêts', 'Ajuste le prix / répare un préjudice'],
      ], 'Distinctions à maîtriser'),
      X.match('ctr-m5', [], [['Imprévision', 'Art. 1195'], ['Force majeure', 'Art. 1218'], ['Résolution', 'Art. 1224'], ['Dommages-intérêts', 'Art. 1231-1']], 'Les articles de l’inexécution.'),
      X.open('ctr-r5', [], 'Une partie ne peut plus exécuter son obligation car le coût a fortement augmenté. Est-ce une force majeure ?', { kind: 'question', minutes: 10, modelAnswer: 'Pas nécessairement. Une hausse de coût rend éventuellement l’exécution plus onéreuse, mais ne l’empêche pas forcément. Examiner l’article 1195 sur l’imprévision si le changement était imprévisible, rend l’exécution excessivement onéreuse et si la partie n’avait pas accepté le risque. La force majeure de l’article 1218 suppose un empêchement d’exécuter.' }),
    ]),
    page('ch6', 'Chapitre 6 — Dissertations et cas pratique', 'open', 9, [
      method(`**La liberté contractuelle est-elle absolue ?** I. Elle fonde l’autonomie de la volonté (art. 1102). II. Elle est encadrée par l’ordre public et les protections (capacité, consentement, information, clauses abusives, bonne foi).\n\n**La force obligatoire connaît-elle des limites ?** I. Le contrat légalement formé s’impose (art. 1103). II. Correctifs : 1193, 1104, 1195, 1218, 1217.\n\n**La bonne foi est-elle un principe central ?** I. Elle irrigue négociation, formation et exécution (art. 1104). II. Elle ne permet pas de réécrire librement le contrat.`, 'Trois plans de dissertation'),
      ex(`Une entreprise signe un contrat d’adhésion contenant une clause imposée lui permettant de modifier seule les prestations et de limiter les recours du client ; une information déterminante a été dissimulée. **Méthode** : qualifier contrat d’adhésion ; art. 1171 et déséquilibre significatif ; caractère non négociable et prédéterminé ; devoir d’information (1112-1) ; caractère déterminant et conditions du vice ; distinguer clause réputée non écrite et nullité éventuelle.`, 'Cas pratique'),
      X.open('ctr-r6', [], 'Dissertation : la force obligatoire du contrat connaît-elle des limites ?', { kind: 'question', minutes: 60 }),
    ]),
  ],
});
export const pContrats = withPageChapters(contrats);

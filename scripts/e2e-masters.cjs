/**
 * Recette navigateur du lot 1A « Masters et IAE » (Chromium, émulation de largeurs — pas un appareil réel).
 * Usage : npm run build && npx vite preview --port 4173 &  puis  node scripts/e2e-masters.cjs
 * Les données utilisées ici sont fictives ou publiques ; rien de personnel.
 */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || '.';
const ok = (c, m) => { if (!c) throw new Error('ÉCHEC : ' + m); console.log('✓ ' + m); };

const FICTIVE = {
  id: 'ecole-test.parcours-test.ville-test.m2.initiale.2027',
  etablissement: { id: 'ecole-test', nom: 'École fictive (test)', type: null },
  parcours: { id: 'parcours-test', intitule: 'Parcours fictif de test au titre volontairement très long pour vérifier le retour à la ligne sur petit écran', mention: null },
  campus: { ville: 'Ville test', region: 'Région test' },
  anneeEntree: 'M2', niveauFinal: 'bac+5', diplome: { type: 'a-verifier', libelle: null }, voie: 'initiale', campagne: '2027', domaines: ['Test'],
  acces: { externe: 'inconnu', modalites: null, disciplinesAdmises: null, disciplinesNote: null, conditions: [] },
  alternance: {}, tests: [], portail: { nom: null, url: null, note: null }, lienCandidature: null,
  echeances: [{ id: 'cloture', type: 'cloture', libelle: null, date: '2027-04-10', dateFin: null, heure: null, precision: 'jour', statut: 'confirmee', sourceId: 'src' }],
  sources: [{ id: 'src', url: 'https://example.org/fiche', titre: 'Source fictive', consulteLe: '2026-12-20' }],
  verifieLe: '2026-12-20', statutFiche: 'a-completer', remarques: '<b>texte</b> affiché sans HTML',
};
const cat = (formations) => JSON.stringify({ format: 'cap-prepa.masters', version: 1, formations });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-20T09:00:00+01:00'));
  const errors = [];
  const foreign = [];
  p.on('pageerror', (e) => errors.push(e.message));
  ctx.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) foreign.push(r.url()); });

  // Accueil : bloc « Prochaines échéances » sans favori
  await p.goto(BASE);
  await p.waitForSelector('text=Prochaines échéances');
  ok(await p.locator('a:has-text("Explorer les masters")').count() > 0, 'Accueil : sans favori, invitation « Explorer les masters »');
  await p.locator('a:has-text("Explorer les masters")').first().click();
  await p.waitForSelector('h1:has-text("Masters et IAE")');
  ok(await p.locator('text=2 résultats sur 2 fiches').count() === 1, 'Liste : 2 fiches réelles affichées');

  // Recherche et filtres
  await p.fill('#masters-q', 'territorial');
  ok(await p.locator('text=1 résultat sur 2').count() === 1 && await p.locator('article:has-text("Management public territorial")').count() === 1, 'Recherche « territorial » → Montpellier');
  await p.fill('#masters-q', '');
  await p.click('button:has-text("M2 externes")');
  await p.click('button:has-text("En alternance")');
  await p.click('button:has-text("Occitanie")');
  ok(await p.locator('article').count() === 1 && await p.locator('article:has-text("Montpellier Management")').count() === 1, 'M2 externes + alternance + Occitanie → Montpellier seul (Toulouse non attribué)');
  await p.click('button:has-text("En alternance")');
  await p.click('button:has-text("M2 externes")');
  ok(await p.locator('article').count() === 2, 'Les valeurs inconnues restent visibles quand aucun filtre ne les exclut');
  await p.click('button[aria-pressed="false"]:has-text("Mes favoris")');
  ok(await p.locator('text=Aucune formation ne correspond').count() === 1, 'État vide avec favoris');
  await p.locator('main button:has-text("Effacer les filtres")').last().click();
  ok(await p.locator('article').count() === 2, 'Effacer les filtres en un geste');

  // Grand écran : liste + détail
  await p.click('article:has-text("Toulouse School of Management") h3 a');
  await p.waitForSelector('aside[aria-label="Détail de la formation"]');
  const aside = p.locator('aside[aria-label="Détail de la formation"]');
  ok(await aside.locator('text=Candidatures : à venir').count() > 0, 'Toulouse le 20 décembre 2026 : candidatures à venir');
  ok(await aside.locator('text=8 février 2027').count() > 0 && await aside.locator('text=23 mars 2027').count() > 0, 'Dates de Toulouse affichées sans heure inventée');
  ok(await aside.locator('a:has-text("Ouvrir la candidature")').count() === 0, 'Pas de bouton « Ouvrir la candidature » sans lien direct connu');
  ok(await aside.locator('a:has-text("Consulter la source officielle")').getAttribute('target') === '_blank', 'Source officielle : ouverture seulement sur action volontaire');
  await p.screenshot({ path: `${OUT}/e2e-masters-1440.png`, fullPage: false });

  // Profil M1 en cours puis validation simulée
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.selectOption('label:has-text("Plus haut niveau validé") select', 'bac+3');
  await p.selectOption('label:has-text("Année en cours") select', 'bac+4');
  await p.goto(BASE + '#/masters/fiche/' + encodeURIComponent('tsm.administration-des-entreprises.toulouse.m2.initiale.2027'));
  ok(await p.locator('text=Possible sous réserve').count() > 0 && await p.locator('text=/année en cours doit être validée/').count() > 0, 'M1 en cours : la condition de validation est mentionnée');
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.selectOption('label:has-text("Plus haut niveau validé") select', 'bac+4');
  await p.goto(BASE + '#/masters/fiche/' + encodeURIComponent('tsm.administration-des-entreprises.toulouse.m2.initiale.2027'));
  ok(await p.locator('text=Certification d’anglais valide, sauf dispense').count() > 0 && await p.locator('text=/240 ECTS ou équivalent.*remplie/').count() > 0, 'Après validation simulée : les autres conditions restent visibles');

  // Favori + persistance après rechargement
  await p.click('button:has-text("Ajouter à mes favoris")');
  await p.fill('textarea >> nth=0', 'Note locale de test');
  await p.waitForTimeout(400);
  await p.reload();
  await p.waitForSelector('button:has-text("Dans mes favoris")');
  ok(await p.locator('textarea').first().inputValue() === 'Note locale de test', 'Favori et note conservés après rechargement');

  // Accueil : échéance datée du favori
  await p.goto(BASE);
  await p.waitForSelector('text=Prochaines échéances');
  ok(await p.locator('text=/8 févr\\.? 2027/').count() > 0, 'Accueil : prochaine échéance du favori affichée');

  // Import d'une troisième fiche, réimport, modification, invalide, annulation
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.fill('label:has-text("Ou coller le JSON") textarea', cat([FICTIVE]));
  await p.click('button:has-text("Prévisualiser l’import")');
  await p.waitForSelector('text=Aperçu de l’import');
  await p.click('button:has-text("Annuler")');
  await p.goto(BASE + '#/masters');
  ok(await p.locator('article').count() === 2, 'Annulation : aucune modification');
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.fill('label:has-text("Ou coller le JSON") textarea', cat([FICTIVE]));
  await p.click('button:has-text("Prévisualiser l’import")');
  await p.click('button:has-text("Confirmer l’import")');
  await p.waitForSelector('text=/Import appliqué : 1 création/');
  await p.goto(BASE + '#/masters');
  ok(await p.locator('article').count() === 3, 'Troisième fiche ajoutée par import, sans modifier les composants');
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.fill('label:has-text("Ou coller le JSON") textarea', cat([FICTIVE]));
  await p.click('button:has-text("Prévisualiser l’import")');
  ok(await p.locator('text=/1\\s*fiche\\(s\\) identique/').count() === 1 && await p.locator('button:has-text("Confirmer l’import")').isDisabled(), 'Réimport : aucun doublon');
  await p.click('button:has-text("Annuler")');
  const moved = { ...FICTIVE, echeances: [{ ...FICTIVE.echeances[0], date: '2027-04-17' }] };
  await p.fill('label:has-text("Ou coller le JSON") textarea', cat([moved]));
  await p.click('button:has-text("Prévisualiser l’import")');
  ok(await p.locator('text=/1\\s*modification/').count() === 1, 'Modification de date détectée dans l’aperçu');
  await p.click('button:has-text("Confirmer l’import")');
  await p.goto(BASE + '#/masters?vue=dossiers');
  ok(await p.locator('text=Administration des entreprises').count() > 0, 'Favoris conservés après mise à jour du catalogue');
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.fill('label:has-text("Ou coller le JSON") textarea', cat([{ ...FICTIVE, sources: [{ ...FICTIVE.sources[0], url: 'javascript:alert(1)' }] }]));
  await p.click('button:has-text("Prévisualiser l’import")');
  ok(await p.locator('text=Import refusé : rien n’a été modifié.').count() === 1, 'Import invalide refusé (lien dangereux)');
  await p.click('[role="dialog"] button:has-text("Fermer")');

  // Sauvegarde puis restauration
  const dl = p.waitForEvent('download');
  await p.click('button:has-text("Sauvegarder mes données")');
  const file = await dl;
  const saved = await (await file.createReadStream()).toArray().then((chunks) => Buffer.concat(chunks).toString('utf8'));
  ok(JSON.parse(saved).format === 'cap-prepa.masters-perso', 'Sauvegarde personnelle téléchargée');
  await p.waitForTimeout(800); // laisse passer la sauvegarde différée de l'application
  await p.evaluate(() => new Promise((res) => { const r = indexedDB.open('objectif-2027', 1); r.onsuccess = () => { const tx = r.result.transaction('kv', 'readwrite'); tx.objectStore('kv').delete('masters:perso'); tx.oncomplete = res; }; }));
  await p.reload();
  await p.waitForSelector('h1:has-text("Masters et IAE")');
  await p.goto(BASE + '#/masters');
  ok(await p.locator('article').count() === 2, 'Données effacées (simulation)');
  await p.goto(BASE + '#/masters?vue=donnees');
  await p.setInputFiles('label:has-text("Restaurer une sauvegarde") input', { name: 'sauvegarde.json', mimeType: 'application/json', buffer: Buffer.from(saved) });
  await p.waitForSelector('text=Cette sauvegarde remplacera');
  await p.click('button:has-text("Remplacer par la sauvegarde")');
  await p.waitForSelector('text=Sauvegarde restaurée');
  await p.goto(BASE + '#/masters');
  ok(await p.locator('article').count() === 3, 'Restauration : fiche importée revenue');
  await p.goto(BASE + '#/masters?vue=dossiers');
  ok(await p.locator('text=Administration des entreprises').count() > 0, 'Restauration : favori revenu');

  // Comparaison
  await p.goto(BASE + '#/masters/fiche/' + encodeURIComponent(FICTIVE.id));
  await p.click('button:has-text("Ajouter à mes favoris")');
  ok(await p.locator('text=<b>texte</b> affiché sans HTML').count() === 1, 'Texte importé affiché sans exécuter de HTML');
  await p.goto(BASE + '#/masters?vue=dossiers');
  const boxes = p.locator('label:has-text("Comparer") input');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  ok(await p.locator('table th:has-text("Puis-je candidater ?")').count() === 1, 'Comparaison : tableau avec les mêmes critères');

  // Clavier : la recherche et les raccourcis sont atteignables
  await p.goto(BASE + '#/masters');
  await p.focus('#masters-q');
  await p.keyboard.type('toulouse');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  ok(await p.locator('button[aria-pressed="true"]:has-text("M2 externes")').count() === 1, 'Clavier : raccourci activable avec Tab puis Entrée');

  // Largeurs : aucun défilement horizontal
  for (const [w, h] of [[320, 700], [390, 844], [820, 1180], [1180, 820], [1440, 900]]) {
    await p.setViewportSize({ width: w, height: h });
    for (const route of ['#/masters', '#/masters?vue=calendrier', '#/masters?vue=dossiers', '#/masters?vue=donnees', '#/masters/fiche/' + encodeURIComponent(FICTIVE.id), '#/']) {
      await p.goto(BASE + route);
      await p.waitForTimeout(150);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(over <= 0, `${w}×${h} ${route} : pas de défilement horizontal`);
    }
    await p.goto(BASE + '#/masters');
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/e2e-masters-${w}.png` });
  }

  // Retour d'une fiche : filtres conservés (téléphone)
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(BASE + '#/masters?q=territorial');
  await p.click('article h3 a');
  await p.waitForSelector('text=Retour aux résultats');
  await p.click('text=Retour aux résultats');
  ok((await p.inputValue('#masters-q')) === 'territorial', 'Retour d’une fiche : recherche conservée');

  // Calendrier : dates à vérifier séparées
  await p.goto(BASE + '#/masters?vue=calendrier');
  await p.uncheck('label:has-text("Seulement mes favoris") input');
  ok(await p.locator('section:has(h2:has-text("Dates à vérifier")) >> text=Management public territorial').count() > 0, 'Calendrier : Montpellier dans « Dates à vérifier », sans compte à rebours');

  // Hors connexion après une première visite (service worker de l'application)
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.goto(BASE + '#/masters');
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('h1:has-text("Masters et IAE")', { timeout: 10000 });
  ok(await p.locator('article').count() === 3, 'Hors connexion : rechargement de Masters et IAE après une première visite');
  await ctx.setOffline(false);

  ok(foreign.length === 0, `Aucune requête vers un service tiers (${foreign.length})`);
  ok(errors.length === 0, `Aucune erreur JavaScript (${errors.join(' | ')})`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

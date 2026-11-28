/**
 * Scénario de bout en bout (navigateur réel). Usage :
 *   npm run build && npx vite preview --port 4173 &  puis  node scripts/e2e-smoke.cjs
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || '.';
const ok = (c, m) => { if (!c) throw new Error('ÉCHEC : ' + m); console.log('✓ ' + m); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE);
  await p.waitForSelector('text=Prochaine séance');
  ok(true, 'Accueil affiché');

  // Séance : ouverture, chronomètre, exercices
  await p.click('text=▶ Commencer');
  await p.waitForSelector('text=Pourquoi mesurer la richesse produite ?');
  await p.waitForTimeout(2500);
  const timerTxt = await p.locator('text=Séance').first().locator('xpath=..').innerText();
  ok(/0:0[1-9]|0:[1-5]\d/.test(timerTxt), 'Chronomètre de séance en marche (' + timerTxt.split('\n').join(' ') + ')');
  await p.click('button:has-text("☰")');
  await p.click('[role=dialog] >> text=QCM de vérification');
  await p.click('button:has-text("La production réalisée par les unités résidentes")');
  await p.click('button:has-text("Valider") >> nth=0');
  await p.waitForSelector('text=Bonne réponse');
  ok(true, 'QCM corrigé après tentative');
  // Solution non visible avant tentative
  const q2visible = await p.locator('text=Additionner les chiffres d’affaires reviendrait').count();
  ok(q2visible === 0, 'Corrigé masqué avant la tentative');

  // Demander à mon professeur
  await p.click('text=🎓 Demander à mon professeur >> nth=0');
  await p.fill('textarea[placeholder^="Ex. : je ne comprends pas"]', 'Je confonds résidence et nationalité');
  await p.click('text=📋 Copier le message');
  await p.waitForSelector('text=Copié !');
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  ok(clip.includes('Je confonds résidence et nationalité') && clip.includes('Matière'), 'Message professeur copié avec contexte');
  await p.keyboard.press('Escape');

  // Réponse ouverte enregistrée
  await p.click('button:has-text("☰")');
  await p.click('[role=dialog] >> text=Questions ouvertes');
  await p.fill('textarea >> nth=0', 'Le PIB ne mesure pas le bien-être car il ignore le travail domestique.');
  await p.click('text=Enregistrer ma réponse >> nth=0');
  await p.waitForSelector('text=Réponse enregistrée');
  ok(true, 'Réponse ouverte enregistrée sans notation automatique');

  // Fin de séance
  await p.click('button:has-text("☰")');
  await p.click('text=Terminer la séance maintenant');
  await p.click('text=Valider et terminer');
  await p.waitForSelector('text=Séance terminée');
  await p.click('text=📋 Faire analyser ma séance');
  const clip2 = await p.evaluate(() => navigator.clipboard.readText());
  ok(clip2.includes('Le PIB ne mesure pas le bien-être'), 'Export d’analyse contenant la réponse exacte');
  await p.click('text=Retour à l’accueil');

  // Persistance après rechargement
  await p.waitForTimeout(800);
  await p.reload();
  await p.waitForSelector('text=Séances terminées');
  const stat = await p.locator('text=Séances terminées').locator('xpath=..').innerText();
  ok(stat.includes('1/12'), 'Progression conservée après rechargement (' + stat.replace(/\n/g, ' ') + ')');
  await p.screenshot({ path: path.join(OUT, 'e2e-dashboard.png') });

  // Révisions programmées
  await p.goto(BASE + '#/revisions');
  await p.waitForSelector('text=Prochaines révisions');
  ok((await p.locator('text=Réviser maintenant').count()) > 0, 'Révisions espacées programmées');

  // Import d’un pack ChatGPT
  await p.goto(BASE + '#/professeur');
  const example = fs.readFileSync(path.join(__dirname, '..', 'chatgpt', 'CONTENT_EXAMPLE.json'), 'utf8');
  await p.fill('textarea[placeholder^=\'{"type"\']', example);
  await p.waitForSelector('text=pack(s) de cours valide(s)');
  await p.click('button:has-text("Importer") >> nth=0');
  await p.waitForSelector('text=Import terminé');
  ok(true, 'Import JSON d’un pack de cours');
  await p.goto(BASE + '#/parcours');
  ok((await p.locator('text=Exemple : l’inflation en 20 minutes').count()) === 1, 'Nouvelle séance visible dans le parcours');
  await p.goto(BASE + '#/');
  await p.waitForSelector('text=Séances terminées');
  ok((await p.locator('text=Séances terminées').locator('xpath=..').innerText()).includes('1/13'), 'Résultats conservés après import');

  // Export de sauvegarde
  await p.goto(BASE + '#/professeur');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Exporter une sauvegarde')]);
  const file = path.join(OUT, 'backup-test.json');
  await dl.saveAs(file);
  const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(backup.type === 'backup' && backup.progress.attempts.length >= 2 && backup.packs.length === 1, 'Sauvegarde complète exportée');

  // Chronos : temps enregistré
  await p.goto(BASE + '#/chronos');
  await p.waitForSelector('text=Journal et correction manuelle');
  ok((await p.locator('text=PIB, création de richesse').count()) > 0, 'Temps de séance enregistré dans le journal');

  // Hors connexion
  await p.goto(BASE);
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('text=Séances terminées', { timeout: 5000 });
  ok(true, 'Application rechargée hors connexion (service worker)');
  await ctx.setOffline(false);

  ok(errors.length === 0, 'Aucune erreur JavaScript (' + errors.join(' | ') + ')');
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

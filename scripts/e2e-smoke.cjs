/**
 * Scénario de bout en bout v0.2 (navigateur réel). Usage :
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
  const ctx = await b.newContext({ viewport: { width: 1180, height: 860 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => d.accept());

  // 1. Simuler une progression v0.1 existante, puis vérifier la migration sans perte
  await p.goto(BASE);
  await p.waitForTimeout(800);
  await p.evaluate(async () => {
    const now = Date.now();
    const v1 = {
      type: 'progress', schemaVersion: '1.0',
      settings: { theme: 'systeme', fontScale: 1, mode: 'normal', startDate: '2026-11-30', weeklyPlan: [[{ subject: 'economie', minutes: 60, label: 'Économie' }, { subject: 'logique', minutes: 30, label: 'TAGE MAGE' }], [{ subject: 'droit', minutes: 60, label: 'Droit public' }, { subject: 'anglais', minutes: 30, label: 'Anglais' }], [{ subject: 'finances', minutes: 60, label: 'Finances publiques' }, { subject: 'logique', minutes: 30, label: 'Logique et calcul' }], [{ subject: 'collectivites', minutes: 60, label: 'Collectivités territoriales' }, { subject: 'francais', minutes: 30, label: 'Score IAE Message' }], [{ subject: 'culture', minutes: 60, label: 'Culture générale' }, { subject: 'anglais', minutes: 30, label: 'Anglais' }], [{ subject: 'methodo', minutes: 60, label: 'Méthodologie' }, { subject: 'revision', minutes: 60, label: 'Révisions et exercices' }], []], autoStartTimer: true, pauseReminderMin: 50, includeSaturday: true },
      sessions: { 's01-lun-eco': { sessionId: 's01-lun-eco', status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: now - 2e8, completedAt: now - 2e8, completions: 1, prerequisiteOverride: false } },
      notions: {}, timeEntries: [{ id: 'old1', start: now - 2e8, end: now - 2e8 + 3600000, seconds: 3600, sessionId: 's01-lun-eco', pageId: 'intro', subject: 'macroeconomie', manual: false }],
      attempts: [], errors: [], applications: {}, calendarOverrides: [], rewards: [], lastLocation: null,
    };
    await new Promise((res, rej) => {
      const req = indexedDB.open('objectif-2027', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => { const tx = req.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v1, 'progress'); tx.oncomplete = res; tx.onerror = rej; };
      req.onerror = rej;
    });
  });
  await p.reload();
  await p.waitForSelector('text=Votre cahier a été mis à jour');
  ok(true, 'Migration v0.1 → v0.2 annoncée');
  await p.goto(BASE + '#/chronos');
  await p.waitForSelector('text=Journal et correction manuelle');
  ok((await p.locator('text=PIB, création de richesse').count()) > 0, 'Temps de travail v0.1 conservé après migration');
  await p.goto(BASE + '#/reglages');
  await p.waitForSelector('text=Sauvegardes automatiques');
  ok((await p.locator('text=Avant mise à jour des données').count()) > 0, 'Sauvegarde automatique créée avant la migration');

  // 2. Tableau de bord : partiels en tête, INET et BdF au même niveau
  await p.goto(BASE);
  await p.waitForSelector('text=Priorité absolue · partiels');
  ok((await p.locator('text=Administrateur territorial — INET').count()) > 0 && (await p.locator('text=Cadre — Banque de France').count()) > 0, 'Tableau de bord : partiels puis INET et Banque de France');
  await p.screenshot({ path: path.join(OUT, 'e2e-v2-dashboard.png') });

  // 3. Planning : charge irréaliste et proposition
  await p.goto(BASE + '#/partiels');
  await p.waitForSelector('text=Il manque');
  ok(true, 'Manque d’heures des partiels affiché');
  await p.locator('button:has-text("Appliquer cette option")').last().click();
  await p.waitForTimeout(500);
  ok((await p.locator('text=Il manque').count()) === 0, 'Réorganisation acceptée : volume entièrement planifié');
  await p.goto(BASE + '#/planning');
  await p.waitForSelector('text=Planning dynamique');
  await p.click('text=🕘 Historique');
  ok((await p.locator('text=Sans objectif').count()) + (await p.locator('text=INET').count()) > 0, 'Historique des séances affiché');

  // 4. Partiels : réviser maintenant (chronomètre imputé) et fiche de révision
  await p.goto(BASE + '#/partiels');
  await p.waitForSelector('text=Matières, dans l’ordre des examens');
  ok((await p.locator('text=Prochaine séance').count()) > 0 && (await p.locator('text=Planning jour par jour').count()) === 1, 'Planning des partiels : matières ordonnées, prochaines séances, jour par jour');
  await p.locator('button:has-text("Chapitres et séances")').first().click();
  await p.locator('textarea[placeholder^="Ex. :"]').first().fill('Ch. 1 Budget de l’État\nCh. 2 Dette');
  await p.waitForTimeout(300);
  ok((await p.locator('text=Ch. 1 Budget de l’État').count()) > 0, 'Chapitres du cours répartis dans les séances');
  await p.locator('button:has-text("Révision du cours")').first().click();
  ok((await p.locator('button:has-text("✓ Révision du cours")').count()) === 1, 'Fiche de révision cochée');
  await p.goto(BASE + '#/partiels');
  await p.locator('text=▶ Réviser maintenant').first().click();
  await p.waitForTimeout(1500);
  ok(/seance\/s01-mer-fp/.test(p.url()), 'Révision du partiel de finances publiques : ouverture du cours lié');

  // 5. Entraînement QCM avec points
  await p.goto(BASE + '#/entrainement');
  await p.click('text=▶ Lancer');
  await p.waitForSelector('text=Score :');
  const tf = p.locator('button:has-text("Vrai")').first();
  if (await tf.count()) await tf.click();
  else { await p.locator('[class*="border-2"] button').first().click(); await p.locator('button:has-text("Valider")').first().click(); }
  await p.waitForTimeout(400);
  ok(/Score : [\d,.]+ \/ \d+ pt · \d\/1 justes/.test(await p.locator('text=Score :').innerText()), 'Session de QCM : score et points mis à jour');
  await p.click('text=Terminer');

  // 6. Flashcards
  await p.click('text=🃏 Flashcards');
  await p.click('text=▶ Lancer une session');
  await p.locator('.flip-card').click();
  await p.click('text=🙂 Su');
  ok((await p.locator('text=restante').count()) > 0, 'Flashcard notée (répétition espacée)');

  // 7. Tests d’aptitude
  await p.goto(BASE + '#/aptitude');
  await p.click('text=Calcul mental express');
  await p.locator('main button:has-text("A")').nth(1).click().catch(() => {});
  await p.click('text=Terminer');
  await p.click('text=Fermer');
  await p.waitForSelector('text=Historique');
  ok((await p.locator('text=Calcul mental express').count()) >= 2, 'Test d’aptitude enregistré dans l’historique');

  // 8. Rédaction + correction
  await p.goto(BASE + '#/redactions');
  await p.click('text=+ Nouvelle rédaction');
  await p.fill('input[placeholder^="Ex. : QRC"]', 'QRC — Déficit et dette');
  await p.click('text=Créer et commencer');
  await p.fill('textarea[placeholder="Rédigez ici…"]', 'Le déficit est un flux annuel alors que la dette est un stock.');
  await p.waitForTimeout(1200);
  await p.click('text=📝 Saisir la correction');
  await p.fill('input[type=number][max="20"]', '14');
  await p.locator('[role=dialog] button:has-text("Enregistrer")').last().click();
  await p.waitForSelector('text=Correction — 14/20');
  ok(true, 'Rédaction sauvegardée et correction /20 enregistrée');

  // 9. Bibliothèque : import CSV et PDF
  await p.goto(BASE + '#/bibliotheque?tab=import');
  await p.click('text=Insérer le modèle');
  await p.click('main button:has-text("Importer")');
  await p.waitForSelector('text=2 élément(s) importé(s)');
  ok(true, 'Import CSV de QCM');
  await p.goto(BASE + '#/bibliotheque?tab=files');
  const pdf = path.join(OUT, 'test.pdf');
  fs.writeFileSync(pdf, '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
  await p.setInputFiles('input[type=file][accept*="pdf"]', pdf);
  await p.waitForSelector('text=test.pdf');
  ok(true, 'PDF ajouté à la bibliothèque');

  // 10. Darija : dialogue arabe
  await p.goto(BASE + '#/seance/dar-01?p=2');
  await p.waitForSelector('text=Première rencontre');
  ok((await p.locator('[dir=rtl]').count()) > 3, 'Leçon de darija : dialogues en arabe et transcription');

  // 11. Sauvegarde complète (bibliothèque et PDF inclus)
  await p.goto(BASE + '#/professeur');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Exporter une sauvegarde')]);
  const file = path.join(OUT, 'backup-v2.json');
  await dl.saveAs(file);
  const bk = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(bk.library.items.questions.length === 2 && Object.keys(bk.files).length === 1 && bk.progress.writings.length === 1 && bk.progress.goals.length > 10, 'Sauvegarde complète : progression, planning, rédactions, bibliothèque, PDF');

  // 12. Hors connexion
  await p.goto(BASE);
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('text=Priorité absolue · partiels', { timeout: 6000 });
  ok(true, 'Fonctionnement hors connexion');
  await ctx.setOffline(false);

  ok(errors.length === 0, 'Aucune erreur JavaScript (' + errors.join(' | ') + ')');
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

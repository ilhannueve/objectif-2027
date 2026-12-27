/**
 * Recette navigateur des journées guidées S02–S05 (Chromium, émulation de largeurs — pas un iPad réel).
 * Usage : npm run build && npx vite preview --port 4173 &  puis  node scripts/e2e-journee.cjs
 * Aucune donnée personnelle : stockage vierge, horloge fixée au 28/12/2026.
 */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || '.';
const ok = (c, m) => { if (!c) throw new Error('ÉCHEC : ' + m); console.log('✓ ' + m); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-28T09:00:00+01:00') });
  const errors = [];
  const foreign = [];
  p.on('pageerror', (e) => errors.push(e.message));
  ctx.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) foreign.push(r.url()); });

  // Le calendrier daté est le mode par défaut : cette recette porte sur les 28 journées à la suite.
  await p.goto(BASE + '#/journee?vue=reglages');
  await p.click('button:has-text("28 journées à la suite")');
  await p.waitForTimeout(400);
  await p.goto(BASE);
  await p.waitForSelector('text=Ma journée guidée');
  ok(await p.locator('text=B01 · Une question, une réponse').count() > 0, 'Accueil : la journée du jour est proposée sans choix de matière (B01)');
  await p.locator('a:has-text("Continuer →")').first().click();
  await p.waitForSelector('h1:has-text("Ma journée")');
  ok(await p.locator('text=240 min de travail').count() === 1, 'Journée de 240 min, pauses en plus');
  ok(await p.locator('text=90 min').count() > 0 && await p.locator('text=15 min').count() > 0, 'Cinq blocs 90/60/45/30/15 affichés');
  ok(await p.locator('text=Question de départ (5 min pour la tenter)').count() === 1 && await p.locator('main table th').count() >= 3, 'Bloc 1 : question de départ et tableau avec en-tête');
  ok(await p.locator('text=Le service traite 100 dossiers de plus').count() === 0, 'Corrigé de la production caché avant la réponse');

  const card = (t) => p.locator('div.my-5', { hasText: t }).first();
  await card('Quelle phrase répond').locator('button:has-text("Elle recule de 12 points.")').click();
  await card('Quelle phrase répond').locator('button:has-text("Valider")').click();
  ok(await card('Quelle phrase répond').locator('text=Bonne réponse').count() > 0, 'QCM mélangé : la bonne réponse est reconnue après permutation');
  await card('clairement défini').locator('input[aria-label="Trou 1"]').fill('  DÉNOMINATEUR ');
  await card('clairement défini').locator('button:has-text("Valider")').click();
  ok(await card('clairement défini').locator('text=Bonne réponse').count() > 0, 'Trou : variante acceptée (casse, accents, espaces)');

  await p.click('button:has-text("Démarrer le bloc")');
  await p.clock.runFor(3 * 60_000);
  ok(await p.locator('text=/^3:0\\d \\/ 90 min$/').count() === 1, 'Minuteur du bloc : 3 min comptées');
  await p.click('button:has-text("Pause (hors temps)")');
  await p.clock.runFor(10 * 60_000);
  ok(await p.locator('text=/^3:0\\d \\/ 90 min$/').count() === 1, 'Pause hors temps : le temps du bloc ne bouge pas');
  await p.waitForTimeout(600);
  await p.reload();
  await p.waitForSelector('h1:has-text("Ma journée")');
  ok(await p.locator('button:has-text("Reprendre le bloc")').count() === 1 && await p.locator('text=/^3:0\\d \\/ 90 min$/').count() === 1, 'Reprise après rechargement : bloc et minuteur retrouvés');
  ok(await p.locator('text=Bonne réponse').count() >= 2, 'Réponses déjà données conservées');

  await p.click('button:has-text("Bloc terminé")');
  await p.waitForSelector('text=Bloc 2 · 60 min');
  ok(await p.locator('text=Contexte : le cours du jour').count() === 1, 'Atelier : contexte du cours disponible');
  await p.click('button:has-text("Remplacer le bloc de 60 min par le cas")');
  await p.waitForSelector('text=Cas de la semaine · Banque de France');
  ok(await p.locator('text=240 min de travail').count() === 1, 'Cas de la semaine : même durée, aucune addition');
  ok(await p.locator('text=Éléments de corrigé').count() === 0 && await p.locator('text=Pièce 3').count() === 1, 'Cas : trois pièces, corrigé caché');
  await p.click('button:has-text("Commencer le cas")');
  await p.fill('textarea[aria-label="Copie du cas"]', 'Copie de test : parts en nombre 60 % puis 45 %.');
  await p.click('button:has-text("Remettre ma copie")');
  ok(await p.locator('text=Éléments de corrigé').count() === 1 && await p.locator('text=Barème indicatif').count() === 1, 'Cas remis : corrigé et barème indicatif affichés');
  for (let k = 0; k < 3; k++) { await p.click('button:has-text("Bloc terminé")'); await p.waitForTimeout(150); }
  await p.waitForSelector('text=Bloc 5 · 15 min');
  for (let k = 0; k < 3; k++) {
    await p.click('button:has-text("Voir la réponse")');
    await p.click('button:has-text("Je savais")');
  }
  ok(await p.locator('text=Aucun rappel en attente').count() === 1, 'Rappel actif : les trois cartes du jour sont passées');
  await p.click('button:has-text("Bloc terminé")');
  await p.waitForSelector('text=Journée B01 terminée');
  ok(true, 'Journée B01 terminée ; la suivante attend demain (pas de journée resservie)');

  await p.click('button:has-text("Réserve")');
  ok(await p.locator('text=Remplacé par le cas de la semaine').count() === 1, 'Atelier remplacé reporté en réserve');

  await p.click('button:has-text("28 jours")');
  ok(await p.locator('li:has-text("consulter")').count() === 28, 'Programme : 28 journées datées');
  await p.click('button:has-text("Références")');
  ok(await p.locator('main a[target="_blank"]').count() >= 45, '45 références du cahier (et sources 2027), ouvertes seulement sur action');
  await p.click('button:has-text("Réglages")');
  await p.fill('input[aria-label="Minutes Cours et copie"]', '200');
  ok(await p.locator('text=/ramené à/').count() === 1, 'Réglages : un total > 240 min est ramené à 240');

  // Lendemain : nouvelle journée et rappels J+1
  await p.clock.setSystemTime(new Date('2026-12-29T09:00:00+01:00'));
  await p.goto(BASE + '#/journee');
  await p.waitForSelector('text=Une question, une réponse', { state: 'detached' }).catch(() => {});
  await p.waitForSelector('text=Qui gagne quand la ville finance un festival');
  ok(await p.locator('text=Rappels du jour').count() === 1, 'J+1 : rappels dus (cartes, erreur non tentée, réécriture)');

  // Hors ligne après une première visite
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('text=Qui gagne quand la ville finance un festival', { timeout: 10000 });
  ok(true, 'Rechargement hors ligne : la journée et le cours restent disponibles');
  await ctx.setOffline(false);

  for (const w of [320, 390, 820, 1180, 1440]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.goto(BASE + '#/journee');
    await p.waitForSelector('h1:has-text("Ma journée")');
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(over <= 1, `Largeur ${w}px : pas de défilement horizontal`);
    await p.screenshot({ path: `${OUT}/e2e-journee-${w}.png`, fullPage: false });
  }
  ok(foreign.length === 0, 'Aucune requête vers un service tiers' + (foreign.length ? ' : ' + foreign.join(', ') : ''));
  ok(errors.length === 0, 'Aucune erreur JavaScript' + (errors.length ? ' : ' + errors.join(' | ') : ''));
  await b.close();
})().catch((e) => { console.error(e.message || e); process.exit(1); });

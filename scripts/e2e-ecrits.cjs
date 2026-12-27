/**
 * Recette navigateur du calendrier des écrits 2027 (Chromium, émulation de largeurs — pas un iPad ni un iPhone réels).
 * Usage : npm run build && npx vite preview --port 4173 &  puis  node scripts/e2e-ecrits.cjs
 * Stockage vierge, horloge fixée ; aucune donnée personnelle.
 */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.env.OUT || '.';
const ok = (c, m) => { if (!c) throw new Error('ÉCHEC : ' + m); console.log('✓ ' + m); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1180, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE).origin });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-27T10:00:00+01:00') });
  const errors = [];
  const foreign = [];
  p.on('pageerror', (e) => errors.push(e.message));
  ctx.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) foreign.push(r.url()); });
  const at = async (iso) => { await p.clock.setSystemTime(new Date(iso)); await p.goto(BASE + '#/journee'); await p.reload(); await p.waitForSelector('h1:has-text("Ma journée")'); };

  // Dimanche 27 décembre : rien à faire, aperçu du premier jour
  await p.goto(BASE);
  await p.waitForSelector('text=Ma journée · calendrier des écrits');
  ok(await p.locator('text=/Début le lundi 28 décembre/').count() === 1, 'Accueil : début du calendrier le lundi 28 décembre');
  await at('2026-12-27T10:00:00+01:00');
  ok(await p.locator('text=Le calendrier commence le lundi 28 décembre').count() === 1 && await p.locator('text=Aujourd’hui est un dimanche').count() === 1, 'Dimanche : journée libre, aperçu de la première journée');

  // Lundi 28 décembre
  await at('2026-12-28T09:00:00+01:00');
  ok(await p.locator('text=240 min de travail effectif').count() === 1, 'Journée de 240 min de travail effectif, pauses en plus');
  ok(await p.locator('ol >> text=/^20 min · Rappels/').count() === 1 && await p.locator('ol >> text=/^80 min · B01 · Du verbe à la preuve/').count() === 1, 'Blocs imposés par le calendrier : rappels 20 min puis B01 en 80 min');
  ok(await p.locator('text=/diagnostic de calcul et de compréhension/').count() === 1, 'Premier jour : diagnostic proposé dans le bloc de rappel');
  await p.click('ol >> text=/^80 min · B01/');
  ok(await p.locator('h3:has-text("Approfondissement · Du verbe à la preuve")').count() === 1 && await p.locator('h3:has-text("Exercice de méthode")').count() === 1 && await p.locator('h3:has-text("Tests")').count() === 1, 'Premier apprentissage : cours, tests, approfondissement et méthode');
  ok(await p.locator('text=Le brouillon à trois colonnes').count() >= 1, 'Ajout « detail » affiché (intertitre et développements)');

  await p.click('button:has-text("Démarrer le bloc")');
  await p.clock.runFor(4 * 60_000);
  ok(await p.locator('text=/^4:0\\d \\/ 80 min$/').count() === 1, 'Chronomètre : 4 min comptées');
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.clock.runFor(25 * 60_000);
  await p.waitForTimeout(500);
  await p.reload();
  await p.waitForSelector('h1:has-text("Ma journée")');
  await p.click('ol >> text=/^80 min · B01/');
  ok(await p.locator('text=/^4:0\\d \\/ 80 min$/').count() === 1 && await p.locator('button:has-text("Reprendre le bloc")').count() === 1, 'Mise en veille puis rechargement : le temps du bloc est conservé, la veille n’est pas comptée');
  await p.click('button:has-text("Bloc terminé")');
  await p.waitForTimeout(300);
  ok(await p.locator('ol li', { hasText: 'B01 · Du verbe' }).first().locator('text=fait').count() >= 1, 'Bloc terminé marqué « fait »');

  // Bloc 3 non fait → rattrapage demain
  await p.click('ol >> text=/^60 min · I01/');
  await p.click('button:has-text("Pas fait aujourd’hui")');
  await p.waitForTimeout(200);

  // Bloc 5 : sujet minuté, corrigé caché, discussion ChatGPT
  await p.click('ol >> text=/^35 min · B01/');
  ok(await p.locator('h3:has-text("Sujet original · 30 min")').count() === 1, 'Sujet original minuté');
  ok(await p.locator('text=Le volume clôturé augmente de 300').count() === 0, 'Corrigé pédagogique caché avant la réponse');
  ok(await p.locator('button:has-text("Discuter du chapitre avec ChatGPT")').count() === 1 && await p.locator('[data-testid=chat-discuss] button:has-text("Plus tard")').count() === 1, 'Après le sujet : « Discuter du chapitre avec ChatGPT » et « Plus tard »');
  await p.click('button:has-text("Discuter du chapitre avec ChatGPT")');
  const prompt = await p.inputValue('textarea[aria-label="Consigne à copier"]');
  ok(prompt.startsWith('Tu es mon professeur particulier') && !prompt.includes('Le volume clôturé augmente de 300'), 'Consigne prévisualisée, sans le corrigé');
  ok(!(await p.isChecked('[data-testid=chat-discuss] input[type=checkbox]')), 'Option « joindre une copie » décochée par défaut');
  const href = await p.getAttribute('a:has-text("Ouvrir ChatGPT")', 'href');
  ok(href === 'https://chatgpt.com/', 'Lien distinct vers https://chatgpt.com/ sans donnée dans l’adresse');
  await p.click('button:has-text("1 · Copier la consigne")');
  await p.waitForSelector('[role=status]', { timeout: 5000 }).catch(() => {});
  const stt = await p.locator('[role=status]').innerText().catch(() => '');
  ok(/Copié|Copie refusée/.test(stt), `Copie sur action explicite : « ${stt.slice(0, 30)}… » (texte sélectionné si le presse-papiers refuse)`);

  // Mardi 29 : démarches datées en tête, rattrapage affiché
  await at('2026-12-29T09:00:00+01:00');
  const ob = await p.locator('[data-testid=obligations]').count();
  ok(ob === 1, 'Démarche datée du jour affichée');
  const order = await p.evaluate(() => {
    const o = document.querySelector('[data-testid=obligations]');
    const day = [...document.querySelectorAll('div')].find((d) => d.textContent?.startsWith('Fondations'));
    return o && day ? !!(o.compareDocumentPosition(day) & Node.DOCUMENT_POSITION_FOLLOWING) : false;
  });
  ok(order, 'Les consignes datées s’affichent avant les activités');
  ok(await p.locator('text=/Parcours facultatif/').count() >= 1, 'ECRICOME facultatif : confirmation demandée, rien n’est choisi');
  ok(await p.locator('text=/Rattrapage du 2026-12-28/').count() >= 1, 'Bloc manqué réintroduit à la place d’un bloc moins prioritaire de même durée (arbitrage affiché)');
  ok(await p.locator('text=240 min de travail effectif').count() === 1, 'Rattrapage sans allonger la journée');

  // Dimanche 3 janvier
  await at('2027-01-03T09:00:00+01:00');
  ok(await p.locator('text=Dimanche libre').count() >= 1 && await p.locator('button:has-text("Démarrer le bloc")').count() === 0, 'Dimanche 3 janvier : libre, aucun rattrapage');

  // 20 mars
  await at('2027-03-20T09:00:00+01:00');
  ok(await p.locator('text=/Suivre la convocation/').count() === 1, '20 mars réservé (Banque de France)');
  await p.click('button:has-text("Pas inscrit")');
  await p.waitForSelector('text=/^180 min · Simulation Banque de France/');
  ok(await p.locator('text=/^40 min/').count() >= 1 && await p.locator('ol >> text=/^20 min · Rappels/').count() === 1, 'Non inscrit : simulation 180 min, analyse 40 min, rappels 20 min');

  // Échéances
  await p.click('button:has-text("Échéances")');
  ok(await p.locator('text=Mes parcours').count() === 1 && await p.locator('text=/Lyon • ouvrage et dates à vérifier/').count() === 1 && await p.locator('text=/à confirmer \\(non publié\\)/').count() >= 1, 'Échéances : parcours, dates officielles (Lyon non inventé)');
  await p.fill('input[aria-label="Date de convocation"]', '2027-06-22');
  await p.fill('input[aria-label="Intitulé de la convocation"]', 'Écrit INET');
  await p.click('button:has-text("Ajouter")');
  ok(await p.locator('text=Écrit INET').count() === 1, 'Convocation ajoutée manuellement');

  await p.click('button:has-text("Cas")');
  ok(await p.locator('text=Examen blanc').count() === 2, 'Deux examens blancs originaux disponibles');
  await p.click('button:has-text("Calendrier")');
  ok(await p.locator('text=/Capacité restante/').count() === 1 && await p.locator('text=/Lacunes de contenu/').count() === 1, 'Calendrier : capacité restante et lacunes de contenu');

  // Chapitre hors lot : consigne générée localement
  await p.goto(BASE + '#/seance/s01-lun-eco');
  await p.waitForSelector('text=Sommaire', { timeout: 5000 }).catch(() => {});
  const last = p.locator('button:has-text("Suivant →")');
  for (let k = 0; k < 20 && (await last.count()); k++) { await last.click(); await p.waitForTimeout(50); }
  ok(await p.locator('button:has-text("Discuter du chapitre avec ChatGPT")').count() === 1, 'Chapitre hors lot : discussion proposée à la fin');

  // Hors ligne après une première visite
  await p.clock.setSystemTime(new Date('2026-12-28T10:00:00+01:00'));
  await p.goto(BASE + '#/journee');
  await p.waitForTimeout(1500);
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForSelector('text=240 min de travail effectif', { timeout: 10000 });
  ok(true, 'Rechargement hors ligne : la journée et ses contenus restent disponibles');
  await ctx.setOffline(false);

  for (const w of [320, 390, 820, 1180, 1440]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.goto(BASE + '#/journee');
    await p.waitForSelector('h1:has-text("Ma journée")');
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(over <= 1, `Largeur ${w}px : pas de défilement horizontal`);
    await p.screenshot({ path: `${OUT}/e2e-ecrits-${w}.png`, fullPage: false });
  }
  ok(foreign.length === 0, 'Aucune requête vers un service tiers' + (foreign.length ? ' : ' + foreign.join(', ') : ''));
  ok(errors.length === 0, 'Aucune erreur JavaScript' + (errors.length ? ' : ' + errors.join(' | ') : ''));
  await b.close();
})().catch((e) => { console.error(e.message || e); process.exit(1); });

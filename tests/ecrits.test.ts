import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { adaptPack } from '../src/core/prepa';
import { enrichSessions, buildCalendrier, calendrierStats, CalendrierSchema, ENRICH_PAGE_IDS } from '../src/core/ecrits';
import {
  activityOf, basePlan, completeCalBlock, composeDay, isProtected, missedBlocks, remindersFor, startCalDay, contentGaps, repriseOf, annaleUsed,
  type ScoreCtx,
} from '../src/core/calendar';
import { addDay, blocksOf, emptyGuided, notSunday, answerReview, enroll } from '../src/core/guided';
import { chapterPrompt, anonymize, withCopy } from '../src/core/chatPrompt';
import { ContentPackSchema, ProgressSchema, BackupSchema, type Attempt, type Exercise, type GuidedState, type Progress } from '../src/core/schema';
import { emptyProgress } from '../src/core/defaults';
import { migrateProgress, DATA_VERSION } from '../src/core/goals';
import { liveSeconds } from '../src/core/time';

const raw = JSON.parse(readFileSync('content-src/ecrits2027/contenus.json', 'utf8'));
const { pack, programme } = adaptPack(JSON.parse(readFileSync('content-src/s02s05/pack.json', 'utf8')), JSON.parse(readFileSync('content-src/s02s05/reperes-officiels.json', 'utf8')));
const first = enrichSessions(pack.sessions, raw);
const second = enrichSessions(first.sessions, raw);
const cal = CalendrierSchema.parse(buildCalendrier(raw, first.sessions));
const built = JSON.parse(readFileSync('chatgpt/PREPA_CALENDRIER_2027.json', 'utf8'));
const exOf = (sessions: typeof pack.sessions) => sessions.flatMap((s) => s.pages.flatMap((p) => p.blocks.filter((b) => b.type === 'exercise').map((b) => (b as { exercise: Exercise }).exercise)));
const att = (exerciseId: string, correct: boolean | null, at = 1): Attempt => ({ id: exerciseId + Math.random(), exerciseId, sessionId: null, pageId: null, subject: null, notions: [], type: 'mcq', answer: 'ma réponse', correct, score: correct ? 1 : 0, at, context: 'seance' });
const ctxOf = (g: GuidedState, attempts: Attempt[] = []): ScoreCtx => ({ cal, prog: programme, g, attempts, visited: () => false });

describe('Écrits 2027 : import et enrichissement', () => {
  it('21 chapitres enrichis par rapprochement (titre, cours et parcours vérifiés), aucun cours créé', () => {
    expect(first.report.enriched).toHaveLength(21);
    expect(first.report.created).toEqual([]);
    expect(first.report.mismatches).toEqual([]);
  });

  it('deux imports successifs : contenu identique, aucun doublon de page ni d’exercice', () => {
    expect(JSON.stringify(second.sessions)).toBe(JSON.stringify(first.sessions));
    for (const s of second.sessions) expect(new Set(s.pages.map((p) => p.id)).size).toBe(s.pages.length);
    const ids = exOf(second.sessions).map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ContentPackSchema.safeParse({ ...pack, sessions: second.sessions }).success).toBe(true);
  });

  it('aucune perte : pages et exercices d’origine inchangés, ajouts à identifiants stables', () => {
    for (const s of pack.sessions) {
      const e = first.sessions.find((x) => x.id === s.id)!;
      for (const p of s.pages) expect(e.pages.find((x) => x.id === p.id)).toEqual(p);
    }
    const added = exOf(first.sessions).map((e) => e.id).filter((id) => /-v2$/.test(id));
    expect(added).toHaveLength(42);
    expect(added).toContain('CP27-B01-METH-v2');
    expect(added).toContain('CP27-B01-SUJ-v2');
    const b01 = first.sessions.find((s) => s.id === 'CP27-B01')!;
    expect(b01.pages.map((p) => p.id)).toEqual(['cours', 'tests', 'detail-v2', 'methode-v2', 'production', 'sujet-v2', 'atelier-1', 'atelier-2', 'variante', 'rappel']);
    expect(ENRICH_PAGE_IDS.every((id) => b01.pages.some((p) => p.id === id))).toBe(true);
  });

  it('base, tableau, exemple et QCM ne sont pas dupliqués ; QCM à index zéro avec explications appariées', () => {
    for (const [code, m] of Object.entries<any>(raw.modules)) {
      if (!m.parent) continue;
      const s = first.sessions.find((x) => x.id === m.parent)!;
      const paras = s.pages.find((p) => p.id === 'cours')!.blocks.filter((b) => b.type === 'paragraph').map((b: any) => b.text);
      expect(paras, code).toEqual(m.base);
      expect(s.pages.filter((p) => p.id === 'cours')).toHaveLength(1);
      for (const q of m.qcm) {
        expect(q.indexCorrect).toBeGreaterThanOrEqual(0);
        expect(q.indexCorrect).toBeLessThan(q.choix.length);
        expect(q.explications).toHaveLength(q.choix.length);
        const app = exOf([s]).find((e) => e.id === q.id) as Extract<Exercise, { type: 'mcq' }>;
        expect(app.options[app.correct[0]], q.id).toBe(q.choix[q.indexCorrect]);
        for (const ex of q.explications) expect(app.explanation).toContain(ex);
      }
    }
  });

  it('le corrigé du sujet reste caché (modèle de réponse) et n’entre jamais dans la consigne', () => {
    const s = first.sessions.find((x) => x.id === 'CP27-I01')!;
    const sujet = exOf([s]).find((e) => e.id === 'CP27-I01-SUJ-v2') as Extract<Exercise, { type: 'open' }>;
    expect(sujet.modelAnswer).toContain(raw.modules.I01.corrige);
    expect(sujet.prompt).not.toContain(raw.modules.I01.corrige);
  });

  it('deux examens blancs originaux, corrigé et barème séparés de la consigne', () => {
    expect(cal.blancs.map((b) => b.id)).toEqual(['CP27-X1', 'CP27-X2']);
    for (const b of cal.blancs) {
      expect(b.pieces.length).toBeGreaterThan(0);
      expect(b.question).not.toContain('points •');
      expect(b.bareme).toMatch(/Question 1 : \d+ points/);
    }
  });

  it('le fichier compilé correspond à l’adaptation', () => {
    expect(built).toEqual(JSON.parse(JSON.stringify(cal)));
  });
});

describe('Calendrier contraignant', () => {
  const st = calendrierStats(cal);
  it('175 jours : 149 journées de 240 min, 25 dimanches vides, le 20 mars seul jour réservé, 596 h', () => {
    expect(st.jours).toBe(175);
    expect(st.journees240).toBe(149);
    expect(st.dimanchesVides).toBe(25);
    expect(st.dimanches).toBe(25);
    expect(st.reserves).toEqual(['2027-03-20']);
    expect(st.heures).toBe(596);
  });

  it('dimanche libre sans séance ; rappels du dimanche reportés au lundi', () => {
    const g = emptyGuided();
    expect(basePlan(cal, g, '2027-01-03').blocks).toEqual([]);
    expect(notSunday('2027-01-03')).toBe('2027-01-04');
    const sat = enroll(g, 'CP27-B01-F1', 'CP27-B01', 'carte', '2027-01-02');
    expect(sat.reviews['CP27-B01-F1'].due).toBe('2027-01-04');
    const r = answerReview(sat, 'CP27-B01-F1', true, '2027-01-04');
    expect(r.reviews['CP27-B01-F1'].due).toBe('2027-01-06'); // J+3 depuis lundi (mercredi)
  });

  it('20 mars réservé à la Banque si inscrit ; sinon simulation 180 + analyse 40 + rappels 20', () => {
    const g = emptyGuided();
    expect(basePlan(cal, g, '2027-03-20').reserved).toMatch(/convocation/);
    expect(basePlan(cal, { ...g, parcours: { B: 'oui' } }, '2027-03-20').reserved).toMatch(/convocation/);
    const non = basePlan(cal, { ...g, parcours: { B: 'non' } }, '2027-03-20');
    expect(non.reserved).toBeNull();
    expect(non.blocks.map((b) => b.minutes)).toEqual([180, 40, 20]);
  });

  it('une convocation réserve le jour, sans séance ajoutée', () => {
    const g = { ...emptyGuided(), convocations: [{ id: 'c1', date: '2027-01-05', label: 'Écrit' }] };
    const p = basePlan(cal, g, '2027-01-05');
    expect(p.blocks).toEqual([]);
    expect(p.reserved).toMatch(/convocation/);
  });

  it('démarches datées : J−14, J−7, J−2, avancées au samedi si dimanche ; Lille rappelé au plus tard le vendredi 26', () => {
    const g = emptyGuided();
    const on = (d: string) => remindersFor(cal, g, d).map((r) => `${r.code}-${r.when}`);
    expect(on('2027-02-01')).toContain('B-14');
    expect(on('2027-02-08')).toContain('B-7');
    expect(on('2027-02-13')).toContain('B-2');
    expect(on('2027-03-26')).toContain('LI-2');
    expect(on('2027-03-13')).toContain('LI-14'); // 14 mars = dimanche → samedi 13
    expect(on('2027-03-20')).toContain('LI-7'); // 21 mars = dimanche → samedi 20
    expect(remindersFor(cal, { ...g, parcours: { B: 'non' } }, '2027-02-01').some((r) => r.code === 'B')).toBe(false);
    expect(remindersFor(cal, g, '2027-01-18').find((r) => r.code === 'ECR')?.optional).toBe(true);
  });

  it('les démarches sont prises sur le temps du bloc et retirées si le parcours est écarté', () => {
    const d = cal.days.find((x) => x.blocks.some((b) => b.formalite?.codes.includes('ECR')))!;
    const b = d.blocks.find((x) => x.formalite)!;
    expect(b.formalite!.text).toMatch(/^ECR •/);
    expect(b.text).not.toMatch(/temps restant/);
    expect(d.blocks.reduce((a, x) => a + x.minutes, 0)).toBe(240);
    const p = basePlan(cal, { ...emptyGuided(), parcours: { ECR: 'non' } }, d.date);
    expect(p.blocks.every((x) => !x.formalite)).toBe(true);
    expect(p.arbitrages.join(' ')).toMatch(/parcours écarté/);
    const lilleNon = basePlan(cal, { ...emptyGuided(), parcours: { LI: 'non' } }, cal.days.find((x) => x.blocks.some((y) => /^Lille •/.test(y.text)))!.date);
    expect(lilleNon.blocks.some((y) => /^Lille •/.test(y.text))).toBe(false);
  });

  it('les blocs protégés ne sont jamais remplacés ; un rattrapage par jour au plus, de même durée et plus prioritaire', () => {
    let g = startCalDay(emptyGuided(), composeDay(ctxOf(emptyGuided()), '2026-12-28'), '2026-12-28');
    expect(g.settings.calStart).toBe('2026-12-28');
    // 28/12 : rien fait. Le 29/12, au plus un bloc remplacé.
    const p = composeDay(ctxOf(g), '2026-12-29');
    const base = basePlan(cal, g, '2026-12-29');
    const changed = p.blocks.filter((b, i) => b !== base.blocks[i] && JSON.stringify(b) !== JSON.stringify(base.blocks[i]));
    expect(changed.length).toBeLessThanOrEqual(1);
    expect(p.blocks.reduce((a, b) => a + b.minutes, 0)).toBe(240);
    p.blocks.forEach((b, i) => {
      if (b.origin) {
        expect(isProtected(base.blocks[i])).toBe(false);
        expect(b.minutes).toBe(base.blocks[i].minutes);
        expect(p.arbitrages.join(' ')).toMatch(/Rattrapage du 2026-12-28/);
      }
    });
    expect(p.blocks[0].kind).toBe('rappel');
    expect(p.blocks[1].text).toBe(base.blocks[1].text); // premier apprentissage jamais déplacé
    // Une journée commencée garde sa composition.
    g = startCalDay(g, p, '2026-12-29');
    expect(composeDay(ctxOf(g), '2026-12-29').blocks).toEqual(p.blocks);
  });

  it('un démarrage tardif ne crée aucune dette ; « pas fait » laisse le bloc manqué', () => {
    const late = { ...emptyGuided(), settings: { ...emptyGuided().settings, calStart: '2027-01-11' } };
    expect(missedBlocks(cal, late, '2027-01-11')).toEqual([]);
    const p = composeDay(ctxOf(late), '2027-01-11');
    expect(p.blocks.every((b) => !b.origin)).toBe(true);
    let g = startCalDay(emptyGuided(), p, '2027-01-11');
    g = completeCalBlock(g, { cal, prog: programme, attempts: [] }, p, 2, '2027-01-11', true);
    expect(g.cal['2027-01-11'].done).not.toContain(2);
    expect(missedBlocks(cal, g, '2027-01-12').some((m) => m.date === '2027-01-11' && m.index === 2)).toBe(true);
    g = completeCalBlock(g, { cal, prog: programme, attempts: [] }, p, 1, '2027-01-11');
    expect(missedBlocks(cal, g, '2027-01-12').some((m) => m.index === 1 && m.date === '2027-01-11')).toBe(false);
  });

  it('premier apprentissage terminé : erreurs et cartes du chapitre programmées à J+1', () => {
    const p = composeDay(ctxOf(emptyGuided()), '2026-12-28');
    const i = p.blocks.findIndex((b) => activityOf(b.text).firstLearning);
    expect(p.blocks[i].key).toBe('B01');
    const g = completeCalBlock(startCalDay(emptyGuided(), p, '2026-12-28'), { cal, prog: programme, attempts: [att('CP27-B01-E1', true), att('CP27-B01-E2', false)] }, p, i, '2026-12-28');
    expect(g.reviews['CP27-B01-E2'].due).toBe('2026-12-29');
    expect(g.reviews['CP27-B01-E1']).toBeUndefined();
    expect(['CP27-B01-F1', 'CP27-B01-F2', 'CP27-B01-F3'].every((id) => g.reviews[id]?.kind === 'carte')).toBe(true);
    const j = p.blocks.findIndex((b) => activityOf(b.text).sujet);
    const g2 = completeCalBlock(g, { cal, prog: programme, attempts: [] }, p, j, '2026-12-28');
    expect(g2.reviews['CP27-B01-SUJ-v2'].kind).toBe('reecriture'); // pas de grille → réécriture à J+1
  });

  it('un sujet déjà traité est présenté comme une reprise ; une annale notée deux fois est signalée', () => {
    const b = { minutes: 35, key: 'B01', kind: 'module' as const, text: 'Sujet minuté, correction puis discussion', formalite: null, origin: null, note: '' };
    expect(repriseOf(emptyGuided(), cal, [], b, '2027-01-05')).toBeNull();
    expect(repriseOf(emptyGuided(), cal, [att('CP27-B01-SUJ-v2', null, Date.UTC(2026, 11, 28))], b, '2027-01-05')).toMatch(/Reprise/);
    const g = { ...emptyGuided(), annalesUsed: [{ epreuve: 'Économie', ref: '2024 externe', date: '2027-04-20' }] };
    expect(annaleUsed(g, 'Économie', ' 2024  Externe')).toBe(true);
    expect(contentGaps(cal, g, '2027-01-04').join(' ')).toMatch(/Lyon/);
  });

  it('lecture de Lyon répartie sur les jours actifs, à la place d’un bloc secondaire (arbitrage affiché)', () => {
    const g = { ...emptyGuided(), lyon: { date: '2027-02-20', livre: 'Ouvrage officiel' } };
    const p = composeDay(ctxOf(g), '2027-02-01');
    const l = p.blocks.find((b) => b.kind === 'lecture');
    expect(l?.text).toMatch(/Ouvrage officiel » · partie 1\//);
    expect(p.arbitrages.join(' ')).toMatch(/Lecture Lyon/);
    expect(p.blocks.reduce((a, b) => a + b.minutes, 0)).toBe(240);
  });
});

describe('Voies retirées, ChatGPT, sauvegarde, chronomètre', () => {
  it('ateliers des anciennes semaines : voies retirées et oraux filtrés', () => {
    const i02 = programme.days.find((d) => d.code === 'I02')!;
    const i04 = programme.days.find((d) => d.code === 'I04')!;
    expect(blocksOf(i02, emptyGuided(), programme).some((b) => b.filtered === 'retire')).toBe(true);
    expect(blocksOf(i04, emptyGuided(), programme).some((b) => b.filtered === 'retire')).toBe(true);
    const orals = programme.days.flatMap((d) => blocksOf(d, emptyGuided(), programme)).filter((b) => b.filtered === 'oral');
    expect(orals.length).toBe(3);
  });

  it('consigne locale pour un chapitre hors lot : titre, cours, sujet et sources, jamais le corrigé', () => {
    const s = first.sessions.find((x) => x.id === 'CP27-P01') || pack.sessions.find((x) => !cal.modules[x.id.slice(5)])!;
    const t = chapterPrompt(s);
    expect(t).toMatch(/^Tu es mon professeur particulier/);
    expect(t).toMatch(/une seule question/);
    for (const e of exOf([s])) if (e.type === 'open' && e.modelAnswer) expect(t).not.toContain(e.modelAnswer.slice(0, 60));
  });

  it('copie jointe seulement sur demande, anonymisée', () => {
    expect(anonymize('écris à ana.b@mail.fr ou 06 12 34 56 78, voir https://x.fr/a')).toBe('écris à [e-mail masqué] ou [téléphone masqué], voir [lien masqué]');
    expect(withCopy('P', '')).toBe('P');
    expect(withCopy('P', 'Ma copie')).toMatch(/^P\nMa tentative à examiner/);
  });

  it('sauvegarde puis restauration : calendrier, confirmations, convocations et annales conservés', () => {
    let g = startCalDay(emptyGuided(), composeDay(ctxOf(emptyGuided()), '2026-12-28'), '2026-12-28');
    g = { ...g, parcours: { B: 'oui', ECR: 'non' }, convocations: [{ id: 'c', date: '2027-06-21', label: 'INET' }], annalesUsed: [{ epreuve: 'Droit public', ref: '2025', date: '2027-04-21' }], lyon: { date: null, livre: '' } };
    const p: Progress = { ...emptyProgress(), guided: g };
    const backup = { type: 'backup', schemaVersion: '1.1', exportedAt: '2026-12-28T10:00:00Z', app: 'objectif-2027', progress: p, packs: [], files: {} };
    expect(BackupSchema.parse(JSON.parse(JSON.stringify(backup))).progress.guided).toEqual(g);
  });

  it('migration v8 → v9 sans perte ; voies retirées sorties du libellé ; ancienne sauvegarde sans calendrier restaurée', () => {
    const p8 = ProgressSchema.parse({ ...emptyProgress(), dataVersion: 8, attempts: [att('s01-x', true)] });
    p8.goals = p8.goals.map((x) => (x.id === 'autres-voies' ? { ...x, name: 'Autres voies — écoles, IAE, IRA, DGFiP, INSP' } : x));
    const { progress, notes } = migrateProgress(p8);
    expect(progress.dataVersion).toBe(DATA_VERSION);
    expect(progress.attempts).toEqual(p8.attempts);
    expect(progress.goals.find((x) => x.id === 'autres-voies')!.name).not.toMatch(/IRA|DGFiP|INSP/);
    expect(notes.join(' ')).toMatch(/Calendrier des écrits/);
    const old = JSON.parse(JSON.stringify(emptyProgress()));
    delete old.guided.cal;
    delete old.guided.parcours;
    const r = ProgressSchema.parse(old);
    expect(r.guided.cal).toEqual({});
    expect(r.guided.settings.engine).toBe('calendrier');
  });

  it('le chronomètre se calcule sur l’horloge : une mise en veille de 25 min ne perd pas le temps du segment', () => {
    const t0 = Date.UTC(2026, 11, 28, 9);
    expect(liveSeconds({ sessionId: 'CAL-2026-12-28', pageId: 'b1', subject: 'x', goal: 'y', activity: 'exercices', segmentStart: t0, status: 'en-cours' } as any, t0 + 25 * 60_000)).toBe(1500);
  });

  it('les révisions espacées reviennent à J+1, J+3, J+7, J+14 et J+30 (jours civils)', () => {
    let g = enroll(emptyGuided(), 'CP27-I01-F1', 'CP27-I01', 'carte', '2027-01-04');
    const seen: string[] = [g.reviews['CP27-I01-F1'].due];
    for (let k = 0; k < 4; k++) {
      g = answerReview(g, 'CP27-I01-F1', true, g.reviews['CP27-I01-F1'].due);
      seen.push(g.reviews['CP27-I01-F1'].due);
    }
    expect(seen).toEqual(['2027-01-05', '2027-01-07', addDay('2027-01-04', 7), notSunday(addDay('2027-01-04', 14)), notSunday(addDay('2027-01-04', 30))]);
  });
});

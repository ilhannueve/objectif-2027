import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { adaptPack, EXPECTED, simulateImport, integratePack, ProgrammeSchema } from '../src/core/prepa';
import { grade, normalize } from '../src/core/grading';
import {
  answerReview, blocksOf, canSwap, completeBlock, courseState, dayTotal, emptyGuided, normalizeMinutes, postpone, projection,
  recallQueue, setMinutes, setSelfEval, startDay, swapCase, todayOf, undoSwap, week1End, addDay, MAX_DAY_MIN,
} from '../src/core/guided';
import { ContentPackSchema, ProgressSchema, BackupSchema, type Attempt, type Progress, type Exercise } from '../src/core/schema';
import { emptyProgress } from '../src/core/defaults';
import { migrateProgress } from '../src/core/goals';
import { resolveSessions, checkPackIntegrity } from '../src/core/merge';

const raw = JSON.parse(readFileSync('content-src/s02s05/pack.json', 'utf8'));
const rep = JSON.parse(readFileSync('content-src/s02s05/reperes-officiels.json', 'utf8'));
const { pack, programme, counts } = adaptPack(raw, rep);
const week01 = ContentPackSchema.parse(JSON.parse(readFileSync('chatgpt/WEEK_01.json', 'utf8')));
const socle = ContentPackSchema.parse(JSON.parse(readFileSync('chatgpt/SOCLE_2027.json', 'utf8')));
const exercises = pack.sessions.flatMap((s) => s.pages.flatMap((p) => p.blocks.filter((b) => b.type === 'exercise').map((b) => (b as { exercise: Exercise }).exercise)));
const att = (exerciseId: string, correct: boolean | null): Attempt => ({ id: exerciseId + Math.random(), exerciseId, sessionId: null, pageId: null, subject: null, notions: [], type: 'mcq', answer: null, correct, score: correct ? 1 : 0, at: 1, context: 'seance' });
const D0 = '2026-12-28';

describe('Pack S02–S05 : comptes et format', () => {
  it('contient exactement les contenus attendus', () => {
    expect(counts).toEqual(EXPECTED);
    expect(pack.sessions).toHaveLength(28);
    const by = (t: string) => exercises.filter((e) => e.type === t).length;
    expect(by('mcq')).toBe(56);
    expect(by('fill')).toBe(28);
    expect(by('flashcard')).toBe(84);
    expect(by('open')).toBe(28 + 56 + 28); // productions + ateliers + variantes
    expect(programme.cases).toHaveLength(4);
    expect(programme.sources).toHaveLength(45);
    expect(ProgrammeSchema.safeParse(programme).success).toBe(true);
    expect(ContentPackSchema.safeParse(pack).success).toBe(true);
    expect(checkPackIntegrity(pack)).toEqual([]);
  });

  it('identifiants uniques et stables (CP27-), un seul lot importé', () => {
    const ids = new Set(exercises.map((e) => e.id));
    expect(ids.size).toBe(exercises.length); // aucun doublon
    expect([...ids].every((id) => id.startsWith('CP27-'))).toBe(true);
  });

  it('chaque journée : cours, tableau avec en-tête, sources, 7 exercices, 3 cartes, 5 blocs de 90/60/45/30/15', () => {
    for (const s of pack.sessions) {
      const cours = s.pages.find((p) => p.id === 'cours')!;
      const table = cours.blocks.find((b) => b.type === 'table') as { headers: string[]; rows: string[][] };
      expect(table.headers.length).toBeGreaterThan(1);
      expect(table.rows.length).toBeGreaterThan(0);
      expect(s.sources.length).toBeGreaterThan(0);
      expect(s.sources.every((x) => x.url && !x.verified)).toBe(true);
      expect(s.durationMin).toBe(240);
    }
    for (const d of programme.days) expect(d.blocks.map((b) => b.minutes)).toEqual([90, 60, 45, 30, 15]);
    expect(programme.days.map((d) => d.code).slice(0, 3)).toEqual(['B01', 'I01', 'B02']);
  });

  it('S03 renvoie à S01 (lien de contexte conservé)', () => {
    expect(programme.days.find((d) => d.code === 'S03')!.refs).toContain('S01');
  });

  it('QCM : une seule bonne réponse, mélange sans perte, explication appariée', () => {
    for (const j of raw.journees)
      for (const e of j.exercices.filter((x: { type: string }) => x.type === 'qcm')) {
        const m = exercises.find((x) => x.id === e.id) as Extract<Exercise, { type: 'mcq' }>;
        expect(m.correct).toHaveLength(1);
        expect(m.options[m.correct[0]]).toBe(e.choix[e.indexCorrect]);
        expect(grade(m, [m.correct[0]]).correct).toBe(true);
        // la mauvaise réponse d'origine reste fausse après permutation
        const wrong = m.options.indexOf(e.choix[(e.indexCorrect + 1) % e.choix.length]);
        expect(grade(m, [wrong]).correct).toBe(false);
        expect(m.explanation).toContain(e.explications[e.indexCorrect]);
        for (const ex of e.explications) expect(m.explanation).toContain(ex);
      }
    // le mélange change effectivement l'ordre d'au moins une partie des QCM
    const moved = raw.journees.flatMap((j: any) => j.exercices.filter((x: any) => x.type === 'qcm')).filter((e: any) => {
      const m = exercises.find((x) => x.id === e.id) as Extract<Exercise, { type: 'mcq' }>;
      return m.options.join() !== e.choix.join();
    });
    expect(moved.length).toBeGreaterThan(20);
  });

  it('textes à trous : variantes acceptées, espaces, apostrophes, accents et casse normalisés', () => {
    const f = exercises.find((e) => e.id === 'CP27-B01-E3') as Extract<Exercise, { type: 'fill' }>;
    expect(grade(f, ['Total']).correct).toBe(true);
    expect(grade(f, ['  denominateur ']).correct).toBe(true);
    expect(grade(f, ['DÉNOMINATEUR']).correct).toBe(true);
    expect(grade(f, ['moyenne']).correct).toBe(false);
    const s03 = exercises.find((e) => e.id === 'CP27-S03-E3') as Extract<Exercise, { type: 'fill' }>;
    expect(grade(s03, ['cinq']).correct).toBe(true);
    expect(normalize('l’État')).toBe(normalize("L'etat"));
  });

  it('les corrigés restent des corrigés et les cartes qui reprennent le trou sont marquées comme simples rappels', () => {
    const prod = exercises.find((e) => e.id === 'CP27-B01-E4') as Extract<Exercise, { type: 'open' }>;
    expect(prod.modelAnswer).toMatch(/12,5 %/);
    expect(exercises.some((e) => e.type === 'mcq' && e.question.startsWith('48 moins'))).toBe(false);
    for (const d of programme.days) expect(d.echoCardIds).toEqual([`${d.id}-F3`]);
  });
});

describe('Simulation d’import, double passage et préservation des données', () => {
  it('aucune collision d’identifiant avec l’existant ; ressemblances listées', () => {
    const sim = simulateImport([...week01.sessions, ...socle.sessions], pack);
    expect(sim.collisions).toEqual([]);
    expect(sim.added).toHaveLength(28);
    expect(sim.similar.length).toBeLessThan(10);
  });

  it('deux imports successifs n’ajoutent aucun doublon et ne touchent ni la semaine 1 ni les partiels', () => {
    const once = integratePack([], pack);
    const twice = integratePack(once, adaptPack(raw, rep).pack);
    expect(twice).toHaveLength(1);
    const all = resolveSessions([week01, socle], twice);
    expect(all.filter((s) => s.id.startsWith('CP27-'))).toHaveLength(28);
    expect(all.filter((s) => s.id.startsWith('s01-'))).toHaveLength(12);
    expect(JSON.stringify(all.find((s) => s.id === 's01-lun-eco'))).toBe(JSON.stringify(week01.sessions[0]));
    expect(all.find((s) => s.id === 'p-gp')).toBeTruthy();
    const sim2 = simulateImport(all, pack);
    expect(sim2.added).toHaveLength(0);
    expect(sim2.unchanged).toHaveLength(28);
  });

  it('migration v8 sur une copie : progression initiale identique, objectifs ajoutés une seule fois', () => {
    const p0 = ProgressSchema.parse({ ...emptyProgress(Date.UTC(2026, 11, 1)), dataVersion: 7 });
    p0.goals = [{ id: 'inet', name: 'INET', track: 'inet', hours: 25, startDate: '2026-12-18', deadline: '2027-03-20', priority: 1, active: true, inCapacity: true }];
    p0.attempts.push(att('s01-lun-eco-q1', true));
    p0.sessions['s01-lun-eco'] = { sessionId: 's01-lun-eco', status: 'terminee', lastPageIndex: 3, visitedPages: [], startedAt: 1, completedAt: 2, completions: 1, prerequisiteOverride: false };
    const copy = JSON.parse(JSON.stringify(p0));
    const m1 = migrateProgress(copy);
    expect(JSON.stringify(p0)).toBe(JSON.stringify(ProgressSchema.parse({ ...emptyProgress(Date.UTC(2026, 11, 1)), dataVersion: 7, goals: p0.goals, attempts: p0.attempts, sessions: p0.sessions, settings: p0.settings })));
    expect(m1.progress.attempts).toEqual(p0.attempts);
    expect(m1.progress.sessions).toEqual(p0.sessions);
    expect(m1.progress.goals.map((g) => g.id)).toEqual(['inet', 'iep', 'autres-voies']);
    const m2 = migrateProgress(m1.progress);
    expect(m2.changed).toBe(false);
    expect(m2.progress.goals).toHaveLength(3);
  });

  it('une ancienne sauvegarde sans état guidé se restaure (état vide par défaut)', () => {
    const old = { ...emptyProgress() } as Record<string, unknown>;
    delete old.guided;
    const r = ProgressSchema.parse(old);
    expect(r.guided.settings.minutes).toEqual([90, 60, 45, 30, 15]);
  });

  it('export puis restauration conservent les résultats des journées guidées', () => {
    let g = emptyGuided();
    const day = programme.days[0];
    g = completeBlock(g, day, 0, D0, [att('CP27-B01-E1', true), att('CP27-B01-E2', false)]);
    g = setSelfEval(g, 'CP27-B01-E4', [2, 2, 1, 1]);
    g = answerReview(g, 'CP27-B01-F1', true, D0, day.id);
    const p: Progress = { ...emptyProgress(), guided: g };
    const backup = { type: 'backup', schemaVersion: '1.1', exportedAt: '2026-12-28T10:00:00Z', app: 'objectif-2027', progress: p, packs: [], files: {} };
    const restored = BackupSchema.parse(JSON.parse(JSON.stringify(backup)));
    expect(restored.progress.guided).toEqual(g);
  });
});

describe('Planning des journées guidées', () => {
  it('commence le lendemain de la semaine 1 terminée, sinon au prochain créneau', () => {
    const p = emptyProgress();
    const w1 = week01.sessions;
    expect(week1End(p, w1)).toBeNull();
    for (const s of w1) p.sessions[s.id] = { sessionId: s.id, status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: 1, completedAt: new Date(2026, 11, 29, 18).getTime(), completions: 1, prerequisiteOverride: false };
    expect(week1End(p, w1)).toBe('2026-12-29');
    const t = todayOf(programme, emptyGuided(), '2026-12-28', '2026-12-29');
    expect(t.mode).toBe('pas-encore');
    if (t.mode === 'pas-encore') expect(t.start).toBe('2026-12-30');
    expect(todayOf(programme, emptyGuided(), '2026-12-28', null).mode).toBe('jour');
  });

  it('respecte l’ordre, reprend le bloc en cours et ne ressert pas une journée finie', () => {
    let g = startDay(emptyGuided(), programme.days[0].id, D0);
    g = completeBlock(g, programme.days[0], 0, D0, []);
    g = completeBlock(g, programme.days[0], 1, D0, []);
    let t = todayOf(programme, g, addDay(D0, 1), null);
    expect(t.mode === 'jour' && t.day.code === 'B01' && t.block === 2 && t.resumed).toBe(true);
    for (const k of [2, 3, 4]) g = completeBlock(g, programme.days[0], k, addDay(D0, 1), []);
    t = todayOf(programme, g, addDay(D0, 1), null);
    expect(t.mode).toBe('termine-aujourdhui');
    t = todayOf(programme, g, addDay(D0, 2), null);
    expect(t.mode === 'jour' && t.day.code === 'I01' && t.block === 0).toBe(true);
    const proj = projection(programme, g, addDay(D0, 2), null);
    expect(proj.get('CP27-B01')).toBe(addDay(D0, 1));
    expect(proj.get('CP27-I01')).toBe(addDay(D0, 2));
    expect(proj.get('CP27-B02')).toBe(addDay(D0, 3));
  });

  it('signale la fin du module quand le stock est épuisé', () => {
    let g = emptyGuided();
    for (const d of programme.days) for (const k of [0, 1, 2, 3, 4]) g = completeBlock(g, d, k, D0, []);
    expect(todayOf(programme, g, addDay(D0, 1), null).mode).toBe('fin');
  });

  it('jours de repos : sautés dans la projection', () => {
    const g = { ...emptyGuided(), settings: { ...emptyGuided().settings, restDays: [6] } }; // dimanche
    const proj = projection(programme, g, '2026-12-26', null); // samedi
    expect(proj.get('CP27-B01')).toBe('2026-12-26');
    expect(proj.get('CP27-I01')).toBe('2026-12-28'); // dimanche 27 sauté
  });

  it('jamais plus de 240 minutes, même si les durées sont modifiées', () => {
    expect(normalizeMinutes([90, 60, 45, 30, 15]).reduce((a, b) => a + b)).toBe(240);
    for (const m of [[180, 180, 180, 180, 180], [120, 90, 60, 45, 30], [3, 1000, -5, 45, 15]]) {
      const n = normalizeMinutes(m);
      expect(n.reduce((a, b) => a + b)).toBeLessThanOrEqual(MAX_DAY_MIN);
      expect(n.every((x) => x >= 5)).toBe(true);
    }
    const g = setMinutes(emptyGuided(), [200, 100, 100, 100, 100]);
    expect(dayTotal(programme.days[0], g, programme)).toBeLessThanOrEqual(240);
  });

  it('cas de la semaine : remplace le bloc de 60 min sans addition, une fois par semaine, atelier en réserve', () => {
    const d = programme.days[0];
    let g = swapCase(emptyGuided(), d, programme, 1);
    const b = blocksOf(d, g, programme);
    expect(b[1].caseId).toBe('CP27-CAS2');
    expect(dayTotal(d, g, programme)).toBe(240);
    expect(g.reserve).toEqual([{ exerciseId: 'CP27-B01-E5', dayId: d.id, reason: 'cas', at: 1, doneAt: null }]);
    expect(canSwap(g, programme.days[1], programme)).toBe(false); // même semaine
    expect(canSwap(g, programme.days[7], programme)).toBe(true); // semaine 3
    g = undoSwap(g, 2);
    expect(g.reserve).toHaveLength(0);
    expect(blocksOf(d, g, programme)[1].caseId).toBeUndefined();
  });

  it('document manquant : atelier reporté en réserve, compté comme reporté et non réussi', () => {
    const p01 = programme.days.find((d) => d.code === 'P01')!;
    expect(p01.blocks[2].needsExternal).toBe(true);
    const g = postpone(emptyGuided(), p01, 2, D0, 5, []);
    expect(g.days[p01.id].skipped).toEqual([2]);
    expect(g.reserve[0].reason).toBe('document-manquant');
  });
});

describe('Rappels J+1, J+3, J+7, J+14 et consolidation', () => {
  const day = programme.days[0];

  it('erreurs et cartes entrent dans le cycle ; réussite : J+3, J+7, J+14, J+30 ; erreur : retour à J+1', () => {
    let g = completeBlock(emptyGuided(), day, 0, D0, [att('CP27-B01-E1', true), att('CP27-B01-E2', false)]);
    expect(g.reviews['CP27-B01-E2'].due).toBe(addDay(D0, 1));
    expect(g.reviews['CP27-B01-E3'].kind).toBe('erreur'); // trou non tenté
    expect(g.reviews['CP27-B01-E1']).toBeUndefined();
    expect(g.reviews['CP27-B01-E4'].kind).toBe('reecriture'); // pas de grille
    let d = addDay(D0, 1);
    g = answerReview(g, 'CP27-B01-E2', true, d);
    expect(g.reviews['CP27-B01-E2'].due).toBe(addDay(D0, 3));
    d = addDay(D0, 3);
    g = answerReview(g, 'CP27-B01-E2', true, d);
    expect(g.reviews['CP27-B01-E2'].due).toBe(addDay(D0, 7));
    d = addDay(D0, 7);
    g = answerReview(g, 'CP27-B01-E2', false, d);
    expect(g.reviews['CP27-B01-E2'].due).toBe(addDay(D0, 8));
    expect(g.reviews['CP27-B01-E2'].stage).toBe(0);
    let c = completeBlock(emptyGuided(), day, 4, D0, []);
    for (const [k, gap] of [[1, 1], [3, 2], [7, 4]] as const) {
      expect(c.reviews['CP27-B01-F1'].due).toBe(addDay(D0, k));
      c = answerReview(c, 'CP27-B01-F1', true, addDay(D0, k));
      expect(gap).toBeGreaterThan(0);
    }
    expect(c.reviews['CP27-B01-F1'].due).toBe(addDay(D0, 14));
    c = answerReview(c, 'CP27-B01-F1', true, addDay(D0, 14));
    expect(c.reviews['CP27-B01-F1'].graduated).toBe(false);
    expect(c.reviews['CP27-B01-F1'].due).toBe(addDay(D0, 30));
    c = answerReview(c, 'CP27-B01-F1', true, addDay(D0, 30));
    expect(c.reviews['CP27-B01-F1'].graduated).toBe(true);
  });

  it('le bloc de 15 min ne déborde pas : erreurs d’abord, cartes du jour, surplus reporté', () => {
    let g = emptyGuided();
    for (const d of programme.days.slice(0, 6)) g = completeBlock(completeBlock(g, d, 0, D0, []), d, 4, D0, []);
    const q = recallQueue(programme, g, addDay(D0, 1), programme.days[6]);
    expect(q.items.length).toBe(10); // 15 min / 1,5 min
    expect(q.items.slice(0, 3).every((i) => i.kind !== 'carte')).toBe(true);
    expect(q.items.filter((i) => i.isNew)).toHaveLength(3);
    expect(q.overflow).toBeGreaterThan(0);
  });

  it('lire un cours ou réussir deux QCM ne suffit pas à le consolider', () => {
    let g = startDay(emptyGuided(), day.id, D0);
    expect(courseState(day, g, [])).toBe('lu');
    const ok = [att('CP27-B01-E1', true), att('CP27-B01-E2', true), att('CP27-B01-E3', true)];
    g = setSelfEval(g, 'CP27-B01-E4', [2, 2, 1, 1]);
    g = completeBlock(g, day, 0, D0, ok);
    expect(courseState(day, g, ok)).toBe('entraine');
    // la carte F3 reprend le trou : même diplômée, elle ne prouve rien seule
    g = { ...g, reviews: { ...g.reviews, 'CP27-B01-F3': { dayId: day.id, kind: 'carte', stage: 4, due: D0, lapses: 0, graduated: true, history: [{ day: D0, ok: true }] } } };
    expect(courseState(day, g, ok)).toBe('entraine');
    g = { ...g, reviews: { ...g.reviews, 'CP27-B01-F1': { dayId: day.id, kind: 'carte', stage: 3, due: D0, lapses: 0, graduated: false, history: [{ day: D0, ok: true }] } } };
    expect(courseState(day, g, ok)).toBe('consolide');
    const bad = [...ok, att('CP27-B01-E2', false)];
    const g2 = completeBlock(startDay(emptyGuided(), day.id, D0), day, 0, D0, bad);
    expect(courseState(day, g2, bad)).toBe('a-revoir');
  });
});

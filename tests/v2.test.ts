import { describe, it, expect } from 'vitest';
import { emptyProgress, OLD_DEFAULT_WEEKLY_PLAN } from '../src/core/defaults';
import { migrateProgress, defaultGoals, workedMinutesByGoal } from '../src/core/goals';
import { buildPlan, overloadProposal, capacityOf, deltaVsInitial, snapshotPlan } from '../src/core/scheduler';
import { gaps, isPersistent, drawSession, buildBank, gradeCard, cardSession, CARD_INTERVALS, type BankItem } from '../src/core/practice';
import { generateTest, APT_PRESETS } from '../src/core/aptitude';
import { questionsFromCsv, cardsFromCsv, resourcesFromCsv, CSV_TEMPLATES, mergeLibrary, emptyLibrary, upsert, removeItem, importLibraryPack, parseCsv } from '../src/core/library';
import { parseImport } from '../src/core/merge';
import { ProgressSchema, ContentPackSchema, type Progress, type Attempt } from '../src/core/schema';
import { DAY_MS, dayKey, startOfDay } from '../src/core/dates';
import socle from '../chatgpt/SOCLE_2027.json';
import curriculum from '../chatgpt/CURRICULUM.json';
import calendar from '../chatgpt/CALENDAR.json';
import libBase from '../chatgpt/LIBRARY_BASE.json';

const NOW = new Date(2026, 11, 5, 11).getTime(); // samedi 5 décembre 2026
const fresh = (): Progress => migrateProgress(emptyProgress(NOW)).progress;

describe('Migration sans perte', () => {
  it('ajoute objectifs, partiels et 2 h/jour sans toucher aux données existantes', () => {
    const old = emptyProgress(NOW);
    old.settings.weeklyPlan = OLD_DEFAULT_WEEKLY_PLAN.map((d) => d.map((i) => ({ ...i })));
    old.timeEntries.push({ id: 't1', start: NOW - DAY_MS, end: NOW - DAY_MS + 60_000, seconds: 60, sessionId: 's01-lun-eco', pageId: 'intro', subject: 'macroeconomie', manual: false });
    old.sessions.x = { sessionId: 'x', status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: 1, completedAt: 2, completions: 1, prerequisiteOverride: false };
    const { progress, changed, notes } = migrateProgress(old);
    expect(changed).toBe(true);
    expect(progress.goals.length).toBeGreaterThan(10);
    expect(progress.uniExams).toHaveLength(11);
    expect(progress.timeEntries).toHaveLength(1);
    expect(progress.sessions.x.status).toBe('terminee');
    expect(progress.settings.weeklyPlan.slice(0, 5).every((d) => d.reduce((a, i) => a + i.minutes, 0) === 120)).toBe(true);
    expect(notes.join(' ')).toMatch(/2 h/);
    expect(migrateProgress(progress).changed).toBe(false);
  });

  it('une ancienne progression (v1) est toujours lisible par le schéma', () => {
    const v1 = { ...emptyProgress(NOW) } as Record<string, unknown>;
    for (const k of ['dataVersion', 'goals', 'uniExams', 'availability', 'initialPlan', 'cardStates', 'writings', 'aptitudeRuns']) delete v1[k];
    const r = ProgressSchema.safeParse(v1);
    expect(r.success).toBe(true);
  });

  it('ne réintroduit pas les concours exclus', () => {
    const txt = JSON.stringify(curriculum) + JSON.stringify(calendar) + JSON.stringify(defaultGoals());
    for (const banned of ['"dh"', '"d3s"', '"it"', 'EN3S', 'Directeur d’hôpital', 'Inspecteur du travail']) expect(txt.includes(banned), banned).toBe(false);
  });

  it('respecte les volumes : BdF 105 h, partiels 35 à 40 h', () => {
    const g = defaultGoals();
    expect(g.filter((x) => x.track === 'bdf').reduce((a, x) => a + x.hours, 0)).toBe(105);
    const part = g.filter((x) => x.track === 'partiels').reduce((a, x) => a + x.hours, 0);
    expect(part).toBeGreaterThanOrEqual(35);
    expect(part).toBeLessThanOrEqual(40);
    expect(g.find((x) => x.id === 'darija')?.inCapacity).toBe(false);
  });
});

describe('Planificateur dynamique', () => {
  it('capacité : 2 h en semaine, 0 le week-end, exceptions prioritaires', () => {
    const p = fresh();
    expect(capacityOf(p.availability, '2026-12-07')).toBe(120);
    expect(capacityOf(p.availability, '2026-12-05')).toBe(0);
    p.availability.exceptions.push({ date: '2026-12-05', minutes: 240 });
    expect(capacityOf(p.availability, '2026-12-05')).toBe(240);
  });

  it('pendant les partiels : uniquement les révisions, concours repris le 18 décembre', () => {
    const plan = buildPlan(fresh(), [], NOW);
    const before = plan.days.filter((d) => d.date < '2026-12-18').flatMap((d) => d.items.map((i) => i.goal));
    expect(before.every((g) => g.startsWith('partiel'))).toBe(true);
    const d18 = plan.days.find((d) => d.date === '2026-12-18')!;
    expect(d18.items.some((i) => i.goal.startsWith('bdf'))).toBe(true);
    const firstWeek = plan.days.filter((d) => d.date >= '2026-12-18' && d.date <= '2026-12-22').flatMap((d) => d.items.map((i) => i.goal));
    expect(firstWeek).toContain('inet');
  });

  it('jamais de révision d’une matière le jour de son examen du matin, ni après', () => {
    const plan = buildPlan(fresh(), [], NOW);
    for (const d of plan.days) for (const i of d.items) {
      if (i.goal === 'partiel-eco') expect(d.date < '2026-12-14').toBe(true);
      if (i.goal === 'partiel-fp') expect(d.date <= '2026-12-09').toBe(true); // examen à 15 h : matinée autorisée
    }
  });

  it('signale une charge irréaliste et la proposition la résorbe', () => {
    const p = fresh();
    const plan = buildPlan(p, [], NOW);
    expect(plan.warnings.length).toBe(1);
    expect(plan.overload.length).toBeGreaterThan(0);
    const prop = overloadProposal(p, plan, NOW);
    expect(prop.length).toBeGreaterThan(0);
    expect(prop.every((x) => x.minutes <= 360)).toBe(true);
    p.availability.exceptions = prop.map((x) => ({ ...x }));
    const after = buildPlan(p, [], NOW);
    expect(after.overload.filter((o) => o.deadline <= '2026-12-17')).toHaveLength(0);
  });

  it('le travail supplémentaire avance les séances suivantes, rien n’est supprimé', () => {
    const p = fresh();
    p.availability.exceptions = overloadProposal(p, buildPlan(p, [], NOW), NOW);
    const base = buildPlan(p, [], NOW);
    const firstFp = base.days.findIndex((d) => d.items.some((i) => i.goal === 'partiel-fp'));
    p.timeEntries.push({ id: 'x', start: NOW - 3 * 3600_000, end: NOW, seconds: 3 * 3600, sessionId: null, pageId: null, subject: null, manual: true, goal: 'partiel-fp' });
    const after = buildPlan(p, [], NOW);
    const st = after.goals.find((g) => g.goal.id === 'partiel-fp')!;
    expect(st.state).toBe('termine');
    expect(after.days.some((d) => d.items.some((i) => i.goal === 'partiel-fp'))).toBe(false);
    // les autres matières occupent la place libérée plus tôt
    const remainingBefore = base.goals.filter((g) => g.goal.track === 'partiels').reduce((a, g) => a + g.remainingMin, 0);
    const remainingAfter = after.goals.filter((g) => g.goal.track === 'partiels').reduce((a, g) => a + g.remainingMin, 0);
    expect(remainingBefore - remainingAfter).toBe(135); // volume recommandé : 2 h 15 pour une épreuve d’1 h
    expect(firstFp).toBeGreaterThanOrEqual(0);
  });

  it('une échéance passée garde son historique et sort des priorités', () => {
    const p = fresh();
    const later = new Date(2026, 11, 12, 10).getTime();
    const plan = buildPlan(p, [], later);
    const fp = plan.goals.find((g) => g.goal.id === 'partiel-fp')!;
    expect(fp.state).toBe('echeance-passee');
    expect(plan.days.some((d) => d.items.some((i) => i.goal === 'partiel-fp'))).toBe(false);
  });

  it('avance / retard calculés par rapport au planning initial', () => {
    const p = fresh();
    p.initialPlan = snapshotPlan(buildPlan(p, [], NOW), NOW);
    p.timeEntries.push({ id: 'y', start: NOW, end: NOW + 3600_000, seconds: 3600, sessionId: null, pageId: null, subject: null, manual: true, goal: 'partiel-eco' });
    const d = deltaVsInitial(p, [], NOW + 3600_000)!;
    expect(d.actual).toBe(60);
    expect(d.delta).toBe(60 - d.planned);
  });

  it('le temps est imputé aux objectifs, y compris via la séance', () => {
    const sessions = ContentPackSchema.parse(socle).sessions;
    const w = workedMinutesByGoal([{ id: 'a', start: 0, end: 0, seconds: 600, sessionId: 'bdf-ed-01', pageId: null, subject: null, manual: false }], sessions);
    expect(w['bdf-dossier']).toBe(10);
  });

  it('les matières personnelles ne prennent pas sur la capacité', () => {
    const plan = buildPlan(fresh(), [], NOW);
    expect(plan.days.some((d) => d.items.some((i) => i.goal === 'darija'))).toBe(false);
    expect(plan.days.some((d) => d.perso.some((i) => i.goal === 'darija'))).toBe(true);
  });
});

const item = (id: string, kw: string): BankItem => ({ ex: { id, type: 'truefalse', statement: 's', answer: true, explanation: 'e', notions: [], difficulty: 2, points: 1 }, subject: 'droit', chapter: 'Organisation', keywords: [kw], origin: 'test', sessionId: null });
const att = (id: string, ok: boolean, at: number): Attempt => ({ id: id + at, exerciseId: id, sessionId: null, pageId: null, subject: 'droit', notions: [], type: 'truefalse', answer: ok, correct: ok, score: ok ? 1 : 0, at, context: 'revision' });

describe('Lacunes : erreur ponctuelle ≠ difficulté persistante', () => {
  it('une seule erreur n’est pas une lacune', () => {
    const p = fresh();
    p.attempts.push(att('q1', false, NOW));
    const g = gaps(p, [item('q1', 'décentralisation')]);
    expect(g[0].persistent).toBe(false);
    expect(g[0].message).toMatch(/ponctuelle/);
  });
  it('des erreurs répétées sur plusieurs jours deviennent une difficulté persistante', () => {
    const p = fresh();
    for (let d = 0; d < 3; d++) p.attempts.push(att('q' + d, false, NOW + d * DAY_MS));
    p.attempts.push(att('q9', true, NOW + 4 * DAY_MS));
    const bank = ['q0', 'q1', 'q2', 'q9'].map((id) => item(id, 'décentralisation'));
    const g = gaps(p, bank).find((x) => x.kind === 'notion')!;
    expect(g.persistent).toBe(true);
    expect(g.message).toMatch(/Tu fais régulièrement des erreurs sur la notion « décentralisation »/);
    expect(isPersistent({ key: 'k', n: 3, ok: 0, errors: 3, rate: 0, days: 1, recentErrors: 3, points: 0, maxPoints: 3 })).toBe(false);
  });
});

describe('Entraînement renouvelé', () => {
  it('les sessions de QCM diffèrent d’un tirage à l’autre', () => {
    const bank = Array.from({ length: 40 }, (_, i) => item('q' + i, 'k'));
    const p = fresh();
    const a = drawSession(bank, 10, p).map((x) => x.ex.id).join();
    const b = drawSession(bank, 10, p).map((x) => x.ex.id).join();
    expect(a).not.toBe(b);
  });
  it('la banque réunit séances et bibliothèque', () => {
    const sessions = ContentPackSchema.parse(socle).sessions;
    const lib = mergeLibrary({ subjects: [], courses: [], questions: [], cards: [], resources: [], dossiers: [], files: [], ...(libBase as { items: object }).items } as never, emptyLibrary());
    const bank = buildBank(sessions, lib);
    expect(bank.some((b) => b.origin === 'Bibliothèque' || b.origin.startsWith('Dossier'))).toBe(true);
    expect(bank.some((b) => b.sessionId === 'bdf-eco-01')).toBe(true);
  });
  it('flashcards : répétition espacée et cartes difficiles prioritaires', () => {
    let st = gradeCard(undefined, 2, NOW);
    expect(st.due).toBe(startOfDay(NOW) + CARD_INTERVALS[1] * DAY_MS);
    st = gradeCard(st, 0, NOW);
    expect(st.box).toBe(0);
    expect(st.lapses).toBe(1);
    const cards = Array.from({ length: 10 }, (_, i) => ({ id: 'c' + i, subject: 's', chapter: null, front: 'f', back: 'b', kind: 'definition', difficulty: 2, keywords: [], origin: 'x' }));
    const states = { c3: { ...st, due: NOW - 1, lapses: 3 } };
    const s = cardSession(cards, states, 5, NOW);
    expect(s.map((c) => c.id)).toContain('c3');
  });
});

describe('Tests d’aptitude générés', () => {
  it('toujours une seule bonne réponse parmi des options distinctes', () => {
    for (let seed = 1; seed < 400; seed++)
      for (const q of generateTest(APT_PRESETS[4].types, 16, seed)) {
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
      }
  });
});

describe('Bibliothèque sans programmation', () => {
  it('importe des QCM, vrai/faux, flashcards et ressources en CSV', () => {
    const q = questionsFromCsv(CSV_TEMPLATES.questions);
    expect(q.errors).toEqual([]);
    expect(q.items.map((x) => x.type)).toEqual(['mcq', 'truefalse']);
    expect(cardsFromCsv(CSV_TEMPLATES.cards).items).toHaveLength(1);
    expect(resourcesFromCsv(CSV_TEMPLATES.resources).items).toHaveLength(1);
    expect(parseCsv('a;b\n"x;y";"il dit ""oui"""')[1]).toEqual(['x;y', 'il dit "oui"']);
  });
  it('signale les lignes invalides sans bloquer les autres', () => {
    const r = questionsFromCsv('matiere;question;A;B;bonne\nx;Q1;a;b;C\nx;Q2;a;b;B');
    expect(r.items).toHaveLength(1);
    expect(r.errors[0]).toMatch(/Ligne 2/);
  });
  it('modifier, masquer et restaurer sans perte', () => {
    const builtin = { subjects: [], courses: [], questions: [], cards: [{ id: 'b1', subject: 's', chapter: null, subchapter: null, front: 'F', back: 'B', kind: 'definition' as const, difficulty: 2, keywords: [] }], resources: [], dossiers: [], files: [] };
    let lib = upsert(emptyLibrary(), 'cards', { ...builtin.cards[0], front: 'Modifiée' });
    expect(mergeLibrary(builtin, lib).cards[0].front).toBe('Modifiée');
    lib = removeItem(lib, 'cards', 'b1', true);
    expect(mergeLibrary(builtin, lib).cards).toHaveLength(0);
    lib = importLibraryPack({ ...lib, hidden: [] }, { type: 'library', schemaVersion: '1.1', items: {} }).lib;
    expect(mergeLibrary(builtin, lib).cards).toHaveLength(1);
  });
  it('reconnaît les imports bibliothèque et correction', () => {
    expect(parseImport(JSON.stringify(libBase)).kind).toBe('library');
    expect(parseImport(JSON.stringify({ type: 'correction', schemaVersion: '1.1', writingId: 'w1', correction: { note: 14, comments: 'ok' } })).kind).toBe('correction');
  });
});

describe('Contenus v0.2', () => {
  it('le pack socle est valide et ses durées cohérentes', () => {
    const pack = ContentPackSchema.parse(socle);
    for (const s of pack.sessions) expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
    expect(pack.sessions.map((s) => s.goal)).toEqual(['partiel-fp', 'partiel-ppse', 'partiel-gp', 'partiel-sfp', 'partiel-eco', 'partiel-eco', 'partiel-gpac', 'partiel-ns', 'partiel-cn', 'partiel-cmcag', 'partiel-oral1', undefined, undefined, undefined, undefined, 'partiel-sfp', 'partiel-ns', 'bdf-dossier', 'bdf-eco', 'darija', 'darija']);
  });
  it('le calendrier ne présente aucune date comme confirmée et garde le 20 mars comme date de travail', () => {
    for (const e of calendar.events) expect(e.dateStatus).not.toBe('confirmee');
    expect(JSON.stringify(calendar)).toContain('2027-03-20');
  });
  it('les dates des partiels sont celles fournies, horaires manquants non inventés', () => {
    const u = fresh().uniExams;
    expect(u.find((x) => x.id === 'ue-fp')).toMatchObject({ date: '2026-12-09', start: '15:00', end: '16:00' });
    expect(u.filter((x) => x.kind === 'oral').every((x) => x.start === null)).toBe(true);
    expect(dayKey(NOW)).toBe('2026-12-05');
  });

});

describe('Cours de finances publiques M1', () => {
  it('séance complète : 6 thèmes, 15 flashcards, durées cohérentes, rattachée au partiel', () => {
    const pack = ContentPackSchema.parse(socle);
    const s = pack.sessions.find((x) => x.id === 'p-fp-m1')!;
    expect(s.goal).toBe('partiel-fp');
    expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
    for (const t of [1, 2, 3, 4, 5, 6]) expect(s.pages.some((p) => p.title.startsWith(`Thème ${t}`))).toBe(true);
    const ex = s.pages.flatMap((p) => p.blocks).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { type: string } }).exercise);
    expect(ex.filter((e) => e.type === 'flashcard')).toHaveLength(15);
    expect(ex.filter((e) => e.type === 'mcq').length).toBeGreaterThanOrEqual(10);
  });
  it('chaque exercice a un chapitre de révision ; QCM, textes à trous et flashcards à relier par thème', async () => {
    const { buildBank, buildCards, chapterSummaries, relierFromCards } = await import('../src/core/practice');
    const pack = ContentPackSchema.parse(socle);
    const s = pack.sessions.find((x) => x.id === 'p-fp-m1')!;
    const ex = s.pages.flatMap((p) => p.blocks).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { id: string; chapter?: string | null } }).exercise);
    expect(ex.every((e) => !!e.chapter)).toBe(true);
    const empty = { questions: [], cards: [], courses: [], resources: [], subjects: [], dossiers: [], files: [] };
    const sums = chapterSummaries(buildBank([s], empty as never), buildCards([s], empty as never));
    const themes = sums.filter((c) => /^Thème \d/.test(c.chapter));
    expect(themes).toHaveLength(6);
    for (const t of themes) {
      expect(t.qcm.length).toBeGreaterThanOrEqual(3);
      expect(t.fill.length).toBeGreaterThanOrEqual(1);
    }
    const t2 = themes.find((t) => t.chapter.startsWith('Thème 2'))!;
    const rel = relierFromCards(t2.cards, () => 0.3);
    expect(rel.every((r) => r.ex.type === 'match' && (r.ex as { pairs: unknown[] }).pairs.length >= 2)).toBe(true);
    expect(rel.flatMap((r) => (r.ex as { pairs: unknown[] }).pairs)).toHaveLength(t2.cards.length);
  });
});

describe('Cours du pack de partiels (décembre 2026)', () => {
  const cases: [string, string, number][] = [
    ['p-ppse', 'partiel-ppse', 7],
    ['p-gp', 'partiel-gp', 4],
    ['p-sfp-m1', 'partiel-sfp', 4],
    ['p-eco', 'partiel-eco', 14],
    ['p-cn', 'partiel-cn', 12],
    ['p-cmcag', 'partiel-cmcag', 6],
    ['p-gpac', 'partiel-gpac', 6],
  ];
  it.each(cases)('%s : durées cohérentes, chapitres, QCM et flashcards', async (id, goal, nChapters) => {
    const { buildBank, buildCards, chapterSummaries } = await import('../src/core/practice');
    const pack = ContentPackSchema.parse(socle);
    const s = pack.sessions.find((x) => x.id === id)!;
    expect(s.goal).toBe(goal);
    expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
    const ex = s.pages.flatMap((p) => p.blocks).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { chapter?: string | null } }).exercise);
    expect(ex.every((e) => !!e.chapter)).toBe(true);
    const empty = { questions: [], cards: [], courses: [], resources: [], subjects: [], dossiers: [], files: [] };
    const sums = chapterSummaries(buildBank([s], empty as never), buildCards([s], empty as never));
    const chapters = sums.filter((c) => /^(Thème|Fiche|Axe) \d/.test(c.chapter));
    expect(chapters).toHaveLength(nChapters);
    for (const c of chapters) expect(c.qcm.length + c.cards.length + c.match.length + c.fill.length, c.chapter).toBeGreaterThanOrEqual(id === 'p-gpac' ? 1 : 2);
  });
  it('les exercices ont des identifiants uniques sur tout le socle', () => {
    const pack = ContentPackSchema.parse(socle);
    const ids = pack.sessions.flatMap((s) => s.pages.flatMap((p) => p.blocks)).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { id: string } }).exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Master de préparation (6 décembre 2026)', () => {
  it('nouvelles séances : annale d’économie, note de synthèse, oraux, droit ; durées cohérentes et chapitres partout', () => {
    const pack = ContentPackSchema.parse(socle);
    for (const id of ['p-eco-annale', 'p-ns-complete', 'p-oraux', 'p-instit-admin', 'p-ve-republique', 'p-activite-admin', 'p-contrats']) {
      const s = pack.sessions.find((x) => x.id === id)!;
      expect(s, id).toBeTruthy();
      expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
      const ex = s.pages.flatMap((p) => p.blocks).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { chapter?: string | null } }).exercise);
      expect(ex.length, id).toBeGreaterThanOrEqual(2);
      expect(ex.every((e) => !!e.chapter), id).toBe(true);
    }
  });
  it('les cours existants reçoivent une page de questions corrigées du master', () => {
    const pack = ContentPackSchema.parse(socle);
    for (const id of ['p-fp-m1', 'p-ppse', 'p-gp', 'p-sfp-m1', 'p-cn']) {
      const s = pack.sessions.find((x) => x.id === id)!;
      const last = s.pages[s.pages.length - 1];
      expect(last.id).toBe('master');
      expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
    }
    const gp = pack.sessions.find((x) => x.id === 'p-gp')!;
    const nums = gp.pages.flatMap((p) => p.blocks).filter((b) => b.type === 'exercise' && b.exercise.type === 'numeric');
    expect(nums.length).toBeGreaterThanOrEqual(5);
  });
});

describe('Cours des enseignants (gestion publique, statut de la fonction publique)', () => {
  it('remplacent les anciens cours sous les mêmes identifiants, complétés par leur contenu', () => {
    const pack = ContentPackSchema.parse(socle);
    const gp = pack.sessions.find((x) => x.id === 'p-gp')!;
    const sfp = pack.sessions.find((x) => x.id === 'p-sfp-m1')!;
    expect(gp.title).toContain('Charbonnier');
    expect(sfp.title).toContain('enseignant');
    expect(pack.sessions.filter((x) => x.goal === 'partiel-gp')).toHaveLength(1);
    const ids = [gp, sfp].flatMap((s) => s.pages.flatMap((p) => p.blocks)).filter((b) => b.type === 'exercise').map((b) => (b as { exercise: { id: string } }).exercise.id);
    expect(ids.some((id) => id.startsWith('gpc-')) && ids.some((id) => id.startsWith('dfp-'))).toBe(true);
    // complétés par l’ancien cours du pack : rien ne manque
    for (const id of ['gp-q11', 'sfpm-q41', 'sfpm-r4']) expect(ids, id).toContain(id);
    expect(sfp.pages.map((p) => p.title)).toContain('Thème 4 — L’encadrement juridique nuit-il à l’attractivité ?');
    expect(sfp.pages[0].id).toBe('prep');
    expect(gp.pages[0].id).toBe('prep');
  });
});

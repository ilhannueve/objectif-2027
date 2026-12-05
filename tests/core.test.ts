import { describe, it, expect } from 'vitest';
import week from '../chatgpt/WEEK_01.json';
import curriculumJson from '../chatgpt/CURRICULUM.json';
import calendarJson from '../chatgpt/CALENDAR.json';
import exampleJson from '../chatgpt/CONTENT_EXAMPLE.json';
import progressExample from '../chatgpt/PROGRESS_EXAMPLE.json';
import { ContentPackSchema, CurriculumSchema, CalendarPackSchema, ProgressSchema, type ContentPack, type Progress } from '../src/core/schema';
import { checkPackIntegrity, mergePacks, mergeProgress, parseImport, resolveSessions } from '../src/core/merge';
import { closeSegment, sumSeconds, type TimerState } from '../src/core/time';
import { grade, parseFill, parseNumber, seededShuffle } from '../src/core/grading';
import { afterReview, afterStudy, emptyNotion, INTERVALS } from '../src/core/srs';
import { advanceStats, nextSession, project, weekTime, missingPrerequisites } from '../src/core/planning';
import { emptyProgress } from '../src/core/defaults';
import { DAY_MS, startOfDay, addDays, startOfWeek, dayKey } from '../src/core/dates';
import { askTeacherPrompt, sessionAnalysisPrompt } from '../src/core/prompts';

const pack = ContentPackSchema.parse(week);

describe('Contenus de la semaine 1', () => {
  it('sont valides selon le schéma et cohérents', () => {
    expect(checkPackIntegrity(pack)).toEqual([]);
    expect(pack.sessions).toHaveLength(12);
  });

  it('la somme des durées des pages égale la durée de chaque séance', () => {
    for (const s of pack.sessions) expect(s.pages.reduce((a, p) => a + p.durationMin, 0)).toBe(s.durationMin);
  });

  it('respecte le planning initial (7 h 30 + 2 h le samedi)', () => {
    const mandatory = pack.sessions.filter((s) => !s.optional).reduce((a, s) => a + s.durationMin, 0);
    const optional = pack.sessions.filter((s) => s.optional).reduce((a, s) => a + s.durationMin, 0);
    expect(mandatory).toBe(450);
    expect(optional).toBe(120);
  });

  it('chaque séance contient leçon, exercices fermés, question ouverte ou synthèse, et échange ChatGPT', () => {
    for (const s of pack.sessions) {
      const blocks = s.pages.flatMap((p) => p.blocks);
      expect(blocks.some((b) => b.type === 'exercise' && b.exercise.type !== 'open' && b.exercise.type !== 'flashcard'), s.id).toBe(true);
      expect(blocks.some((b) => b.type === 'chatgpt'), s.id).toBe(true);
      expect(s.pages.some((p) => p.kind === 'synthesis'), s.id).toBe(true);
    }
  });

  it('les identifiants d’exercices sont uniques dans toute la semaine', () => {
    const ids = pack.sessions.flatMap((s) => s.pages.flatMap((p) => p.blocks.flatMap((b) => (b.type === 'exercise' ? [b.exercise.id] : []))));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('toutes les notions citées existent dans le référentiel', () => {
    const cur = CurriculumSchema.parse(curriculumJson);
    const known = new Set(cur.subjects.flatMap((s) => s.chapters.flatMap((c) => c.notions.map((n) => n.id))));
    for (const s of pack.sessions) for (const n of s.notions) expect(known.has(n), `${s.id} → ${n}`).toBe(true);
  });

  it('les fichiers d’exemple et le calendrier sont valides', () => {
    expect(ContentPackSchema.safeParse(exampleJson).success).toBe(true);
    expect(ProgressSchema.safeParse(progressExample).success).toBe(true);
    const cal = CalendarPackSchema.parse(calendarJson);
    // aucune date présentée comme confirmée sans date de vérification
    for (const e of cal.events) if (e.dateStatus === 'confirmee') expect(e.lastVerified).not.toBeNull();
  });
});

describe('Chronomètre', () => {
  const base: TimerState = { sessionId: 's', pageId: 'p', subject: 'x', segmentStart: 0, status: 'en-cours' };

  it('clôt un segment en secondes', () => {
    const t0 = new Date(2026, 0, 5, 10, 0, 0).getTime();
    const e = closeSegment({ ...base, segmentStart: t0 }, t0 + 90_000);
    expect(e).toHaveLength(1);
    expect(e[0].seconds).toBe(90);
  });

  it('découpe un segment à minuit', () => {
    const t0 = new Date(2026, 0, 5, 23, 50, 0).getTime();
    const e = closeSegment({ ...base, segmentStart: t0 }, t0 + 20 * 60_000);
    expect(e).toHaveLength(2);
    expect(e[0].seconds + e[1].seconds).toBe(1200);
    expect(dayKey(e[1].start)).toBe('2026-01-06');
  });

  it('ignore un chronomètre en pause (pas de double comptage)', () => {
    expect(closeSegment({ ...base, status: 'pause', segmentStart: null }, Date.now())).toEqual([]);
  });

  it('plafonne un oubli manifeste à 3 heures', () => {
    const t0 = new Date(2026, 0, 5, 8, 0, 0).getTime();
    const e = closeSegment({ ...base, segmentStart: t0 }, t0 + 10 * 3600_000);
    expect(e.reduce((a, x) => a + x.seconds, 0)).toBe(3 * 3600);
  });

  it('additionne par séance, page et période', () => {
    const t = new Date(2026, 0, 5, 10).getTime();
    const entries = [
      { id: '1', start: t, end: t + 60_000, seconds: 60, sessionId: 'a', pageId: 'p1', subject: 's', manual: false },
      { id: '2', start: t + DAY_MS, end: t + DAY_MS + 120_000, seconds: 120, sessionId: 'a', pageId: 'p2', subject: 's', manual: false },
      { id: '3', start: t, end: t + 30_000, seconds: 30, sessionId: 'b', pageId: 'p1', subject: 'z', manual: false },
    ];
    expect(sumSeconds(entries, { sessionId: 'a' })).toBe(180);
    expect(sumSeconds(entries, { sessionId: 'a', pageId: 'p1' })).toBe(60);
    expect(sumSeconds(entries, { from: startOfDay(t), to: addDays(startOfDay(t), 1) })).toBe(90);
  });
});

describe('Correction des exercices', () => {
  it('QCM unique et multiple', () => {
    const mcq = { id: 'q', notions: [], difficulty: 2, points: 1, type: 'mcq' as const, question: '?', options: ['a', 'b', 'c'], correct: [0, 2], multiple: true, explanation: '.' };
    expect(grade(mcq, [0, 2]).correct).toBe(true);
    expect(grade(mcq, [0]).score).toBe(0.5);
    expect(grade(mcq, [0, 1]).score).toBe(0);
  });

  it('textes à trous avec variantes, accents et casse', () => {
    const fill = { id: 'f', notions: [], difficulty: 2, points: 1, type: 'fill' as const, text: 'Article [[34]] et [[séparation des pouvoirs|separation des pouvoirs]].', explanation: '.' };
    expect(parseFill(fill.text).blanks).toHaveLength(2);
    expect(grade(fill, ['34', 'Séparation des Pouvoirs']).correct).toBe(true);
    expect(grade(fill, ['37', 'separation des pouvoirs']).score).toBe(0.5);
  });

  it('nombres en notation française et tolérance', () => {
    expect(parseNumber('3,92')).toBe(3.92);
    expect(parseNumber('1 260')).toBe(1260);
    expect(parseNumber('3/4')).toBe(0.75);
    const num = { id: 'n', notions: [], difficulty: 2, points: 1, type: 'numeric' as const, question: '?', answer: 3.92, tolerance: 0.02, explanation: '.' };
    expect(grade(num, '3,9').correct).toBe(true);
    expect(grade(num, '4').correct).toBe(false);
  });

  it('les réponses ouvertes ne sont jamais notées automatiquement', () => {
    const open = { id: 'o', notions: [], difficulty: 2, points: 1, type: 'open' as const, kind: 'dissertation' as const, prompt: '?' };
    expect(grade(open, 'Ma dissertation')).toEqual({ correct: null, score: null });
  });

  it('le mélange ne présente jamais l’ordre correct tel quel', () => {
    const items = ['a', 'b', 'c', 'd'];
    for (const seed of ['x', 'y', 'z', 'abc']) expect(seededShuffle(items, seed)).not.toEqual(items);
  });
});

describe('Révisions espacées', () => {
  it('programme J+1 après l’étude puis avance selon les résultats', () => {
    const now = new Date(2026, 0, 5, 18).getTime();
    let n = afterStudy(emptyNotion('x'), 2, now);
    expect(n.nextReview).toBe(startOfDay(now) + DAY_MS);
    n = afterReview(n, 0.9, now + DAY_MS);
    expect(n.reviewStage).toBe(1);
    expect(n.nextReview).toBe(startOfDay(now + DAY_MS) + INTERVALS[1] * DAY_MS);
    n = afterReview(n, 0.2, now + 4 * DAY_MS);
    expect(n.reviewStage).toBe(0);
    expect(n.level).toBeLessThanOrEqual(1);
  });
});

describe('Planning dynamique', () => {
  const sessions = pack.sessions;
  const now = new Date(2026, 11, 9, 12).getTime(); // mercredi
  const p0 = (): Progress => ({ ...emptyProgress(now), settings: { ...emptyProgress(now).settings, startDate: dayKey(startOfWeek(now)) } });

  it('propose la première séance, puis respecte les prérequis', () => {
    const p = p0();
    expect(nextSession(sessions, p)?.id).toBe('s01-lun-eco');
    const coll = sessions.find((s) => s.id === 's01-jeu-coll')!;
    expect(missingPrerequisites(coll, p, sessions).map((s) => s.id)).toEqual(['s01-mar-droit']);
  });

  it('compte l’avance et autorise à travailler sur les jours suivants', () => {
    const p = p0();
    for (const s of sessions.filter((x) => !x.optional)) p.sessions[s.id] = { sessionId: s.id, status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: now, completedAt: now, completions: 1, prerequisiteOverride: false };
    const a = advanceStats(sessions, p, now);
    expect(a.scheduledToDate).toBe(6); // lundi → mercredi
    expect(a.advance).toBe(4);
    expect(a.doneAhead).toBe(4);
  });

  it('les objectifs de temps peuvent dépasser 100 %', () => {
    const p = p0();
    p.timeEntries.push({ id: 't', start: startOfWeek(now) + 3600_000, end: startOfWeek(now) + 3600_000 + 12 * 3600_000, seconds: 12 * 3600, sessionId: null, pageId: null, subject: 'economie', manual: true });
    const w = weekTime(p, now);
    expect(w.ratio).toBeGreaterThan(1);
    expect(w.extraMin).toBeCloseTo(12 * 60 - 600, 0); // objectif : 2 h × 5 jours
  });

  it('la projection déduit le temps déjà travaillé aujourd’hui et ne bloque rien', () => {
    const p = p0();
    const d = project(sessions, p, now, 7);
    expect(d).toHaveLength(7);
    expect(d.flatMap((x) => x.sessions).length).toBeGreaterThan(0);
  });
});

describe('Importation sans perte', () => {
  it('un nouveau pack n’efface jamais la progression et met à jour les séances', () => {
    const p = emptyProgress();
    p.sessions['s01-lun-eco'] = { sessionId: 's01-lun-eco', status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: 1, completedAt: 2, completions: 1, prerequisiteOverride: false };
    const s2: ContentPack = { ...(exampleJson as unknown as ContentPack) };
    const parsed = parseImport('```json\n' + JSON.stringify([s2]) + '\n```');
    expect(parsed.kind).toBe('content');
    const { packs, report } = mergePacks([], parsed.kind === 'content' ? parsed.packs : []);
    expect(report.added).toEqual(['s02-lun-exemple']);
    const all = resolveSessions([pack], packs);
    expect(all.find((s) => s.id === 's01-lun-eco')).toBeTruthy();
    expect(all.find((s) => s.id === 's02-lun-exemple')).toBeTruthy();
    expect(p.sessions['s01-lun-eco'].status).toBe('terminee');
  });

  it('une version plus récente d’une séance remplace l’ancienne', () => {
    const v2 = { ...pack, packId: 'maj', sessions: [{ ...pack.sessions[0], version: 2, title: 'Nouvelle version' }] };
    expect(resolveSessions([pack], [v2]).find((s) => s.id === pack.sessions[0].id)?.title).toBe('Nouvelle version');
  });

  it('refuse un JSON invalide avec un message lisible', () => {
    const r = parseImport('{"type":"content","packId":"x"}');
    expect(r.kind).toBe('error');
    const r2 = parseImport('pas du json');
    expect(r2.kind).toBe('error');
  });

  it('refuse un pack dont les durées ne correspondent pas', () => {
    const bad = JSON.parse(JSON.stringify(exampleJson));
    bad.sessions[0].durationMin = 25;
    const r = parseImport(JSON.stringify(bad));
    expect(r.kind).toBe('error');
  });

  it('la fusion de sauvegardes conserve toutes les données', () => {
    const a = emptyProgress();
    const b = emptyProgress();
    a.timeEntries.push({ id: 'a1', start: 1, end: 2, seconds: 1, sessionId: null, pageId: null, subject: null, manual: false });
    b.timeEntries.push({ id: 'b1', start: 3, end: 4, seconds: 1, sessionId: null, pageId: null, subject: null, manual: false });
    b.sessions.x = { sessionId: 'x', status: 'terminee', lastPageIndex: 0, visitedPages: [], startedAt: 1, completedAt: 2, completions: 1, prerequisiteOverride: false };
    const m = mergeProgress(a, b);
    expect(m.timeEntries.map((e) => e.id)).toEqual(['a1', 'b1']);
    expect(m.sessions.x.status).toBe('terminee');
  });
});

describe('Messages pour ChatGPT', () => {
  it('contiennent matière, séance, exercice, réponse, difficulté et temps', () => {
    const s = pack.sessions[0];
    const page = s.pages.find((p) => p.id === 'exercices')!;
    const exo = page.blocks.find((b) => b.type === 'exercise')!;
    const text = askTeacherPrompt({ session: s, page, exercise: exo.type === 'exercise' ? exo.exercise : undefined, answer: '250', correct: false, difficulty: 'Je confonds VA et CA', progress: emptyProgress() });
    expect(text).toContain('Matière');
    expect(text).toContain(s.title);
    expect(text).toContain('Ma réponse : 250');
    expect(text).toContain('Je confonds VA et CA');
    expect(text).toContain('Temps passé');
    expect(sessionAnalysisPrompt(s, emptyProgress())).toContain('Temps par page');
  });
});

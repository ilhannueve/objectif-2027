import { describe, it, expect } from 'vitest';
import { emptyProgress } from '../src/core/defaults';
import { migrateProgress, parseHHMM, recommendedMinutes } from '../src/core/goals';
import { planPartiels, partielProposals, examTimes, SESSION_MAX, type PartielPlan } from '../src/core/partiels';
import { buildPlan } from '../src/core/scheduler';
import { capacityOf } from '../src/core/capacity';
import type { Progress } from '../src/core/schema';
import { dayKey, parseDayKey } from '../src/core/dates';

const T = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
const fresh = (now = T(5, 11)): Progress => migrateProgress(emptyProgress(now)).progress;
const log = (p: Progress, goal: string, start: number, minutes: number) =>
  p.timeEntries.push({ id: `t${p.timeEntries.length}`, start, end: start + minutes * 60000, seconds: minutes * 60, sessionId: null, pageId: null, subject: null, manual: true, goal, activity: 'revision' });

/** Invariants qui doivent toujours être vrais. */
function checkInvariants(p: Progress, plan: PartielPlan, now: number) {
  const today = dayKey(now);
  for (const d of plan.days) {
    expect(d.date >= today).toBe(true);
    const used = d.sessions.reduce((a, s) => a + s.minutes, 0);
    expect(used).toBeLessThanOrEqual(d.capacity); // jamais de temps inventé
    for (const s of d.sessions) {
      const u = p.uniExams.find((x) => x.id === s.examId)!;
      const { start, end } = examTimes(u);
      expect(s.minutes).toBeLessThanOrEqual(SESSION_MAX); // séances de 2 h maximum
      expect(s.minutes % 15).toBe(0);
      expect(end).toBeGreaterThan(now); // pas de matière dont l'épreuve est passée
      expect(s.date <= u.date).toBe(true); // jamais après l'examen
      if (s.date === u.date) {
        // le jour même : seulement une révision finale avant l'épreuve, d'au plus 60 min
        expect(start).not.toBeNull();
        expect(s.kind).not.toBe('cours');
        expect(s.minutes).toBeLessThanOrEqual(60);
        expect(s.moment).toMatch(/avant l’épreuve|entre les épreuves/);
      }
    }
  }
  for (const s of plan.subjects) {
    if (s.status !== 'a-venir') expect(s.sessions).toHaveLength(0);
    expect(s.plannedMin).toBeLessThanOrEqual(s.remainingMin);
    expect(s.shortageMin).toBe(s.status === 'a-venir' ? Math.max(0, s.remainingMin - s.plannedMin) : 0);
  }
}

describe('Calendrier et volumes des partiels', () => {
  it('ordre chronologique exact et oraux conservés avec horaire à compléter', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    const written = plan.subjects.filter((s) => s.exam.kind === 'ecrit').map((s) => s.exam.subject);
    expect(written).toEqual([
      'Finances publiques',
      'Problèmes politiques, sociaux et environnementaux',
      'Gestion publique',
      'Statut de la fonction publique',
      'Économie',
      'Grands problèmes administratifs contemporains',
      'Note de synthèse',
      'Culture numérique',
      'Conférences de méthodes en culture administrative générale',
    ]);
    const orals = plan.subjects.filter((s) => s.exam.kind === 'oral');
    expect(orals.map((o) => o.exam.date)).toEqual(['2026-12-09', '2026-12-17']);
    expect(orals.every((o) => o.exam.start === null)).toBe(true);
  });

  it('volume calculé matière par matière selon la durée de l’épreuve (et non 36 h 30 réparties)', () => {
    const p = fresh();
    const v = Object.fromEntries(p.uniExams.map((u) => [u.subject + u.kind, recommendedMinutes(u)]));
    expect(v['Finances publiquesecrit']).toBe(135); // 1 h d'épreuve
    expect(v['Statut de la fonction publiqueecrit']).toBe(210); // 2 h
    expect(v['Économieecrit']).toBe(285); // 3 h
    expect(v['Exposé-discussion oraloral']).toBe(90);
    expect(p.goals.find((g) => g.id === 'partiel-eco')!.hours).toBe(4.75);
    expect(parseHHMM('14h30')).toBe(870);
    expect(parseHHMM('9:00')).toBe(540);
  });

  it('le planning commence aujourd’hui et couvre jusqu’au dernier examen', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    expect(plan.days[0].date).toBe('2026-12-05');
    expect(plan.days[plan.days.length - 1].date).toBe('2026-12-17');
    expect(plan.days).toHaveLength(13);
  });
});

describe('Calcul du temps disponible', () => {
  it('2 h par jour en semaine, week-ends non travaillés par défaut', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    expect(plan.totals.availableMin).toBe(9 * 120);
    expect(plan.days.filter((d) => d.isWeekend).every((d) => d.capacity === 0)).toBe(true);
  });

  it('affiche le manque d’heures sans inventer de disponibilité', () => {
    const p = fresh();
    const plan = planPartiels(p, [], T(5, 11));
    expect(plan.totals.plannedMin).toBeLessThanOrEqual(plan.totals.availableMin);
    expect(plan.totals.shortageMin).toBe(plan.totals.remainingMin - plan.totals.plannedMin);
    expect(plan.totals.shortageMin).toBeGreaterThan(0);
    const before = JSON.stringify(p.availability);
    const prop = partielProposals(p, [], T(5, 11), plan);
    expect(JSON.stringify(p.availability)).toBe(before); // proposer n'applique rien
    expect(prop.weekends.map((w) => w.date)).toEqual(['2026-12-05', '2026-12-06', '2026-12-12', '2026-12-13']);
    expect(prop.weekends.every((w) => w.gainMin > 0 && w.gainMin <= 120)).toBe(true);
  });

  it('activer un week-end ajoute exactement ce temps', () => {
    const p = fresh();
    const a = planPartiels(p, [], T(5, 11));
    p.availability.exceptions.push({ date: '2026-12-12', minutes: 120 });
    const b = planPartiels(p, [], T(5, 11));
    expect(b.totals.availableMin - a.totals.availableMin).toBe(120);
    expect(b.days.find((d) => d.date === '2026-12-12')!.sessions.length).toBeGreaterThan(0);
  });

  it('avec assez de disponibilités, tout le volume est planifié et aucun manque n’est affiché', () => {
    const p = fresh();
    const prop = partielProposals(p, [], T(5, 11), planPartiels(p, [], T(5, 11)));
    const c = prop.combined!;
    for (const d of c.weekendDates) p.availability.exceptions.push({ date: d, minutes: 120 });
    for (const d of c.dates) p.availability.exceptions.push({ date: d, minutes: 120 + c.minutes });
    const plan = planPartiels(p, [], T(5, 11));
    expect(plan.totals.shortageMin).toBeLessThan(15);
    checkInvariants(p, plan, T(5, 11));
  });

  it('répartition équitable quand le temps manque (pas de matière sacrifiée)', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    for (const s of plan.subjects) expect(s.plannedMin).toBeGreaterThan(0);
  });
});

describe('Respect des horaires des épreuves', () => {
  it('révision finale le matin d’un examen de l’après-midi, jamais le matin d’un examen du matin', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    const day = (d: string) => plan.days.find((x) => x.date === d)!;
    expect(day('2026-12-09').sessions.some((s) => s.goalId === 'partiel-fp' && /avant l’épreuve de 15h/.test(s.moment))).toBe(true);
    expect(day('2026-12-11').sessions.some((s) => s.goalId === 'partiel-gp')).toBe(false); // examen à 9 h
    expect(day('2026-12-11').sessions.some((s) => s.goalId === 'partiel-sfp' && /entre les épreuves \(12h–14h\)/.test(s.moment))).toBe(true);
    expect(day('2026-12-14').sessions.some((s) => s.goalId === 'partiel-eco')).toBe(false);
    // le jour d'un oral à horaire inconnu : pas de révision de cet oral ce jour-là
    expect(day('2026-12-09').sessions.some((s) => s.goalId === 'partiel-oral1')).toBe(false);
  });

  it('après une épreuve, le temps du jour va aux examens suivants', () => {
    const plan = planPartiels(fresh(), [], T(5, 11));
    const after = plan.days.find((x) => x.date === '2026-12-10')!.sessions.filter((s) => /après l’épreuve \(fin à 17h\)/.test(s.moment));
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((s) => s.goalId !== 'partiel-ppse')).toBe(true);
  });

  it('pendant une épreuve : matière en cours, aucune révision de cette matière', () => {
    const plan = planPartiels(fresh(T(10, 15)), [], T(10, 15));
    const ppse = plan.subjects.find((s) => s.exam.goalId === 'partiel-ppse')!;
    expect(ppse.status).toBe('en-cours');
    expect(ppse.sessions).toHaveLength(0);
  });

  it('modifier l’heure d’un examen recalcule le planning', () => {
    const p = fresh();
    p.uniExams = p.uniExams.map((u) => (u.goalId === 'partiel-ppse' ? { ...u, start: '09:00', end: '12:00' } : u));
    const plan = planPartiels(p, [], T(5, 11));
    expect(plan.days.find((d) => d.date === '2026-12-10')!.sessions.some((s) => s.goalId === 'partiel-ppse')).toBe(false);
  });

  it('chaque séance indique matière, chapitre, type d’exercice, durée et moment', () => {
    const p = fresh();
    p.uniExams = p.uniExams.map((u) => (u.goalId === 'partiel-gp' ? { ...u, chapters: ['Ch. 1 Budget', 'Ch. 2 Performance', 'Ch. 3 RH'] } : u.goalId === 'partiel-gpac' ? { ...u, chapters: [] } : u));
    const plan = planPartiels(p, [], T(5, 11));
    const gp = plan.subjects.find((s) => s.exam.goalId === 'partiel-gp')!;
    expect(gp.sessions.length).toBeGreaterThan(0);
    for (const s of gp.sessions) {
      expect(s.subject).toBe('Gestion publique');
      expect(s.activity.length).toBeGreaterThan(10);
      expect(s.chapter).not.toMatch(/À renseigner/);
      expect(s.minutes).toBeGreaterThan(0);
      expect(s.moment.length).toBeGreaterThan(3);
    }
    const noCh = plan.subjects.find((s) => s.exam.goalId === 'partiel-gpac')!;
    expect(noCh.sessions[0].chapter).toMatch(/À renseigner/); // aucun chapitre inventé
  });
});

describe('Simulation complète du 5 au 17 décembre 2026', () => {
  it('séances réalisées chaque jour : invariants respectés, matières retirées après leur examen, temps redistribué', () => {
    const p = fresh();
    // l'utilisateur active les deux week-ends et fait exactement ce que le planning propose
    for (const d of ['2026-12-05', '2026-12-06', '2026-12-12', '2026-12-13']) p.availability.exceptions.push({ date: d, minutes: 120 });
    const seenDone = new Set<string>();
    for (let day = 5; day <= 17; day++) {
      const morning = T(day, day === 5 ? 11 : 8);
      const plan = planPartiels(p, [], morning);
      checkInvariants(p, plan, morning);
      expect(plan.days[0].date).toBe(dayKey(morning));
      // matières dont l'épreuve est passée : retirées des priorités, historique conservé
      for (const s of plan.subjects) {
        if (s.end <= morning) {
          expect(s.status).toBe('termine');
          expect(s.sessions).toHaveLength(0);
          seenDone.add(s.exam.goalId);
        }
      }
      // réaliser les séances du jour : révisions finales le matin, le reste en fin de journée
      for (const s of plan.days[0].sessions) {
        const evening = /avant l’épreuve|entre les épreuves/.test(s.moment) ? T(day, 9) : T(day, 20);
        log(p, s.goalId, evening, s.minutes);
      }
      // juste après chaque épreuve du jour, le planning ne propose plus la matière
      for (const u of p.uniExams.filter((x) => x.date === dayKey(morning) && x.start)) {
        const justAfter = examTimes(u).end + 60_000;
        const pl = planPartiels(p, [], justAfter);
        checkInvariants(p, pl, justAfter);
        expect(pl.subjects.find((s) => s.exam.id === u.id)!.status).toBe('termine');
        expect(pl.days.flatMap((d) => d.sessions).some((s) => s.examId === u.id)).toBe(false);
      }
    }
    expect(seenDone.size).toBeGreaterThanOrEqual(9);
    // le temps a bien été réparti sur toutes les matières
    const final = planPartiels(p, [], T(18, 9));
    for (const s of final.subjects) {
      expect(s.status).toBe('termine');
      expect(s.workedMin).toBeGreaterThan(0);
    }
    // aucun temps de révision n'a été enregistré après l'examen de sa matière
    for (const e of p.timeEntries) {
      const u = p.uniExams.find((x) => x.goalId === e.goal)!;
      expect(e.start).toBeLessThan(examTimes(u).end);
    }
  });

  it('une journée sans travail est reportée sur les jours suivants (rien n’est perdu)', () => {
    const p = fresh();
    const a = planPartiels(p, [], T(7, 8));
    const b = planPartiels(p, [], T(8, 8)); // rien fait le 7
    const sum = (pl: PartielPlan, g: string) => pl.subjects.find((s) => s.exam.goalId === g)!.remainingMin;
    expect(sum(b, 'partiel-ppse')).toBe(sum(a, 'partiel-ppse'));
    expect(b.totals.remainingMin).toBe(a.totals.remainingMin);
  });

  it('une matière non révisée reste dans l’historique avec son reste', () => {
    const p = fresh();
    log(p, 'partiel-fp', T(7, 18), 30);
    const plan = planPartiels(p, [], T(10, 8));
    const fp = plan.subjects.find((s) => s.exam.goalId === 'partiel-fp')!;
    expect(fp.status).toBe('termine');
    expect(fp.workedMin).toBe(30);
    expect(fp.remainingMin).toBe(105);
  });

  it('le travail réalisé met à jour les heures restantes et la progression', () => {
    const p = fresh();
    const a = planPartiels(p, [], T(7, 8));
    log(p, 'partiel-gp', T(7, 8), 60);
    const b = planPartiels(p, [], T(7, 9, 1));
    const gp = (pl: PartielPlan) => pl.subjects.find((s) => s.exam.goalId === 'partiel-gp')!;
    expect(gp(b).workedMin).toBe(60);
    expect(gp(b).remainingMin).toBe(gp(a).remainingMin - 60);
    expect(b.days[0].capacity).toBe(60); // le temps fait aujourd'hui est déduit du jour
  });

  it('les autres écrans utilisent la même répartition', () => {
    const p = fresh();
    const pp = planPartiels(p, [], T(5, 11));
    const global = buildPlan(p, [], T(5, 11));
    for (const d of pp.days) {
      const g = global.days.find((x) => x.date === d.date)!;
      const a = d.sessions.reduce((x, s) => x + s.minutes, 0);
      const b = g.items.filter((i) => i.goal.startsWith('partiel')).reduce((x, i) => x + i.minutes, 0);
      expect(b).toBe(a);
    }
    expect(capacityOf(p.availability, '2026-12-07')).toBe(120);
    expect(parseDayKey('2026-12-17').getDate()).toBe(17);
  });
});

describe('Vérifications demandées avant la fusion', () => {
  it('2 h quotidiennes : jamais dépassées sans disponibilité ajoutée, et rien n’est marqué supplémentaire', () => {
    const p = fresh();
    const plan = planPartiels(p, [], T(5, 11));
    for (const d of plan.days) {
      const used = d.sessions.reduce((a, s) => a + s.minutes, 0);
      expect(used).toBeLessThanOrEqual(d.isWeekend ? 0 : 120);
      expect(d.normalMin).toBe(d.isWeekend ? 0 : 120);
      expect(d.extraMin).toBe(0);
      expect(d.sessions.every((s) => !s.overtime && s.extraKind === null)).toBe(true);
    }
    expect(plan.totals.normalAvailableMin).toBe(9 * 120);
    expect(plan.totals.extraPlannedMin).toBe(0);
  });

  it('heures supplémentaires distinguées : au-delà de 2 h en semaine, et journées de week-end activées', () => {
    const p = fresh();
    p.availability.exceptions.push({ date: '2026-12-08', minutes: 240 }, { date: '2026-12-06', minutes: 120 });
    const plan = planPartiels(p, [], T(5, 11));
    const d8 = plan.days.find((d) => d.date === '2026-12-08')!;
    expect(d8.sessions.reduce((a, s) => a + s.minutes, 0)).toBe(240);
    expect(d8.extraMin).toBe(120); // 2 h normales + 2 h supplémentaires
    expect(d8.sessions.filter((s) => s.extraKind === 'heures-sup').reduce((a, s) => a + s.extraMin, 0)).toBe(120);
    let cum = 0;
    for (const s of d8.sessions) {
      cum += s.minutes;
      if (cum <= 120) expect(s.extraKind).toBeNull();
    }
    const d6 = plan.days.find((d) => d.date === '2026-12-06')!;
    expect(d6.extraMin).toBe(120);
    expect(d6.sessions.every((s) => s.extraKind === 'week-end')).toBe(true);
    expect(plan.totals.extraPlannedMin).toBe(240);
    expect(plan.totals.normalAvailableMin).toBe(9 * 120);
  });

  it('redistribution après chaque examen : le temps libéré va aux examens suivants', () => {
    const p = fresh();
    p.availability.exceptions.push({ date: '2026-12-09', minutes: 240 });
    const before = planPartiels(p, [], T(9, 8));
    const after = planPartiels(p, [], T(9, 16, 5)); // finances publiques terminée (15h–16h)
    expect(before.subjects.find((s) => s.exam.goalId === 'partiel-fp')!.status).toBe('a-venir');
    expect(after.subjects.find((s) => s.exam.goalId === 'partiel-fp')!.status).toBe('termine');
    expect(after.days.flatMap((d) => d.sessions).some((s) => s.goalId === 'partiel-fp')).toBe(false);
    const fpMinutesBefore = before.days.flatMap((d) => d.sessions).filter((s) => s.goalId === 'partiel-fp').reduce((a, s) => a + s.minutes, 0);
    expect(fpMinutesBefore).toBeGreaterThan(0);
    // le reste de la journée du 9 (après 16 h) est utilisé pour d'autres matières
    expect(after.days[0].sessions.length).toBeGreaterThan(0);
    expect(after.days[0].sessions.every((s) => s.goalId !== 'partiel-fp')).toBe(true);
    // et le total planifié pour les matières suivantes n'a pas diminué
    const next = (pl: PartielPlan) => pl.subjects.filter((s) => s.exam.date > '2026-12-09').reduce((a, s) => a + s.plannedMin, 0);
    expect(next(after)).toBeGreaterThanOrEqual(next(before) - 60);
  });

  it('heures non réalisées : visibles dans l’historique, dans le planning général et jamais effacées', () => {
    const p = fresh();
    log(p, 'partiel-sfp', T(8, 18), 45);
    const now = T(12, 10);
    const pp = planPartiels(p, [], now);
    const sfp = pp.subjects.find((s) => s.exam.goalId === 'partiel-sfp')!;
    expect(sfp.status).toBe('termine');
    expect(sfp.workedMin).toBe(45);
    expect(sfp.remainingMin).toBe(210 - 45);
    const g = buildPlan(p, [], now).goals.find((x) => x.goal.id === 'partiel-sfp')!;
    expect(g.state).toBe('echeance-passee');
    expect(g.workedMin).toBe(45);
    expect(g.remainingMin).toBe(165);
    expect(p.timeEntries).toHaveLength(1);
  });

  it('le planning général reprend exactement le planning des partiels, jour par jour et matière par matière', () => {
    for (const [now, extra] of [[T(5, 11), []], [T(8, 8), [{ date: '2026-12-08', minutes: 300 }]], [T(12, 9), [{ date: '2026-12-12', minutes: 120 }]], [T(16, 13), []]] as [number, { date: string; minutes: number }[]][]) {
      const p = fresh(now);
      p.availability.exceptions.push(...extra);
      const pp = planPartiels(p, [], now);
      const global = buildPlan(p, [], now);
      for (const d of pp.days) {
        const agg = new Map<string, number>();
        for (const s of d.sessions) agg.set(s.goalId, (agg.get(s.goalId) || 0) + s.minutes);
        const g = global.days.find((x) => x.date === d.date)!;
        const gAgg = new Map(g.items.filter((i) => i.goal.startsWith('partiel')).map((i) => [i.goal, i.minutes]));
        expect(Object.fromEntries(gAgg)).toEqual(Object.fromEntries(agg));
        // aucun autre objectif ne prend de temps pendant les partiels
        expect(g.items.every((i) => i.goal.startsWith('partiel'))).toBe(true);
      }
      for (const s of pp.subjects) expect(global.goals.find((x) => x.goal.id === s.exam.goalId)!.deficitMin).toBe(s.shortageMin);
    }
  });

  it('reprise INET et Banque de France le 18 décembre, pas avant', () => {
    const p = fresh();
    const plan = buildPlan(p, [], T(5, 11));
    const goalsOn = (d: string) => plan.days.find((x) => x.date === d)!.items.map((i) => i.goal);
    for (const d of plan.days.filter((x) => x.date < '2026-12-18')) expect(d.items.every((i) => i.goal.startsWith('partiel'))).toBe(true);
    expect(goalsOn('2026-12-18').some((g) => g.startsWith('bdf'))).toBe(true);
    const week = plan.days.filter((d) => d.date >= '2026-12-18' && d.date <= '2026-12-24').flatMap((d) => d.items.map((i) => i.goal));
    for (const g of ['inet', 'bdf-aptitude', 'bdf-dossier', 'bdf-anglais', 'bdf-eco']) expect(week).toContain(g);
    expect(p.goals.filter((g) => (g.track === 'bdf' && g.id !== 'bdf-consolidation') || g.id === 'inet').every((g) => g.startDate === '2026-12-18')).toBe(true);
    expect(p.goals.find((g) => g.id === 'bdf-consolidation')!.startDate).toBe('2027-03-01'); // examens blancs : en fin de préparation
  });

  it('migration des données v0.2 (ancienne répartition de 36 h 30) sans perte', () => {
    const v2 = fresh();
    const old: Record<string, number> = { 'partiel-fp': 3, 'partiel-oral1': 2, 'partiel-ppse': 4.5, 'partiel-gp': 4.5, 'partiel-sfp': 3, 'partiel-eco': 5, 'partiel-gpac': 3.5, 'partiel-ns': 4, 'partiel-cn': 2, 'partiel-cmcag': 3, 'partiel-oral2': 2 };
    v2.dataVersion = 2;
    v2.goals = v2.goals.map((g) => (old[g.id] !== undefined ? { ...g, hours: g.id === 'partiel-gp' ? 6 : old[g.id] } : g)); // GP modifié par l'utilisateur
    log(v2, 'partiel-fp', T(5, 9), 30);
    v2.writings.push({ id: 'w1', type: 'qrc', title: 'QRC', subject: null, goal: null, prompt: '', text: 'texte', createdAt: 1, updatedAt: 1, seconds: 0, limitMin: null, versions: [], correction: null });
    const { progress, changed, notes } = migrateProgress(v2);
    expect(changed).toBe(true);
    expect(progress.dataVersion).toBe(7);
    expect(progress.goals.find((g) => g.id === 'partiel-fp')!.hours).toBe(2.25); // recalculé
    expect(progress.goals.find((g) => g.id === 'partiel-gp')!.hours).toBe(6); // choix de l'utilisateur conservé
    expect(progress.timeEntries).toHaveLength(1);
    expect(progress.writings).toHaveLength(1);
    expect(progress.uniExams.every((u) => Array.isArray(u.chapters))).toBe(true);
    expect(notes.join(' ')).toMatch(/matière par matière/);
  });

  it('migration v5 → v7 : chapitres des cours du pack et du master ajoutés sans écraser une saisie', () => {
    const a = fresh();
    a.dataVersion = 5;
    a.uniExams = a.uniExams.map((u) => (u.id === 'ue-gp' ? { ...u, chapters: ['Mon chapitre GP'] } : u.id === 'ue-fp' ? u : { ...u, chapters: [] }));
    const { progress, notes } = migrateProgress(a);
    const ch = (id: string) => progress.uniExams.find((u) => u.id === id)!.chapters;
    expect(ch('ue-ppse')).toHaveLength(8);
    expect(ch('ue-sfp')).toHaveLength(4);
    expect(ch('ue-eco')).toHaveLength(14);
    expect(ch('ue-cn')).toHaveLength(12);
    expect(ch('ue-gp')).toEqual(['Mon chapitre GP']);
    expect(ch('ue-gpac')).toHaveLength(6); // master : socle transversal (programme détaillé non retrouvé)
    expect(ch('ue-cmcag')).toHaveLength(6);
    expect(ch('ue-ns')).toHaveLength(4);
    expect(ch('ue-oral1')).toEqual([]);
    expect(notes.join(' ')).toMatch(/Chapitres de vos cours/);
    expect(fresh().uniExams.find((u) => u.id === 'ue-eco')!.chapters).toHaveLength(14);
  });

  it('migration v3 → v4 : chapitres du cours de finances publiques ajoutés seulement si la liste est vide', () => {
    const a = fresh();
    a.dataVersion = 3;
    a.uniExams = a.uniExams.map((u) => ({ ...u, chapters: [] }));
    const r1 = migrateProgress(a);
    const fp = r1.progress.uniExams.find((u) => u.id === 'ue-fp')!;
    expect(fp.chapters).toHaveLength(6);
    expect(fp.chapters[0]).toMatch(/consentement/);
    // oraux : sujet non communiqué, rien n'est inventé
    expect(r1.progress.uniExams.filter((u) => ['ue-oral1', 'ue-oral2'].includes(u.id)).every((u) => u.chapters.length === 0)).toBe(true);
    const b = fresh();
    b.dataVersion = 3;
    b.uniExams = b.uniExams.map((u) => (u.id === 'ue-fp' ? { ...u, chapters: ['Mon chapitre'] } : u));
    expect(migrateProgress(b).progress.uniExams.find((u) => u.id === 'ue-fp')!.chapters).toEqual(['Mon chapitre']);
  });

  it('les séances de finances publiques suivent les 6 thèmes du cours, jusqu’au 9 décembre', () => {
    const p = fresh();
    p.availability.exceptions = [{ date: '2026-12-05', minutes: 180 }, { date: '2026-12-06', minutes: 180 }]; // week-end activé
    const plan = planPartiels(p, [], T(5, 8));
    const fp = plan.subjects.find((s) => s.exam.id === 'ue-fp')!;
    expect(fp.sessions.length).toBeGreaterThan(0);
    expect(fp.sessions.every((s) => s.date <= '2026-12-09')).toBe(true);
    expect(fp.sessions.some((s) => /Thème/.test(s.chapter))).toBe(true);
  });
});

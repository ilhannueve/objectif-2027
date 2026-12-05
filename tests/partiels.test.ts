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
    p.uniExams = p.uniExams.map((u) => (u.goalId === 'partiel-gp' ? { ...u, chapters: ['Ch. 1 Budget', 'Ch. 2 Performance', 'Ch. 3 RH'] } : u));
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
    const noCh = plan.subjects.find((s) => s.exam.goalId === 'partiel-eco')!;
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

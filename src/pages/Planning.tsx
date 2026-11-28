import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Button, Card, SectionTitle, Segmented, Stat } from '../components/ui';
import { DAY_NAMES, addDays, formatDateFr, formatDuration, startOfDay, startOfWeek } from '../core/dates';
import { GROUPS, groupOf } from '../core/subjects';
import { advanceStats, plannedMinutesForWeekday, plannedWeekMinutes, project } from '../core/planning';
import { sumSeconds } from '../core/time';
import type { PlanItem, Settings } from '../core/schema';
import { DEFAULT_WEEKLY_PLAN } from '../core/defaults';

export function Planning() {
  const { progress, sessions, now, setSettings } = useStore();
  const s = progress.settings;
  const projection = useMemo(() => project(sessions, progress, now, 14), [sessions, progress, now]);
  const adv = advanceStats(sessions, progress, now);
  const base = s.weeklyPlan.reduce((a, d, i) => a + (i === 5 && !s.includeSaturday ? 0 : d.reduce((x, it) => x + it.minutes, 0)), 0);

  const setDay = (i: number, items: PlanItem[]) => setSettings({ weeklyPlan: s.weeklyPlan.map((d, j) => (j === i ? items : d)) });

  const history = Array.from({ length: 8 }, (_, k) => {
    const from = addDays(startOfWeek(now), -7 * (7 - k));
    return { from, secs: sumSeconds(progress.timeEntries, { from, to: addDays(from, 7) }) };
  });

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Planning</h1>
        <p className="muted mt-1">Entièrement personnalisable, sans horaire imposé. Les objectifs sont indicatifs et peuvent être dépassés.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Objectif hebdo" value={formatDuration(plannedWeekMinutes(s) * 60)} sub={`base ${formatDuration(base * 60)} · mode ${s.mode}`} />
        <Stat label="Avance" value={adv.advance > 0 ? `+${adv.advance}` : String(adv.advance)} sub="séances par rapport au planning initial" color={adv.advance >= 0 ? '#16a34a' : undefined} />
        <Stat label="Faites en avance" value={adv.doneAhead} sub="séances de jours/semaines suivants" />
        <Stat label="En attente" value={adv.pendingFromSchedule} sub="à reprendre quand vous voulez" />
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <div className="mb-1 text-sm font-semibold">Mode</div>
            <Segmented<Settings['mode']> value={s.mode} onChange={(mode) => setSettings({ mode })} options={[{ value: 'minimum', label: 'Minimum (10-20 min)' }, { value: 'normal', label: 'Normal' }, { value: 'intensif', label: 'Intensif (×1,5)' }]} />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="h-5 w-5" checked={s.includeSaturday} onChange={(e) => setSettings({ includeSaturday: e.target.checked })} /> Inclure le samedi facultatif
          </label>
          <label className="text-sm font-semibold">
            Début de la préparation
            <input type="date" className="input mt-1 !w-auto" value={s.startDate} onChange={(e) => e.target.value && setSettings({ startDate: e.target.value })} />
          </label>
        </div>
      </Card>

      <section>
        <SectionTitle action={<Button variant="ghost" onClick={() => setSettings({ weeklyPlan: DEFAULT_WEEKLY_PLAN.map((d) => d.map((i) => ({ ...i }))) })}>Rétablir le programme initial</Button>}>
          Semaine type
        </SectionTitle>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {s.weeklyPlan.map((items, i) => (
            <Card key={i} className={`!p-4 ${i === 5 && !s.includeSaturday ? 'opacity-50' : ''}`}>
              <div className="mb-2 flex items-center justify-between">
                <div className="font-bold">{DAY_NAMES[i]}</div>
                <div className="muted text-xs">{items.reduce((a, it) => a + it.minutes, 0)} min</div>
              </div>
              <div className="space-y-2">
                {items.map((it, k) => (
                  <div key={k} className="flex items-center gap-1.5">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: groupOf(it.subject).color }} />
                    <select className="input !py-1.5 !text-sm" value={it.subject} onChange={(e) => setDay(i, items.map((x, j) => (j === k ? { ...x, subject: e.target.value, label: groupOf(e.target.value).name } : x)))}>
                      {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                    <input type="number" min={0} step={5} inputMode="numeric" className="input !w-20 !py-1.5 !text-sm" value={it.minutes} onChange={(e) => setDay(i, items.map((x, j) => (j === k ? { ...x, minutes: Math.max(0, Number(e.target.value) || 0) } : x)))} aria-label="Minutes" />
                    <button className="h-9 w-9 shrink-0 rounded-lg text-ink-soft hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => setDay(i, items.filter((_, j) => j !== k))} aria-label="Supprimer">✕</button>
                  </div>
                ))}
                {!items.length && <div className="muted text-sm">Repos ou travail libre</div>}
                <button className="text-sm font-semibold text-eco" onClick={() => setDay(i, [...items, { subject: 'revision', minutes: 30, label: 'Révisions' }])}>+ Ajouter un créneau</button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Projection des 14 prochains jours</SectionTitle>
        <p className="muted -mt-1 mb-3 text-sm">Recalculée à chaque séance terminée ou minute travaillée. Le temps déjà fait aujourd’hui est déduit.</p>
        <Card className="!p-2">
          {projection.map((d) => (
            <div key={d.date} className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3 last:border-0 dark:border-white/5">
              <div className="w-36 shrink-0 text-sm font-semibold capitalize">{d.date === startOfDay(now) ? 'Aujourd’hui' : formatDateFr(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
              <div className="muted w-20 shrink-0 text-xs">{plannedMinutesForWeekday(s, (new Date(d.date).getDay() + 6) % 7)} min</div>
              <div className="flex flex-1 flex-wrap gap-1.5">
                {d.sessions.length ? d.sessions.map((x) => (
                  <Link key={x.id} to={`/seance/${x.id}`} className="rounded-lg px-2 py-1 text-xs font-semibold" style={{ background: groupOf(x.subject).color + '22', color: groupOf(x.subject).color }}>{x.title}</Link>
                )) : <span className="muted text-xs">—</span>}
              </div>
            </div>
          ))}
        </Card>
      </section>

      <section>
        <SectionTitle>Historique (8 semaines)</SectionTitle>
        <Card>
          <div className="flex h-36 items-end gap-2">
            {history.map((h) => {
              const target = plannedWeekMinutes(s) * 60;
              const max = Math.max(target, ...history.map((x) => x.secs), 1);
              return (
                <div key={h.from} className="flex flex-1 flex-col items-center gap-1">
                  <div className="text-[10px] muted">{h.secs ? formatDuration(h.secs) : ''}</div>
                  <div className="relative w-full flex-1">
                    <div className="absolute w-full border-t-2 border-dashed border-slate-300 dark:border-white/20" style={{ bottom: `${(target / max) * 100}%` }} />
                    <div className="absolute bottom-0 w-full rounded-lg bg-coll" style={{ height: `${(h.secs / max) * 100}%` }} />
                  </div>
                  <div className="muted text-[10px]">{formatDateFr(h.from, { day: 'numeric', month: 'short' })}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
    </div>
  );
}

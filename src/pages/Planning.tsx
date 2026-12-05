import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { usePlan, suggestionFor } from '../state/usePlan';
import { Button, Card, SectionTitle, Stat, Badge, cx, ProgressBar, Empty } from '../components/ui';
import { DAY_NAMES, addDays, dayKey, formatDateFr, parseDayKey, startOfDay, startOfWeek } from '../core/dates';
import { deltaVsInitial, minutesLabel, overloadProposal, snapshotPlan, capacityOf, type PlanDay } from '../core/scheduler';
import { ACTIVITY_LABELS, TRACK_COLORS, TRACK_LABELS, goalOfEntry } from '../core/goals';
import type { Goal } from '../core/schema';
import { uid } from '../core/uid';

type Tab = 'actualise' | 'initial' | 'historique' | 'objectifs' | 'dispos';

export function Planning() {
  const [tab, setTab] = useState<Tab>('actualise');
  const store = useStore();
  const { progress, now, update, sessions } = store;
  const plan = usePlan();
  const today = dayKey(now);
  const goals = new Map(progress.goals.map((g) => [g.id, g]));
  const delta = deltaVsInitial(progress, sessions, now);
  const todayPlan = plan.days[0];
  const ws = startOfWeek(now);
  const weekKeys = Array.from({ length: 7 }, (_, i) => dayKey(addDays(ws, i)));
  const workedOn = (from: number, to: number) => progress.timeEntries.filter((e) => e.start >= from && e.start < to).reduce((a, e) => a + e.seconds / 60, 0);
  const workedToday = workedOn(startOfDay(now), addDays(startOfDay(now), 1));
  const weekPlanned = weekKeys.filter((d) => d >= today).reduce((a, d) => a + (plan.days.find((x) => x.date === d)?.items.reduce((x, i) => x + i.minutes, 0) || 0), 0) + workedOn(ws, startOfDay(now));
  const weekWorked = workedOn(ws, addDays(ws, 7));
  const proposal = overloadProposal(progress, plan, now, sessions);

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Planning dynamique</h1>
        <p className="muted mt-1">Recalculé automatiquement après chaque minute travaillée : l’avance rapproche les séances suivantes, le retard les reporte, rien n’est supprimé.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Aujourd’hui" value={minutesLabel(workedToday)} sub={`prévu : ${minutesLabel(workedToday + (todayPlan?.items.reduce((a, i) => a + i.minutes, 0) || 0))}`} />
        <Stat label="Cette semaine" value={minutesLabel(weekWorked)} sub={`objectif : ${minutesLabel(weekPlanned)}`} />
        <Stat label="Avance / retard" value={delta ? (delta.delta >= 0 ? '+' : '') + minutesLabel(delta.delta) : '—'} sub="par rapport au planning initial" color={delta && delta.delta >= 0 ? '#16a34a' : '#D77878'} />
        <Stat label="Capacité" value={`${minutesLabel(progress.availability.weekly.reduce((a, b) => a + b, 0))}/sem.`} sub="hors exceptions" />
      </div>

      {plan.warnings.length > 0 && (
        <Card className="border-2 border-fin/40">
          <div className="font-bold text-fin">⚠️ {plan.warnings[0]}</div>
          <ul className="mt-2 space-y-1 text-sm">
            {plan.overload.slice(0, 6).map((o) => (
              <li key={o.goal}>• {goals.get(o.goal)?.name} : {minutesLabel(o.deficitMin)} non placées avant le {formatDateFr(o.deadline)}</li>
            ))}
          </ul>
          {proposal.length > 0 && (
            <div className="mt-3 rounded-xl bg-slate-100 p-3 text-sm dark:bg-white/5">
              <div className="mb-1 font-semibold">Proposition de réorganisation (à valider : seules vos disponibilités réelles comptent)</div>
              <div className="flex flex-wrap gap-1.5">
                {proposal.map((x) => (
                  <span key={x.date} className="rounded-lg bg-white px-2 py-1 text-xs dark:bg-white/10">{formatDateFr(x.date, { weekday: 'short', day: 'numeric' })} : {minutesLabel(x.minutes)}</span>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button onClick={() => update((p) => ({ ...p, availability: { ...p.availability, exceptions: [...p.availability.exceptions.filter((e) => !proposal.some((x) => x.date === e.date)), ...proposal.map((x) => ({ ...x, note: 'Réorganisation acceptée' }))] } }))}>Appliquer ces disponibilités</Button>
                <Button variant="soft" onClick={() => setTab('dispos')}>Ajuster moi-même</Button>
                <Button variant="ghost" onClick={() => setTab('objectifs')}>Réduire des objectifs</Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
        {([['actualise', '📅 Planning actualisé'], ['initial', '📌 Planning initial'], ['historique', '🕘 Historique'], ['objectifs', '🎯 Objectifs'], ['dispos', '🗓️ Disponibilités']] as [Tab, string][]).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={cx('min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold', tab === t ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-slate-100 dark:bg-white/10')}>{l}</button>
        ))}
      </div>

      {tab === 'actualise' && <DaysList days={plan.days.slice(0, 28)} />}
      {tab === 'initial' && (
        <section>
          {progress.initialPlan ? (
            <>
              <p className="muted mb-3 text-sm">Figé le {formatDateFr(progress.initialPlan.createdAt)}. Comparaison du prévu initial et du réel jour par jour.</p>
              <Card className="!p-2">
                {progress.initialPlan.days.filter((d) => d.date <= dayKey(addDays(startOfDay(now), 21))).map((d) => {
                  const planned = d.items.reduce((a, i) => a + i.minutes, 0);
                  const from = parseDayKey(d.date).getTime();
                  const real = d.date <= today ? workedOn(from, addDays(from, 1)) : null;
                  return (
                    <div key={d.date} className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3 text-sm last:border-0 dark:border-white/5">
                      <span className="w-32 font-semibold capitalize">{formatDateFr(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                      <span className="w-24">prévu {minutesLabel(planned)}</span>
                      {real !== null && <span className={cx('w-28 font-semibold', real >= planned ? 'text-emerald-600' : 'text-ink-soft')}>réel {minutesLabel(real)}</span>}
                      <span className="flex flex-1 flex-wrap gap-1">{d.items.map((i) => <GoalChip key={i.goal} id={i.goal} minutes={i.minutes} />)}</span>
                    </div>
                  );
                })}
              </Card>
            </>
          ) : <Empty>Le planning initial sera figé automatiquement.</Empty>}
          <Button variant="ghost" className="mt-3" onClick={() => window.confirm('Remplacer le planning initial par le planning actualisé ? (l’historique réel est conservé)') && update((p) => ({ ...p, initialPlan: snapshotPlan(plan, Date.now()) }))}>Refiger le planning initial à partir d’aujourd’hui</Button>
        </section>
      )}
      {tab === 'historique' && <History />}
      {tab === 'objectifs' && <GoalsEditor />}
      {tab === 'dispos' && <AvailabilityEditor />}
      <p className="muted text-xs">Astuce : chaque séance ou chronomètre est imputé à un objectif (sélecteur « Compté pour » dans le chronomètre) ; c’est ce qui fait avancer le planning.</p>
    </div>
  );
}

export function GoalChip({ id, minutes }: { id: string; minutes?: number }) {
  const { progress } = useStore();
  const g = progress.goals.find((x) => x.id === id);
  const color = g?.color || (g ? TRACK_COLORS[g.track] : '#64748b');
  return (
    <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold" style={{ background: color + '1f', color }}>
      {g?.name.replace(/^Partiel — |^Banque de France — /, '') || id}{minutes ? ` · ${minutesLabel(minutes)}` : ''}
    </span>
  );
}

export function DaysList({ days, compact }: { days: PlanDay[]; compact?: boolean }) {
  const { progress, sessions, now, timerStart } = useStore();
  const nav = useNavigate();
  const today = dayKey(now);
  const isDone = (id: string) => progress.sessions[id]?.status === 'terminee';
  return (
    <div className="space-y-2">
      {days.map((d) => (
        <Card key={d.date} className={cx('!p-4', d.date === today && 'ring-2 ring-eco/40')}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold capitalize">{d.date === today ? 'Aujourd’hui' : formatDateFr(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <div className="muted text-xs">{d.capacity ? `disponible : ${minutesLabel(d.capacity)}${d.date === today ? ' (déjà travaillé déduit)' : ''}` : 'pas de disponibilité'}</div>
          </div>
          {d.exams.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">{d.exams.map((e) => <Badge key={e} color="#DB2777">🎓 Examen : {e}</Badge>)}</div>
          )}
          {d.items.length ? (
            <div className="space-y-1.5">
              {d.items.map((i) => {
                const g = progress.goals.find((x) => x.id === i.goal);
                const sug = suggestionFor(i.goal, sessions, isDone);
                return (
                  <div key={i.goal} className="flex flex-wrap items-center gap-2 text-sm">
                    <GoalChip id={i.goal} minutes={i.minutes} />
                    {!compact && <Link to={sug.to} className="muted truncate text-xs hover:underline">→ {sug.label}</Link>}
                    {d.date === today && g && (
                      <button className="ml-auto rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => { timerStart(null, null, null, g.id, g.track === 'partiels' ? 'revision' : 'cours'); nav(sug.to); }}>▶ Commencer</button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="muted text-sm">{d.capacity ? 'Rien d’obligatoire : avance, révisions ou repos.' : 'Repos.'}</div>
          )}
          {d.perso.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2 text-xs dark:border-white/5">
              <span className="muted">En plus, si l’envie :</span>
              {d.perso.map((i) => <GoalChip key={i.goal} id={i.goal} minutes={i.minutes} />)}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function History() {
  const { progress, sessions } = useStore();
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const days = new Map<string, { goal: string; activity: string; minutes: number }[]>();
  for (const e of progress.timeEntries) {
    const k = dayKey(e.start);
    const g = goalOfEntry(e, byId) || 'sans-objectif';
    const list = days.get(k) || [];
    const ex = list.find((x) => x.goal === g && x.activity === (e.activity || 'autre'));
    if (ex) ex.minutes += e.seconds / 60;
    else list.push({ goal: g, activity: e.activity || 'autre', minutes: e.seconds / 60 });
    days.set(k, list);
  }
  const done = Object.values(progress.sessions).filter((s) => s.completedAt);
  const keys = [...days.keys()].sort().reverse();
  if (!keys.length) return <Empty>Aucune séance enregistrée pour l’instant.</Empty>;
  return (
    <div className="space-y-2">
      {keys.slice(0, 60).map((k) => {
        const list = days.get(k)!;
        const total = list.reduce((a, x) => a + x.minutes, 0);
        const finished = done.filter((s) => dayKey(s.completedAt!) === k);
        return (
          <Card key={k} className="!p-4">
            <div className="mb-2 flex justify-between">
              <span className="font-bold capitalize">{formatDateFr(k, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
              <span className="font-semibold">{minutesLabel(total)}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {list.map((x, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {x.goal === 'sans-objectif' ? <Badge color="#64748b">Sans objectif · {minutesLabel(x.minutes)}</Badge> : <GoalChip id={x.goal} minutes={x.minutes} />}
                  <span className="muted text-[11px]">{ACTIVITY_LABELS[x.activity as keyof typeof ACTIVITY_LABELS] || x.activity}</span>
                </span>
              ))}
            </div>
            {finished.length > 0 && <div className="muted mt-2 text-xs">Séances terminées : {finished.map((s) => byId.get(s.sessionId)?.title || s.sessionId).join(' ; ')}</div>}
          </Card>
        );
      })}
    </div>
  );
}

function GoalsEditor() {
  const { progress, update } = useStore();
  const plan = usePlan();
  const status = new Map(plan.goals.map((g) => [g.goal.id, g]));
  const set = (id: string, patch: Partial<Goal>) => update((p) => ({ ...p, goals: p.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  const tracks = [...new Set(progress.goals.map((g) => g.track))];
  return (
    <div className="space-y-6">
      {tracks.map((t) => {
        const list = progress.goals.filter((g) => g.track === t);
        const total = list.reduce((a, g) => a + g.hours, 0);
        const worked = list.reduce((a, g) => a + (status.get(g.id)?.workedMin || 0), 0) / 60;
        return (
          <section key={t}>
            <SectionTitle>{TRACK_LABELS[t]} — {Math.round(worked * 10) / 10} h / {total} h</SectionTitle>
            <div className="space-y-2">
              {list.map((g) => {
                const st = status.get(g.id);
                return (
                  <Card key={g.id} className={cx('!p-4', !g.active && 'opacity-60')}>
                    <div className="flex flex-wrap items-center gap-2">
                      <input className="input !w-auto flex-1 !py-1.5 font-semibold" value={g.name} onChange={(e) => set(g.id, { name: e.target.value })} />
                      {st && <Badge color={st.state === 'termine' ? '#16a34a' : st.state === 'echeance-passee' ? '#64748b' : st.deficitMin ? '#D77878' : '#5189D5'}>{{ termine: 'Terminé', 'echeance-passee': 'Échéance passée', 'a-venir': 'À venir', 'en-cours': 'En cours' }[st.state]}</Badge>}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                      <label>Heures cibles<input type="number" min={0} step={0.5} className="input mt-1 !py-1.5" value={g.hours} onChange={(e) => set(g.id, { hours: Math.max(0, Number(e.target.value) || 0) })} /></label>
                      <label>Début<input type="date" className="input mt-1 !py-1.5" value={g.startDate} onChange={(e) => e.target.value && set(g.id, { startDate: e.target.value })} /></label>
                      <label>Échéance<input type="date" className="input mt-1 !py-1.5" value={g.deadline} onChange={(e) => e.target.value && set(g.id, { deadline: e.target.value })} /></label>
                      <label>Priorité (1 = haute)<input type="number" min={1} max={5} className="input mt-1 !py-1.5" value={g.priority} onChange={(e) => set(g.id, { priority: Math.min(5, Math.max(1, Number(e.target.value) || 3)) })} /></label>
                      <div className="flex flex-col justify-end gap-1">
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={g.active} onChange={(e) => set(g.id, { active: e.target.checked })} /> Actif</label>
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={g.inCapacity} onChange={(e) => set(g.id, { inCapacity: e.target.checked })} /> Dans les 2 h/jour</label>
                      </div>
                    </div>
                    {st && (
                      <div className="mt-2">
                        <ProgressBar value={st.progress} color={g.color || TRACK_COLORS[g.track]} height={6} />
                        <div className="muted mt-1 text-xs">Réalisé {minutesLabel(st.workedMin)} · reste {minutesLabel(st.remainingMin)} · planifié {minutesLabel(st.plannedMin)}{st.deficitMin ? ` · ⚠️ ${minutesLabel(st.deficitMin)} non placées` : ''}</div>
                      </div>
                    )}
                    {g.notes && <div className="muted mt-1 text-xs">{g.notes}</div>}
                  </Card>
                );
              })}
            </div>
          </section>
        );
      })}
      <Button variant="soft" onClick={() => update((p) => ({ ...p, goals: [...p.goals, { id: uid('goal'), name: 'Nouvel objectif', track: 'autre', hours: 5, startDate: dayKey(Date.now()), deadline: dayKey(addDays(Date.now(), 30)), priority: 3, active: true, inCapacity: true }] }))}>+ Ajouter un objectif</Button>
    </div>
  );
}

function AvailabilityEditor() {
  const { progress, update } = useStore();
  const av = progress.availability;
  const [date, setDate] = useState(dayKey(Date.now()));
  const [minutes, setMinutes] = useState(180);
  const [note, setNote] = useState('');
  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle>Disponibilités habituelles</SectionTitle>
        <p className="muted -mt-2 mb-3 text-sm">Référence : 2 h par jour, 5 jours par semaine. Aucune heure n’est supposée en dehors de ces créneaux.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {DAY_NAMES.map((d, i) => (
            <label key={d} className="text-sm font-semibold">{d}
              <input type="number" min={0} step={15} inputMode="numeric" className="input mt-1" value={av.weekly[i]} onChange={(e) => update((p) => ({ ...p, availability: { ...p.availability, weekly: p.availability.weekly.map((x, j) => (j === i ? Math.max(0, Number(e.target.value) || 0) : x)) } }))} />
              <span className="muted text-xs font-normal">minutes</span>
            </label>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle>Disponibilités exceptionnelles</SectionTitle>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">Date<input type="date" className="input mt-1 !w-auto" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Minutes disponibles<input type="number" min={0} step={15} className="input mt-1 !w-32" value={minutes} onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))} /></label>
          <label className="flex-1 text-sm">Note<input className="input mt-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : journée libérée, déplacement…" /></label>
          <Button onClick={() => date && update((p) => ({ ...p, availability: { ...p.availability, exceptions: [...p.availability.exceptions.filter((x) => x.date !== date), { date, minutes, note: note || undefined }].sort((a, b) => a.date.localeCompare(b.date)) } }))}>Ajouter</Button>
        </div>
        <div className="mt-4 space-y-1.5">
          {av.exceptions.length ? av.exceptions.map((x) => (
            <div key={x.date} className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-white/5">
              <span className="w-40 font-semibold capitalize">{formatDateFr(x.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span>{minutesLabel(x.minutes)} <span className="muted">(habituel : {minutesLabel(capacityOf({ ...av, exceptions: [] }, x.date))})</span></span>
              <span className="muted flex-1 truncate text-xs">{x.note}</span>
              <button className="text-xs text-rose-600" onClick={() => update((p) => ({ ...p, availability: { ...p.availability, exceptions: p.availability.exceptions.filter((e) => e.date !== x.date) } }))}>Retirer</button>
            </div>
          )) : <div className="muted text-sm">Aucune exception.</div>}
        </div>
      </Card>
    </div>
  );
}

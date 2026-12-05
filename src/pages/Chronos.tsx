import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { Button, Card, Modal, SectionTitle, Stat, Segmented } from '../components/ui';
import { HBars } from '../components/Charts';
import { addDays, dayKey, formatDateFr, formatDuration, startOfMonth, startOfWeek } from '../core/dates';
import { liveSeconds, periodBounds, secondsBySubject, sumSeconds } from '../core/time';
import { GROUPS, groupOf, subjectName } from '../core/subjects';
import { weeklyReportText } from '../core/prompts';
import { copyText } from '../core/io';
import { uid } from '../core/uid';
import type { TimeEntry, Activity } from '../core/schema';
import { ACTIVITY_LABELS, goalOfEntry } from '../core/goals';
import { GoalSelect } from '../components/GoalSelect';

export function Chronos() {
  const { progress, sessions, now, timer, timerStart, update } = useStore();
  const live = liveSeconds(timer, now);
  const b = periodBounds(now);
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'all'>('week');
  const [freeSubject, setFreeSubject] = useState('revision');
  const [freeGoal, setFreeGoal] = useState<string | null>(null);
  const [freeActivity, setFreeActivity] = useState<Activity>('revision');
  const [editing, setEditing] = useState<TimeEntry | null>(null);
  const [toast, setToast] = useState('');
  const range = period === 'all' ? {} : b[period];
  const bySubj = secondsBySubject(progress.timeEntries, range);
  const total = (f: { from?: number; to?: number }) => sumSeconds(progress.timeEntries, f) + (timer.status === 'en-cours' && (!f.from || (timer.segmentStart ?? 0) >= f.from) ? live : 0);

  const rr = range as { from?: number; to?: number };
  const inRange = (e: TimeEntry) => rr.from === undefined || (e.start >= rr.from && e.start < (rr.to ?? Infinity));
  const sessionsById = useMemo(() => new Map(sessions.map((x) => [x.id, x])), [sessions]);
  const goalTotals = new Map<string, number>();
  for (const e of progress.timeEntries) if (inRange(e)) { const g = goalOfEntry(e, sessionsById); if (g) goalTotals.set(g, (goalTotals.get(g) || 0) + e.seconds); }
  const byGoalRows = [...goalTotals.entries()].sort((a, b) => b[1] - a[1]).map(([g, v]) => { const goal = progress.goals.find((x) => x.id === g); return { label: goal?.name || g, value: v, color: goal?.color || '#64748b', sub: formatDuration(v) }; });
  const perSession = useMemo(
    () =>
      sessions
        .map((s) => ({ s, secs: sumSeconds(progress.timeEntries, { sessionId: s.id }) }))
        .filter((x) => x.secs > 0)
        .sort((a, b) => b.secs - a.secs),
    [sessions, progress.timeEntries],
  );
  const [openSession, setOpenSession] = useState<string | null>(null);
  const entries = progress.timeEntries.slice().sort((a, b) => b.start - a.start).slice(0, 60);

  const copyReport = async (kind: 'semaine' | 'mois') => {
    const from = kind === 'semaine' ? startOfWeek(now) : startOfMonth(now);
    const to = kind === 'semaine' ? addDays(from, 7) : new Date(new Date(now).getFullYear(), new Date(now).getMonth() + 1, 1).getTime();
    const ok = await copyText(weeklyReportText(progress, sessions, from, to, kind === 'semaine' ? 'hebdomadaire' : 'mensuel'));
    setToast(ok ? 'Bilan copié : collez-le dans ChatGPT.' : 'Copie impossible.');
  };

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Chronomètres</h1>
        <p className="muted mt-1">Un seul chronomètre actif à la fois (aucun double comptage). Pause automatique en arrière-plan, sauvegarde toutes les 20 secondes. Indicatif : il ne bloque jamais.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Aujourd’hui" value={formatDuration(total(b.today))} />
        <Stat label="Cette semaine" value={formatDuration(total(b.week))} />
        <Stat label="Ce mois-ci" value={formatDuration(total(b.month))} />
        <Stat label="Depuis le début" value={formatDuration(total({}))} />
      </div>

      <Card>
        <div className="mb-2 font-bold">⏱️ Travail libre</div>
        <p className="muted mb-3 text-sm">Pour compter un travail hors séance (lecture, annales, fiches…).</p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-64"><GoalSelect value={freeGoal} onChange={setFreeGoal} /></div>
          <select className="input !w-auto" value={freeActivity} onChange={(e) => setFreeActivity(e.target.value as Activity)}>
            {Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="input !w-auto" value={freeSubject} onChange={(e) => setFreeSubject(e.target.value)} aria-label="Matière">
            {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <Button onClick={() => timerStart(null, null, freeSubject, freeGoal, freeActivity)} disabled={timer.status === 'en-cours' && timer.sessionId === null}>▶ Démarrer</Button>
          <Button variant="soft" onClick={() => setEditing({ id: uid('t'), start: Date.now() - 1800_000, end: Date.now(), seconds: 1800, sessionId: null, pageId: null, subject: freeSubject, manual: true })}>+ Ajouter du temps manuellement</Button>
        </div>
      </Card>

      <section>
        <SectionTitle action={<Segmented value={period} onChange={setPeriod} options={[{ value: 'today', label: 'Jour' }, { value: 'week', label: 'Semaine' }, { value: 'month', label: 'Mois' }, { value: 'all', label: 'Total' }]} />}>Par matière</SectionTitle>
        <Card>
          {Object.keys(bySubj).length ? (
            <HBars rows={Object.entries(bySubj).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: subjectName(k), value: v, color: groupOf(k).color, sub: formatDuration(v) }))} />
          ) : <div className="muted text-sm">Aucun temps enregistré sur cette période.</div>}
        </Card>
      </section>

      <section>
        <SectionTitle>Par type d’activité et par objectif</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <HBars rows={(Object.keys(ACTIVITY_LABELS) as Activity[]).map((a) => ({ a, v: progress.timeEntries.filter((e) => inRange(e) && (e.activity || 'autre') === a).reduce((x, e) => x + e.seconds, 0) })).filter((x) => x.v > 0).map((x) => ({ label: ACTIVITY_LABELS[x.a], value: x.v, color: '#5189D5', sub: formatDuration(x.v) }))} />
            {!progress.timeEntries.some(inRange) && <div className="muted text-sm">Aucun temps sur la période.</div>}
          </Card>
          <Card>
            <HBars rows={byGoalRows} />
            {!byGoalRows.length && <div className="muted text-sm">Aucun temps imputé à un objectif sur la période.</div>}
          </Card>
        </div>
      </section>

      <section>
        <SectionTitle>Par séance et par page (prévu / réel)</SectionTitle>
        <Card className="!p-2">
          {perSession.length ? perSession.map(({ s, secs }) => (
            <div key={s.id} className="border-b border-slate-100 last:border-0 dark:border-white/5">
              <button className="flex w-full items-center gap-3 p-3 text-left" onClick={() => setOpenSession(openSession === s.id ? null : s.id)}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: groupOf(s.subject).color }} />
                <span className="flex-1 text-sm font-medium">{s.title}</span>
                <span className={`text-sm font-semibold ${secs / 60 > s.durationMin ? 'text-emerald-600' : ''}`}>{formatDuration(secs)}</span>
                <span className="muted w-20 text-right text-xs">/ {s.durationMin} min</span>
              </button>
              {openSession === s.id && (
                <div className="space-y-1 px-8 pb-3">
                  {s.pages.map((p) => {
                    const ps = sumSeconds(progress.timeEntries, { sessionId: s.id, pageId: p.id });
                    return (
                      <div key={p.id} className="flex justify-between text-xs">
                        <span>{p.title}</span>
                        <span className="muted">{formatDuration(ps, true)} / {p.durationMin} min</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )) : <div className="muted p-3 text-sm">Aucune séance chronométrée pour l’instant.</div>}
        </Card>
      </section>

      <section>
        <SectionTitle>Bilans</SectionTitle>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" onClick={() => copyReport('semaine')}>📋 Copier le bilan de la semaine pour ChatGPT</Button>
          <Button variant="soft" onClick={() => copyReport('mois')}>📋 Copier le bilan du mois</Button>
        </div>
        {toast && <p className="mt-2 text-sm text-emerald-600">{toast}</p>}
      </section>

      <section>
        <SectionTitle>Journal et correction manuelle</SectionTitle>
        <Card className="!p-2">
          {entries.length ? entries.map((e) => {
            const s = sessions.find((x) => x.id === e.sessionId);
            return (
              <button key={e.id} onClick={() => setEditing(e)} className="flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left last:border-0 hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: groupOf(e.subject).color }} />
                <span className="muted w-28 shrink-0 text-xs">{formatDateFr(e.start, { day: 'numeric', month: 'short' })} {new Date(e.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="flex-1 truncate text-sm">{s ? s.title : subjectName(e.subject)}{e.manual ? ' · manuel' : ''}{e.note ? ` · ${e.note}` : ''}</span>
                <span className="text-sm font-semibold">{formatDuration(e.seconds, e.seconds < 600)}</span>
              </button>
            );
          }) : <div className="muted p-3 text-sm">Le journal est vide.</div>}
        </Card>
      </section>

      {editing && <EntryEditor entry={editing} onClose={() => setEditing(null)} onSave={(e) => {
        update((p) => {
          const exists = p.timeEntries.some((x) => x.id === e.id);
          return { ...p, timeEntries: exists ? p.timeEntries.map((x) => (x.id === e.id ? e : x)) : [...p.timeEntries, e] };
        });
        setEditing(null);
      }} onDelete={(id) => {
        update((p) => ({ ...p, timeEntries: p.timeEntries.filter((x) => x.id !== id) }));
        setEditing(null);
      }} />}
    </div>
  );
}

function toLocalInput(ts: number) {
  const d = new Date(ts);
  return `${dayKey(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function EntryEditor({ entry, onClose, onSave, onDelete }: { entry: TimeEntry; onClose: () => void; onSave: (e: TimeEntry) => void; onDelete: (id: string) => void }) {
  const { progress } = useStore();
  const [start, setStart] = useState(toLocalInput(entry.start));
  const [minutes, setMinutes] = useState(Math.round(entry.seconds / 60));
  const [subject, setSubject] = useState(entry.subject || 'revision');
  const [note, setNote] = useState(entry.note || '');
  const [goal, setGoal] = useState<string | null>(entry.goal ?? null);
  const [activity, setActivity] = useState<Activity>(entry.activity || 'autre');
  const exists = progress.timeEntries.some((x) => x.id === entry.id);
  return (
    <Modal open onClose={onClose} title={exists ? 'Corriger une entrée de temps' : 'Ajouter du temps'}>
      <div className="space-y-3">
        <label className="block text-sm font-semibold">Début<input type="datetime-local" className="input mt-1" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="block text-sm font-semibold">Durée (minutes)<input type="number" min={0} inputMode="numeric" className="input mt-1" value={minutes} onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))} /></label>
        {!entry.sessionId && (
          <label className="block text-sm font-semibold">Matière
            <select className="input mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>{GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
          </label>
        )}
        <label className="block text-sm font-semibold">Objectif<div className="mt-1"><GoalSelect value={goal} onChange={setGoal} /></div></label>
        <label className="block text-sm font-semibold">Type d’activité<select className="input mt-1" value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>{Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block text-sm font-semibold">Note<input className="input mt-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : annales INET 2024" /></label>
        <p className="muted text-xs">Attention à ne pas saisir un temps déjà chronométré (double comptage).</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => {
            const s = new Date(start).getTime() || entry.start;
            onSave({ ...entry, start: s, end: s + minutes * 60000, seconds: minutes * 60, subject: entry.sessionId ? entry.subject : subject, note: note || undefined, manual: entry.manual || exists, goal, activity });
          }}>Enregistrer</Button>
          {exists && <Button variant="danger" onClick={() => onDelete(entry.id)}>Supprimer</Button>}
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
        </div>
      </div>
    </Modal>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GoalSelect } from './GoalSelect';
import { ACTIVITY_LABELS } from '../core/goals';
import type { Activity } from '../core/schema';
import { Button, Modal } from './ui';
import { useStore } from '../state/store';
import { formatDuration } from '../core/dates';
import { liveSeconds, sumSeconds } from '../core/time';
import { groupOf } from '../core/subjects';
import { cx } from './ui';

export function TimerPill({ floating }: { floating?: boolean }) {
  const { timer, now, progress, sessions, timerPause, timerResume, timerStop } = useStore();
  if (timer.status === 'arrete') return null;
  const session = sessions.find((s) => s.id === timer.sessionId);
  const base = timer.sessionId ? sumSeconds(progress.timeEntries, { sessionId: timer.sessionId }) : 0;
  const total = base + liveSeconds(timer, now);
  const g = groupOf(timer.subject);
  const running = timer.status === 'en-cours';
  return (
    <div className={cx('flex items-center gap-2 rounded-2xl p-2 pr-2.5 text-sm shadow-lg', floating ? 'bg-white dark:bg-[#232837]' : 'bg-white dark:bg-white/5')}>
      <span className={cx('h-2.5 w-2.5 shrink-0 rounded-full', running && 'animate-pulse')} style={{ background: running ? g.color : '#94a3b8' }} />
      <Link to={session ? `/seance/${session.id}` : '/chronos'} className="min-w-0 flex-1">
        <div className="font-mono font-bold tabular-nums">{formatDuration(total, true)}</div>
        <div className="max-w-[9rem] truncate text-[11px] text-ink-soft dark:text-slate-400">{session ? session.title : progress.goals.find((x) => x.id === timer.goal)?.name || 'Travail libre'}</div>
      </Link>
      {running ? (
        <button onClick={timerPause} className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/10" aria-label="Pause">⏸</button>
      ) : (
        <button onClick={timerResume} className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/10" aria-label="Reprendre">▶</button>
      )}
      <button onClick={timerStop} className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/10" aria-label="Terminer le chronomètre">⏹</button>
    </div>
  );
}

/** Démarrer un chronomètre libre imputé à un objectif et à un type d'activité. */
export function FreeTimerButton() {
  const { timer, timerStart } = useStore();
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState<string | null>(null);
  const [activity, setActivity] = useState<Activity>('revision');
  if (timer.status !== 'arrete') return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className="mb-2 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white">⏱️ Démarrer le chronomètre</button>
      {open && (
        <Modal open onClose={() => setOpen(false)} title="Chronomètre libre">
          <div className="space-y-3">
            <label className="block text-sm font-semibold">Compté pour l’objectif<div className="mt-1"><GoalSelect value={goal} onChange={setGoal} /></div></label>
            <label className="block text-sm font-semibold">Type d’activité
              <select className="input mt-1" value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>{Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <Button onClick={() => { timerStart(null, null, null, goal, activity); setOpen(false); }}>▶ Démarrer</Button>
          </div>
        </Modal>
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { usePlan } from '../state/usePlan';
import { Badge, Button, Card, ProgressBar, SectionTitle, Segmented, Stat, cx } from '../components/ui';
import { APT_LABELS, APT_PRESETS, generateTest, type AptQuestion, type AptType } from '../core/aptitude';
import { formatDateFr, formatDuration } from '../core/dates';
import { minutesLabel } from '../core/scheduler';
import { uid } from '../core/uid';

interface Run { preset: (typeof APT_PRESETS)[number]; qs: AptQuestion[]; answers: (number | null)[]; startedAt: number; immediate: boolean; finished: boolean }

export function Aptitude() {
  const { progress, update, timerStart, timer, now } = useStore();
  const plan = usePlan();
  const [immediate, setImmediate] = useState(true);
  const [run, setRun] = useState<Run | null>(null);
  const goal = plan.goals.find((g) => g.goal.id === 'bdf-aptitude');
  const runs = progress.aptitudeRuns;
  const byType: Record<string, { n: number; ok: number }> = {};
  for (const r of runs) for (const [t, v] of Object.entries(r.byType)) {
    byType[t] = byType[t] || { n: 0, ok: 0 };
    byType[t].n += v.n;
    byType[t].ok += v.ok;
  }
  const weak = Object.entries(byType).filter(([, v]) => v.n >= 4 && v.ok / v.n < 0.6).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);

  const start = (preset: Run['preset']) => {
    if (timer.status !== 'en-cours' || timer.goal !== 'bdf-aptitude') timerStart(null, null, 'aptitude', 'bdf-aptitude', preset.id === 'blanc' ? 'examen' : 'exercices');
    setRun({ preset, qs: generateTest(preset.types, preset.n), answers: Array(preset.n).fill(null), startedAt: Date.now(), immediate: immediate && preset.id !== 'blanc', finished: false });
  };

  const finish = (r: Run) => {
    const bt: Record<string, { n: number; ok: number }> = {};
    const mistakes: { type: string; prompt: string; answer: string; expected: string }[] = [];
    r.qs.forEach((q, i) => {
      bt[q.type] = bt[q.type] || { n: 0, ok: 0 };
      bt[q.type].n++;
      if (r.answers[i] === q.correct) bt[q.type].ok++;
      else mistakes.push({ type: q.type, prompt: q.prompt, answer: r.answers[i] === null ? '(sans réponse)' : q.options[r.answers[i]!], expected: q.options[q.correct] });
    });
    const correct = r.qs.filter((q, i) => r.answers[i] === q.correct).length;
    update((p) => ({ ...p, aptitudeRuns: [...p.aptitudeRuns, { id: uid('apt'), at: Date.now(), mode: r.preset.id, total: r.qs.length, correct, points: correct, seconds: Math.round((Date.now() - r.startedAt) / 1000), byType: bt, mistakes }] }));
    setRun({ ...r, finished: true });
  };

  if (run) return <RunView run={run} setRun={setRun} finish={finish} now={now} />;

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">🧠 Tests d’aptitude — Banque de France</h1>
        <p className="muted mt-1">Exercices générés automatiquement, différents à chaque session. Entraînement inspiré des tests psychotechniques usuels : ce n’est pas une reproduction des tests officiels, dont les consignes authentiques seront intégrées dès leur publication.</p>
      </header>
      {goal && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold">Objectif : {minutesLabel(goal.workedMin)} / {minutesLabel(goal.targetMin)}</div>
            <span className="muted text-sm">reste {minutesLabel(goal.remainingMin)} avant le 20 mars 2027 (date de travail)</span>
          </div>
          <ProgressBar className="mt-2" value={goal.progress} color="#1F5FA8" />
        </Card>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={immediate ? 'oui' : 'non'} onChange={(v) => setImmediate(v === 'oui')} options={[{ value: 'oui', label: 'Correction immédiate' }, { value: 'non', label: 'Correction à la fin' }]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {APT_PRESETS.map((p) => (
          <Card key={p.id} onClick={() => start(p)}>
            <div className="font-bold">{p.label}</div>
            <div className="muted text-sm">{p.n} questions · {p.minutes} min</div>
            <div className="mt-2 flex flex-wrap gap-1">{p.types.map((t) => <Badge key={t} color="#E6A14E">{APT_LABELS[t]}</Badge>)}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Tests réalisés" value={runs.length} />
        <Stat label="Réussite moyenne" value={runs.length ? `${Math.round((runs.reduce((a, r) => a + r.correct, 0) / runs.reduce((a, r) => a + r.total, 0)) * 100)} %` : '—'} />
        <Stat label="Points cumulés" value={runs.reduce((a, r) => a + r.points, 0)} />
        <Stat label="Temps de test" value={formatDuration(runs.reduce((a, r) => a + r.seconds, 0))} />
      </div>

      <section>
        <SectionTitle>Résultats par type</SectionTitle>
        <Card>
          {Object.keys(byType).length ? (
            <div className="space-y-2">
              {(Object.keys(APT_LABELS) as AptType[]).filter((t) => byType[t]).map((t) => (
                <div key={t}>
                  <div className="flex justify-between text-sm"><span>{APT_LABELS[t]}</span><span className="muted">{byType[t].ok}/{byType[t].n} · {Math.round((byType[t].ok / byType[t].n) * 100)} %</span></div>
                  <ProgressBar value={byType[t].ok / byType[t].n} color={byType[t].ok / byType[t].n < 0.6 ? '#D77878' : '#50A88A'} height={6} />
                </div>
              ))}
            </div>
          ) : <div className="muted text-sm">Faites un premier test pour voir vos résultats.</div>}
          {weak.length > 0 && <p className="mt-3 text-sm font-semibold text-fin">Erreurs récurrentes : {weak.map(([t]) => APT_LABELS[t as AptType]).join(', ')} — à retravailler en priorité.</p>}
        </Card>
      </section>

      <section>
        <SectionTitle>Historique</SectionTitle>
        <Card className="!p-2">
          {runs.length ? runs.slice().reverse().slice(0, 30).map((r) => (
            <div key={r.id} className="flex justify-between border-b border-slate-100 p-3 text-sm last:border-0 dark:border-white/5">
              <span>{formatDateFr(r.at, { day: 'numeric', month: 'short' })} · {APT_PRESETS.find((p) => p.id === r.mode)?.label || r.mode}</span>
              <span className="font-semibold">{r.correct}/{r.total} · {formatDuration(r.seconds, true)}</span>
            </div>
          )) : <div className="muted p-3 text-sm">Aucun test pour l’instant.</div>}
        </Card>
      </section>
    </div>
  );
}

function RunView({ run, setRun, finish, now }: { run: Run; setRun: (r: Run | null) => void; finish: (r: Run) => void; now: number }) {
  const [i, setI] = useState(0);
  const limit = run.preset.minutes * 60;
  const elapsed = (now - run.startedAt) / 1000;
  const left = limit - elapsed;
  const q = run.qs[i];
  const answered = run.answers[i] !== null;
  const show = run.finished || (run.immediate && answered);
  useEffect(() => { /* défilement en haut à chaque question */ window.scrollTo({ top: 0 }); }, [i]);
  const correct = run.qs.filter((x, k) => run.answers[k] === x.correct).length;
  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-8 pt-2">
      <div className={cx('sticky top-2 z-10 flex items-center justify-between rounded-2xl p-3 text-white shadow-lg', left < 0 && !run.finished ? 'bg-rose-600' : 'bg-ink dark:bg-white/10')}>
        <span className="font-mono text-lg font-bold">{run.finished ? `${correct}/${run.qs.length}` : left < 0 ? `+${formatDuration(-left, true)}` : formatDuration(left, true)}</span>
        <span className="text-sm">Question {i + 1}/{run.qs.length}</span>
        {!run.finished ? <button className="rounded-xl bg-white/20 px-3 py-1.5 text-sm font-semibold" onClick={() => finish(run)}>Terminer</button> : <button className="rounded-xl bg-white/20 px-3 py-1.5 text-sm font-semibold" onClick={() => setRun(null)}>Fermer</button>}
      </div>
      <Card>
        <div className="mb-1 text-xs font-bold uppercase text-ink-soft">{APT_LABELS[q.type]}</div>
        <div className="mb-4 text-lg font-semibold">{q.prompt}</div>
        {q.visual?.kind === 'arrows' && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {q.visual.angles.map((a, k) => <Arrow key={k} angle={a} />)}
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xl">?</div>
          </div>
        )}
        {q.visual?.kind === 'matrix' && (
          <div className="mb-4 grid w-56 grid-cols-3 gap-1.5">
            {q.visual.cells.map((c, k) => (
              <div key={k} className="flex h-16 items-center justify-center rounded-lg border border-slate-300 dark:border-white/20">{c === null ? <span className="text-xl">?</span> : <Dots n={c} />}</div>
            ))}
          </div>
        )}
        <div className="grid gap-2">
          {q.options.map((o, k) => {
            const sel = run.answers[i] === k;
            return (
              <button key={k} disabled={run.finished || (run.immediate && answered)} onClick={() => setRun({ ...run, answers: run.answers.map((a, j) => (j === i ? k : a)) })}
                className={cx('flex min-h-[48px] items-center gap-3 rounded-xl border-2 px-3 text-left', !show && sel && 'border-eco bg-eco/10', !show && !sel && 'border-slate-200 dark:border-white/10', show && k === q.correct && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10', show && sel && k !== q.correct && 'border-rose-500 bg-rose-50 dark:bg-rose-500/10', show && !sel && k !== q.correct && 'border-slate-200 opacity-60 dark:border-white/10')}>
                <span className="font-bold">{String.fromCharCode(65 + k)}</span>
                {q.visual?.kind === 'arrows' ? <Arrow angle={q.visual.options[k]} small /> : q.visual?.kind === 'matrix' ? <span className="flex items-center gap-2"><Dots n={Number(o)} /> ({o})</span> : <span>{o}</span>}
              </button>
            );
          })}
        </div>
        {show && <div className={cx('mt-3 rounded-xl p-3 text-sm', run.answers[i] === q.correct ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-rose-50 dark:bg-rose-500/10')}><b>{run.answers[i] === q.correct ? '✅ Juste (+1 point)' : '❌ Faux (0 point)'}</b> — {q.explanation}</div>}
      </Card>
      <div className="flex justify-between">
        <Button variant="soft" disabled={i === 0} onClick={() => setI(i - 1)}>← Précédente</Button>
        {i < run.qs.length - 1 ? <Button onClick={() => setI(i + 1)}>Suivante →</Button> : !run.finished && <Button onClick={() => finish(run)}>Terminer le test</Button>}
      </div>
      <p className="muted text-center text-xs">Barème indicatif : +1 point par bonne réponse, 0 sinon (le barème officiel n’est pas connu). Le chronomètre est indicatif et ne bloque pas.</p>
    </div>
  );
}

function Arrow({ angle, small }: { angle: number; small?: boolean }) {
  const s = small ? 32 : 56;
  return (
    <svg width={s} height={s} viewBox="0 0 56 56" className="rounded-xl bg-slate-100 dark:bg-white/10">
      <g transform={`rotate(${angle} 28 28)`}>
        <line x1="28" y1="44" x2="28" y2="14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <polyline points="18,22 28,12 38,22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Dots({ n }: { n: number }) {
  return (
    <span className="flex max-w-[3.5rem] flex-wrap justify-center gap-1">
      {Array.from({ length: n }, (_, k) => <span key={k} className="h-2.5 w-2.5 rounded-full bg-ink dark:bg-slate-100" />)}
    </span>
  );
}

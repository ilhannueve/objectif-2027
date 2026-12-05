import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { usePlan, suggestionFor } from '../state/usePlan';
import { Badge, Button, Card, ProgressBar, SectionTitle, cx } from '../components/ui';
import { daysBetween, dayKey, formatDateFr, parseDayKey, startOfDay } from '../core/dates';
import { REVISION_STEPS, PARTIELS_END } from '../core/goals';
import { minutesLabel } from '../core/scheduler';
import { copyText, CHATGPT_URL } from '../core/io';
import { CSV_TEMPLATES } from '../core/library';
import type { UniExam } from '../core/schema';
import { uid } from '../core/uid';

export function Partiels() {
  const { progress, update, now, timerStart, sessions } = useStore();
  const plan = usePlan();
  const nav = useNavigate();
  const today = dayKey(now);
  const status = new Map(plan.goals.map((g) => [g.goal.id, g]));
  const exams = progress.uniExams.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.start || '99').localeCompare(b.start || '99'));
  const upcoming = exams.filter((e) => e.date >= today);
  const past = exams.filter((e) => e.date < today);
  const totalTarget = exams.reduce((a, e) => a + (status.get(e.goalId)?.targetMin || 0), 0);
  const totalWorked = exams.reduce((a, e) => a + Math.min(status.get(e.goalId)?.targetMin || 0, status.get(e.goalId)?.workedMin || 0), 0);
  const setExam = (id: string, patch: Partial<UniExam>) => update((p) => ({ ...p, uniExams: p.uniExams.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const [copied, setCopied] = useState<string | null>(null);
  const isDone = (id: string) => progress.sessions[id]?.status === 'terminee';

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">🎓 Partiels de décembre 2026</h1>
        <p className="muted mt-1">Priorité absolue jusqu’au {formatDateFr(PARTIELS_END)}. Après chaque épreuve, la matière sort des priorités et son temps est redistribué automatiquement ; son historique est conservé.</p>
      </header>

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1">
            <div className="font-bold">Révisions réalisées : {minutesLabel(totalWorked)} / {minutesLabel(totalTarget)}</div>
            <ProgressBar className="mt-2" value={totalTarget ? totalWorked / totalTarget : 0} color="#DB2777" />
            <div className="muted mt-1 text-xs">Estimation initiale : 35 à 40 h, modifiable par matière dans Planning → Objectifs.</div>
          </div>
          {plan.warnings.length > 0 && <Link to="/planning" className="rounded-xl bg-fin/15 px-3 py-2 text-sm font-semibold text-fin">⚠️ Charge irréaliste : voir la proposition →</Link>}
        </div>
      </Card>

      <section>
        <SectionTitle>Épreuves à venir ({upcoming.length})</SectionTitle>
        <div className="grid gap-3 lg:grid-cols-2">
          {upcoming.map((e) => {
            const st = status.get(e.goalId);
            const left = daysBetween(startOfDay(now), parseDayKey(e.date).getTime());
            const done = REVISION_STEPS.filter(([k]) => e.checklist[k]).length;
            const sug = suggestionFor(e.goalId, sessions, isDone);
            return (
              <Card key={e.id} accent="#DB2777">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase text-[#DB2777]">{e.kind === 'oral' ? 'Oral' : 'Écrit'}</div>
                    <div className="text-lg font-bold leading-snug">{e.subject}</div>
                    <div className="muted text-sm capitalize">{formatDateFr(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                  </div>
                  <div className={cx('shrink-0 rounded-2xl px-3 py-2 text-center', left <= 1 ? 'bg-fin/20 text-fin' : 'bg-[#DB2777]/10 text-[#DB2777]')}>
                    <div className="text-xl font-extrabold leading-none">{left === 0 ? 'Auj.' : `J−${left}`}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="muted">Horaire :</span>
                  <input className="input !w-24 !py-1.5" placeholder="début" value={e.start ?? ''} onChange={(ev) => setExam(e.id, { start: ev.target.value || null })} aria-label="Heure de début" />
                  <span>–</span>
                  <input className="input !w-24 !py-1.5" placeholder="fin" value={e.end ?? ''} onChange={(ev) => setExam(e.id, { end: ev.target.value || null })} aria-label="Heure de fin" />
                  {!e.start && <Badge color="#b7791f">À compléter</Badge>}
                </div>
                {st && (
                  <div className="mt-3">
                    <ProgressBar value={st.progress} color="#DB2777" height={6} />
                    <div className="muted mt-1 text-xs">Révisé {minutesLabel(st.workedMin)} / {minutesLabel(st.targetMin)} · planifié encore {minutesLabel(st.plannedMin)}{st.deficitMin ? ` · ⚠️ ${minutesLabel(st.deficitMin)} non placées` : ''}</div>
                  </div>
                )}
                <div className="mt-3">
                  <div className="mb-1 text-xs font-semibold">Fiche de révision ({done}/{REVISION_STEPS.length})</div>
                  <div className="flex flex-wrap gap-1.5">
                    {REVISION_STEPS.map(([k, label]) => (
                      <button key={k} onClick={() => setExam(e.id, { checklist: { ...e.checklist, [k]: !e.checklist[k] } })} className={cx('rounded-lg px-2 py-1 text-xs font-semibold', e.checklist[k] ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-white/10')}>
                        {e.checklist[k] ? '✓ ' : ''}{label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button color="#DB2777" onClick={() => { timerStart(null, null, null, e.goalId, 'revision'); nav(sug.to); }}>▶ Réviser maintenant</Button>
                  <Link to={`/entrainement?subject=${e.goalId}`}><Button variant="soft">QCM du partiel</Button></Link>
                  <Button variant="ghost" onClick={async () => setCopied((await copyText(qcmPrompt(e.subject, e.goalId))) ? e.id : null)}>📋 Faire créer des QCM</Button>
                </div>
                {copied === e.id && <p className="mt-2 text-xs text-emerald-600">Demande copiée : collez-la dans ChatGPT avec votre cours, puis importez le CSV obtenu dans Bibliothèque → QCM. <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="underline">Ouvrir ChatGPT ↗</a></p>}
                <div className="muted mt-2 text-xs">Suggestion : <Link to={sug.to} className="underline">{sug.label}</Link></div>
              </Card>
            );
          })}
        </div>
      </section>

      {past.length > 0 && (
        <section>
          <SectionTitle>Épreuves passées (historique conservé)</SectionTitle>
          <Card className="!p-2">
            {past.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 border-b border-slate-100 p-3 text-sm last:border-0 dark:border-white/5">
                <span>✓ {e.subject} <span className="muted">· {formatDateFr(e.date)}</span></span>
                <span className="muted">{minutesLabel(status.get(e.goalId)?.workedMin || 0)} révisées</span>
              </div>
            ))}
          </Card>
        </section>
      )}

      <Button variant="soft" onClick={() => {
        const id = uid('ue');
        const goalId = uid('partiel');
        update((p) => ({
          ...p,
          goals: [...p.goals, { id: goalId, name: 'Partiel — Nouvelle matière', track: 'partiels', hours: 2, startDate: today, deadline: today, priority: 1, active: true, inCapacity: true, color: '#DB2777' }],
          uniExams: [...p.uniExams, { id, subject: 'Nouvelle matière', date: today, start: null, end: null, kind: 'ecrit', goalId, checklist: {} }],
        }));
      }}>+ Ajouter une épreuve</Button>
      <p className="muted text-xs">Pour modifier le nom, la date ou le volume d’une épreuve : Planning → Objectifs (date = échéance). Les horaires non communiqués restent « à compléter » : aucun horaire n’est inventé.</p>
    </div>
  );
}

function qcmPrompt(subject: string, goalId: string) {
  return [
    `Je révise mon partiel universitaire « ${subject} ». Je vais te coller mon cours (ou mes notes).`,
    'À partir UNIQUEMENT de ce cours, sans inventer de références :',
    '1. Fais-moi une fiche de synthèse structurée ;',
    `2. Génère 25 QCM au format CSV (séparateur point-virgule), avec exactement cet en-tête et la colonne matiere égale à « ${goalId} » :`,
    CSV_TEMPLATES.questions.split('\n')[0],
    'Colonne « bonne » : la lettre de la bonne réponse (ou plusieurs séparées par |, ou « vrai »/« faux » pour un vrai/faux sans choix).',
    '3. Propose 3 sujets de réflexion type examen avec un plan détaillé.',
    'Réponds avec le CSV dans un bloc de code séparé pour que je puisse le copier.',
  ].join('\n');
}

import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { suggestionFor } from '../state/usePlan';
import { Badge, Button, Card, ProgressBar, SectionTitle, Stat, cx } from '../components/ui';
import { dayKey, formatDateFr, startOfDay } from '../core/dates';
import { REVISION_STEPS, goalOfEntry } from '../core/goals';
import { minutesLabel } from '../core/scheduler';
import { capacityOf } from '../core/capacity';
import { planPartiels, partielProposals, NORMAL_DAY, type PartielSession, type PartielSubject } from '../core/partiels';
import { copyText, CHATGPT_URL } from '../core/io';
import { CSV_TEMPLATES } from '../core/library';
import type { UniExam } from '../core/schema';
import { uid } from '../core/uid';

const KIND_ICON: Record<string, string> = { cours: '📖', exercices: '✅', chrono: '⏱️', finale: '🎯', oral: '🎤', methode: '🧭' };
const PRIO_COLOR = { 1: '#DB2777', 2: '#E6A14E', 3: '#64748b' } as const;

export function Partiels() {
  const { progress, update, now, timerStart, sessions } = useStore();
  const nav = useNavigate();
  const minute = Math.floor(now / 60000);
  // Recalcul automatique après chaque minute travaillée, chaque modification et chaque examen terminé
  const plan = useMemo(() => planPartiels(progress, sessions, now), [progress.timeEntries, progress.goals, progress.uniExams, progress.availability, sessions, minute]); // eslint-disable-line react-hooks/exhaustive-deps
  const proposals = useMemo(() => partielProposals(progress, sessions, now, plan), [plan]); // eslint-disable-line react-hooks/exhaustive-deps
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const today = dayKey(now);
  const isDone = (id: string) => progress.sessions[id]?.status === 'terminee';
  const upcoming = plan.subjects.filter((s) => s.status !== 'termine');
  const past = plan.subjects.filter((s) => s.status === 'termine');

  const setExam = (id: string, patch: Partial<UniExam>) => update((p) => ({ ...p, uniExams: p.uniExams.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const setHours = (goalId: string, hours: number) => update((p) => ({ ...p, goals: p.goals.map((g) => (g.id === goalId ? { ...g, hours: Math.max(0, hours) } : g)) }));
  const setDayMinutes = (date: string, minutes: number | null, note = 'Partiels') =>
    update((p) => {
      const rest = p.availability.exceptions.filter((e) => e.date !== date);
      return { ...p, availability: { ...p.availability, exceptions: minutes === null ? rest : [...rest, { date, minutes: Math.max(0, minutes), note }].sort((a, b) => a.date.localeCompare(b.date)) } };
    });
  const applyMany = (list: { date: string; minutes: number }[], note: string) =>
    update((p) => {
      const map = new Map(p.availability.exceptions.map((e) => [e.date, e]));
      for (const x of list) map.set(x.date, { date: x.date, minutes: x.minutes, note });
      return { ...p, availability: { ...p.availability, exceptions: [...map.values()].sort((a, b) => a.date.localeCompare(b.date)) } };
    });
  const start = (s: PartielSession | PartielSubject) => {
    const goalId = 'goalId' in s ? s.goalId : s.exam.goalId;
    timerStart(null, null, null, goalId, 'revision');
    nav(suggestionFor(goalId, sessions, isDone).to);
  };
  const nextSession = (s: PartielSubject) => s.sessions[0];

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">🎓 Planning des partiels</h1>
        <p className="muted mt-1">
          Calculé à partir d’aujourd’hui ({formatDateFr(now, { weekday: 'long', day: 'numeric', month: 'long' })}){plan.lastExamDay ? ` jusqu’au dernier examen (${formatDateFr(plan.lastExamDay, { weekday: 'long', day: 'numeric', month: 'long' })})` : ''}, matière par matière, selon la date et l’heure de chaque épreuve. Aucune révision pendant une épreuve ni après l’examen d’une matière. Recalcul automatique après chaque séance et chaque examen.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Temps disponible" value={minutesLabel(plan.totals.availableMin)} sub={`dont ${minutesLabel(plan.totals.normalAvailableMin)} d’objectif normal (2 h/jour en semaine)${plan.totals.extraPlannedMin ? ` · ${minutesLabel(plan.totals.extraPlannedMin)} supplémentaires planifiées` : ''}`} />
        <Stat label="Volume nécessaire" value={minutesLabel(plan.totals.targetMin)} sub={`recommandé : ${minutesLabel(plan.totals.recommendedMin)}`} />
        <Stat label="Déjà réalisé" value={minutesLabel(plan.totals.workedMin)} color="#16a34a" />
        <Stat label="Planifié" value={minutesLabel(plan.totals.plannedMin)} />
        <Stat label="Manque" value={plan.totals.shortageMin ? minutesLabel(plan.totals.shortageMin) : 'aucun'} color={plan.totals.shortageMin ? '#D77878' : '#16a34a'} />
      </div>

      {plan.totals.shortageMin >= 15 && (
        <Card className="border-2 border-fin/40">
          <div className="font-bold text-fin">⚠️ Il manque {minutesLabel(plan.totals.shortageMin)} pour couvrir le volume nécessaire avec vos disponibilités actuelles.</div>
          <p className="muted mt-1 text-sm">Le temps disponible est réparti équitablement : chaque matière reçoit environ le même pourcentage de son volume. Aucune heure n’est ajoutée sans votre accord. Options possibles :</p>
          <div className="mt-3 space-y-3 text-sm">
            {proposals.weekends.length > 0 && (
              <div>
                <div className="font-semibold">1. Travailler certains jours de week-end (2 h)</div>
                <div className="mt-1 flex flex-wrap gap-2">
                  {proposals.weekends.map((w) => (
                    <button key={w.date} onClick={() => setDayMinutes(w.date, NORMAL_DAY, 'Week-end activé (partiels)')} className="rounded-xl bg-slate-100 px-3 py-2 text-left hover:bg-slate-200 dark:bg-white/10">
                      <span className="font-semibold capitalize">{formatDateFr(w.date, { weekday: 'long', day: 'numeric' })}</span> <span className="muted">→ réduit le manque de {minutesLabel(w.gainMin)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {proposals.extraPerWeekday && (
              <div>
                <div className="font-semibold">2. Heures supplémentaires en semaine</div>
                <div className="muted">+{minutesLabel(proposals.extraPerWeekday.minutes)} par jour de semaine travaillé ({proposals.extraPerWeekday.dates.length} jours){proposals.extraPerWeekday.remainingShortageMin >= 15 ? `, il resterait ${minutesLabel(proposals.extraPerWeekday.remainingShortageMin)} de manque` : ' : le manque est comblé'}.</div>
                <Button variant="soft" className="mt-1" onClick={() => applyMany(proposals.extraPerWeekday!.dates.map((d) => ({ date: d, minutes: capacityOf(progress.availability, d) + proposals.extraPerWeekday!.minutes })), 'Heures supplémentaires (partiels)')}>Appliquer cette option</Button>
              </div>
            )}
            {proposals.combined && (
              <div>
                <div className="font-semibold">3. Combiner : les {proposals.combined.weekendDates.length} jours de week-end à 2 h{proposals.combined.minutes ? ` + ${minutesLabel(proposals.combined.minutes)} par jour de semaine` : ''}</div>
                <div className="muted">{proposals.combined.remainingShortageMin >= 15 ? `Il resterait ${minutesLabel(proposals.combined.remainingShortageMin)} de manque.` : 'Le manque est comblé.'}</div>
                <Button variant="soft" className="mt-1" onClick={() => applyMany([...proposals.combined!.weekendDates.map((d) => ({ date: d, minutes: NORMAL_DAY })), ...proposals.combined!.dates.map((d) => ({ date: d, minutes: capacityOf(progress.availability, d) + proposals.combined!.minutes }))], 'Réorganisation acceptée (partiels)')}>Appliquer cette option</Button>
              </div>
            )}
            <div>
              <div className="font-semibold">4. Réduire le volume de certaines matières</div>
              <div className="muted">Modifiez les heures nécessaires dans le tableau des matières ci-dessous (par exemple pour une épreuve que vous maîtrisez déjà).</div>
            </div>
          </div>
        </Card>
      )}

      <section>
        <SectionTitle>Disponibilités jour par jour</SectionTitle>
        <p className="muted -mt-2 mb-3 text-sm">Objectif normal : 2 h par jour, 5 jours par semaine. Activez un week-end ou ajoutez des heures uniquement si vous comptez vraiment travailler.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {plan.days.map((d) => {
            const base = capacityOf(progress.availability, d.date);
            const ex = progress.availability.exceptions.find((e) => e.date === d.date);
            return (
              <div key={d.date} className={cx('rounded-2xl p-3 text-sm', d.date === today ? 'bg-eco/10 ring-2 ring-eco/40' : 'bg-white shadow-card dark:bg-white/5', d.isWeekend && base === 0 && 'opacity-70')}>
                <div className="font-bold capitalize">{formatDateFr(d.date, { weekday: 'short', day: 'numeric' })}</div>
                {d.exams.map((e) => <div key={e.exam.id} className={cx('truncate text-[11px] font-semibold', e.done ? 'text-ink-soft line-through' : 'text-[#DB2777]')}>🎓 {e.label} {e.exam.subject}</div>)}
                <div className="mt-1 flex items-center gap-1">
                  <input type="number" min={0} step={15} inputMode="numeric" className="input !w-20 !px-2 !py-1 !text-sm" value={base} onChange={(e) => setDayMinutes(d.date, Number(e.target.value) || 0)} aria-label={`Minutes disponibles le ${d.date}`} />
                  <span className="muted text-xs">min</span>
                </div>
                {d.isWeekend && (base === 0 ? (
                  <button className="mt-1 text-xs font-semibold text-eco" onClick={() => setDayMinutes(d.date, NORMAL_DAY, 'Week-end activé (partiels)')}>+ Je travaille ce jour</button>
                ) : (
                  <button className="mt-1 text-xs text-ink-soft underline" onClick={() => setDayMinutes(d.date, null)}>Ne pas travailler</button>
                ))}
                {ex && !d.isWeekend && <button className="mt-1 block text-[11px] text-ink-soft underline" onClick={() => setDayMinutes(d.date, null)}>Rétablir 2 h</button>}
                {d.date === today && <div className="muted text-[10px]">reste {minutesLabel(d.capacity)} aujourd’hui</div>}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle>Matières, dans l’ordre des examens</SectionTitle>
        <div className="space-y-3">
          {upcoming.map((s) => {
            const nx = nextSession(s);
            const g = s.goal;
            const expanded = open === s.exam.id;
            const done = REVISION_STEPS.filter(([k]) => s.exam.checklist[k]).length;
            return (
              <Card key={s.exam.id} accent={PRIO_COLOR[s.priority]} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-white dark:bg-white dark:text-ink">{s.rank}</span>
                      <span className="text-lg font-bold">{s.exam.subject}{s.exam.kind === 'oral' ? ' (oral)' : ''}</span>
                      <Badge color={PRIO_COLOR[s.priority]}>{s.priorityLabel}</Badge>
                      {s.status === 'en-cours' && <Badge color="#DB2777">Épreuve en cours</Badge>}
                    </div>
                    <div className="muted mt-1 flex flex-wrap items-center gap-2 text-sm">
                      <span className="capitalize">{formatDateFr(s.exam.date, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                      <input className="input !w-20 !px-2 !py-1 !text-sm" placeholder="début" value={s.exam.start ?? ''} onChange={(e) => setExam(s.exam.id, { start: e.target.value || null })} aria-label="Heure de début" />
                      –
                      <input className="input !w-20 !px-2 !py-1 !text-sm" placeholder="fin" value={s.exam.end ?? ''} onChange={(e) => setExam(s.exam.id, { end: e.target.value || null })} aria-label="Heure de fin" />
                      {!s.exam.start && <Badge color="#b7791f">Horaire à compléter</Badge>}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div className="text-2xl font-extrabold" style={{ color: PRIO_COLOR[s.priority] }}>J−{Math.round((startOfDay(s.end) - startOfDay(now)) / 86_400_000)}</div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                  <div className="rounded-xl bg-slate-100 p-2 dark:bg-white/5">
                    <div className="muted text-[11px] uppercase">Prévu</div>
                    <div className="flex items-center gap-1">
                      <input type="number" min={0} step={0.25} className="input !w-20 !px-2 !py-1 !text-sm font-bold" value={g ? g.hours : 0} onChange={(e) => g && setHours(g.id, Number(e.target.value) || 0)} aria-label="Heures nécessaires" />
                      <span className="text-xs">h</span>
                    </div>
                    {g && Math.round(g.hours * 60) !== s.recommendedMin && <button className="text-[11px] text-eco underline" onClick={() => setHours(g.id, s.recommendedMin / 60)}>recommandé : {minutesLabel(s.recommendedMin)}</button>}
                  </div>
                  <div className="rounded-xl bg-slate-100 p-2 dark:bg-white/5"><div className="muted text-[11px] uppercase">Réalisé</div><div className="font-bold text-emerald-600">{minutesLabel(s.workedMin)}</div></div>
                  <div className="rounded-xl bg-slate-100 p-2 dark:bg-white/5"><div className="muted text-[11px] uppercase">Restant</div><div className="font-bold">{minutesLabel(s.remainingMin)}</div></div>
                  <div className="rounded-xl bg-slate-100 p-2 dark:bg-white/5"><div className="muted text-[11px] uppercase">Planifié</div><div className="font-bold">{minutesLabel(s.plannedMin)}</div><div className="muted text-[11px]">{s.sessions.length} séance(s)</div></div>
                  <div className={cx('rounded-xl p-2', s.shortageMin ? 'bg-fin/10' : 'bg-emerald-50 dark:bg-emerald-500/10')}><div className="muted text-[11px] uppercase">Manque</div><div className={cx('font-bold', s.shortageMin ? 'text-fin' : 'text-emerald-600')}>{s.shortageMin ? minutesLabel(s.shortageMin) : 'aucun'}</div></div>
                </div>
                <ProgressBar className="mt-3" value={s.targetMin ? s.workedMin / s.targetMin : 0} color="#16a34a" height={7} />
                <div className="muted mt-1 text-xs">Progression : {s.targetMin ? Math.round((s.workedMin / s.targetMin) * 100) : 0} % réalisé · {Math.round(s.coverage * 100)} % du volume couvert avec ce qui est planifié</div>

                {nx ? (
                  <div className="mt-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-white/10">
                    <div className="muted text-[11px] font-semibold uppercase">Prochaine séance</div>
                    <div className="font-semibold"><span className="capitalize">{formatDateFr(nx.date, { weekday: 'long', day: 'numeric' })}</span> · {nx.moment} · {minutesLabel(nx.minutes)}</div>
                    <div>{KIND_ICON[nx.kind]} {nx.activity}</div>
                    <div className="muted text-xs">Chapitre : {nx.chapter}</div>
                  </div>
                ) : <div className="muted mt-3 text-sm">Aucune séance planifiable avant l’épreuve avec les disponibilités actuelles.</div>}

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button color="#DB2777" onClick={() => start(s)}>▶ Réviser maintenant</Button>
                  <Button variant="soft" onClick={() => setOpen(expanded ? null : s.exam.id)}>{expanded ? 'Masquer le détail' : 'Chapitres et séances'}</Button>
                  <Link to={`/entrainement?subject=${s.exam.goalId}`}><Button variant="ghost">QCM du partiel</Button></Link>
                </div>

                {expanded && (
                  <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-white/10">
                    <label className="block text-sm font-semibold">Chapitres de mon cours (un par ligne, dans l’ordre)
                      <textarea className="input mt-1" rows={4} value={s.exam.chapters.join('\n')} onChange={(e) => setExam(s.exam.id, { chapters: e.target.value.split('\n') })} placeholder={'Ex. :\nChapitre 1 — …\nChapitre 2 — …'} />
                      <span className="muted text-xs font-normal">Les séances répartissent ces chapitres automatiquement. Aucun chapitre n’est inventé.</span>
                    </label>
                    <div>
                      <div className="mb-1 text-sm font-semibold">Toutes les séances prévues</div>
                      {s.sessions.length ? s.sessions.map((x, i) => (
                        <div key={i} className="flex flex-wrap gap-2 border-b border-slate-100 py-1.5 text-sm last:border-0 dark:border-white/5">
                          <span className="w-28 font-semibold capitalize">{formatDateFr(x.date, { weekday: 'short', day: 'numeric' })}</span>
                          <span className="w-16">{minutesLabel(x.minutes)}</span>
                          <span className="flex-1">{KIND_ICON[x.kind]} {x.activity} — <span className="muted">{x.chapter}</span> <span className="muted text-xs">({x.moment})</span></span>
                        </div>
                      )) : <div className="muted text-sm">Aucune.</div>}
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-semibold">Fiche de révision ({done}/{REVISION_STEPS.length})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {REVISION_STEPS.map(([k, label]) => (
                          <button key={k} onClick={() => setExam(s.exam.id, { checklist: { ...s.exam.checklist, [k]: !s.exam.checklist[k] } })} className={cx('rounded-lg px-2 py-1 text-xs font-semibold', s.exam.checklist[k] ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-white/10')}>
                            {s.exam.checklist[k] ? '✓ ' : ''}{label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Button variant="ghost" onClick={async () => setCopied((await copyText(qcmPrompt(s.exam.subject, s.exam.goalId))) ? s.exam.id : null)}>📋 Faire créer des QCM à partir de mon cours</Button>
                      {copied === s.exam.id && <p className="mt-1 text-xs text-emerald-600">Demande copiée : collez-la dans ChatGPT avec votre cours, puis importez le CSV dans Bibliothèque → Import. <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="underline">Ouvrir ChatGPT ↗</a></p>}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle>Planning jour par jour</SectionTitle>
        <div className="space-y-2">
          {plan.days.map((d) => (
            <Card key={d.date} className={cx('!p-4', d.date === today && 'ring-2 ring-eco/40')}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold capitalize">{d.date === today ? 'Aujourd’hui — ' : ''}{formatDateFr(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                <div className="muted text-xs">{d.capacity ? `disponible : ${minutesLabel(d.capacity)} · objectif normal : ${minutesLabel(d.normalMin)}${d.extraMin ? ` · supplémentaire : ${minutesLabel(d.extraMin)}` : ''}${d.freeMin ? ` · libre : ${minutesLabel(d.freeMin)}` : ''}` : d.isWeekend ? 'week-end non travaillé' : 'pas de disponibilité'}</div>
              </div>
              {d.exams.map((e) => <div key={e.exam.id} className={cx('mb-1 text-sm font-semibold', e.done ? 'text-ink-soft line-through' : 'text-[#DB2777]')}>🎓 Épreuve : {e.exam.subject} — {e.label}</div>)}
              {d.sessions.length ? (
                <div className="space-y-1.5">
                  {d.sessions.map((x, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-2 text-sm dark:bg-white/5">
                      <span className="w-16 font-bold">{minutesLabel(x.minutes)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold">{x.subject}</span> · {KIND_ICON[x.kind]} {x.activity}
                        <span className="muted block text-xs">Chapitre : {x.chapter} · {x.moment}</span>
                      </span>
                      {x.extraKind === 'heures-sup' && <Badge color="#E6A14E">{x.extraMin < x.minutes ? `dont ${minutesLabel(x.extraMin)} en ` : ''}heures supplémentaires</Badge>}
                      {x.extraKind === 'week-end' && <Badge color="#8E7CC3">journée supplémentaire (week-end)</Badge>}
                      {d.date === today && <button className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white" onClick={() => start(x)}>▶ Commencer</button>}
                    </div>
                  ))}
                </div>
              ) : <div className="muted text-sm">{d.capacity ? 'Rien à placer (examens suivants couverts).' : 'Aucune séance.'}</div>}
            </Card>
          ))}
        </div>
      </section>

      <History past={past} />

      <Button variant="soft" onClick={() => {
        const id = uid('ue');
        const goalId = uid('partiel');
        update((p) => ({
          ...p,
          goals: [...p.goals, { id: goalId, name: 'Partiel — Nouvelle matière', track: 'partiels', hours: 2, startDate: today, deadline: today, priority: 1, active: true, inCapacity: true, color: '#DB2777' }],
          uniExams: [...p.uniExams, { id, subject: 'Nouvelle matière', date: today, start: null, end: null, kind: 'ecrit', goalId, checklist: {}, chapters: [] }],
        }));
      }}>+ Ajouter une épreuve</Button>
      <p className="muted text-xs">Volume recommandé de départ : 1 h + 1 h 15 par heure d’épreuve écrite (2 h si la durée est inconnue), 1 h 30 pour un oral. Le matin d’un examen de l’après-midi, ou entre deux épreuves espacées d’au moins 1 h, une révision finale de 60 min maximum est prévue. Séances de 2 h maximum.</p>
    </div>
  );
}

function History({ past }: { past: PartielSubject[] }) {
  const { progress, sessions, now } = useStore();
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const goalIds = new Set(progress.uniExams.map((u) => u.goalId));
  const days = new Map<string, Map<string, number>>();
  for (const e of progress.timeEntries) {
    if (e.start >= startOfDay(now)) continue;
    const g = goalOfEntry(e, byId);
    if (!g || !goalIds.has(g)) continue;
    const k = dayKey(e.start);
    const m = days.get(k) || new Map<string, number>();
    m.set(g, (m.get(g) || 0) + e.seconds / 60);
    days.set(k, m);
  }
  const name = (gid: string) => progress.uniExams.find((u) => u.goalId === gid)?.subject || gid;
  if (!past.length && !days.size) return null;
  return (
    <section>
      <SectionTitle>Historique</SectionTitle>
      {past.length > 0 && (
        <Card className="mb-3 !p-2">
          {past.map((s) => (
            <div key={s.exam.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-3 text-sm last:border-0 dark:border-white/5">
              <span>✓ {s.exam.subject} <span className="muted">· épreuve du {formatDateFr(s.exam.date)}</span></span>
              <span>{minutesLabel(s.workedMin)} révisées{s.remainingMin > 0 ? <span className="text-fin"> · {minutesLabel(s.remainingMin)} non révisées</span> : ''}</span>
            </div>
          ))}
        </Card>
      )}
      {[...days.keys()].sort().reverse().map((k) => (
        <div key={k} className="text-sm"><span className="font-semibold capitalize">{formatDateFr(k, { weekday: 'short', day: 'numeric' })}</span> : {[...days.get(k)!.entries()].map(([g, m]) => `${name(g)} ${minutesLabel(m)}`).join(' · ')}</div>
      ))}
    </section>
  );
}

function qcmPrompt(subject: string, goalId: string) {
  return [
    `Je révise mon partiel universitaire « ${subject} ». Je vais te coller mon cours (ou mes notes).`,
    'À partir UNIQUEMENT de ce cours, sans inventer de références :',
    '1. Donne-moi la liste des chapitres (un par ligne) et une fiche de synthèse structurée ;',
    `2. Génère 25 QCM au format CSV (séparateur point-virgule), avec exactement cet en-tête et la colonne matiere égale à « ${goalId} » :`,
    CSV_TEMPLATES.questions.split('\n')[0],
    'Colonne « bonne » : la lettre de la bonne réponse (ou plusieurs séparées par |, ou « vrai »/« faux » pour un vrai/faux sans choix).',
    '3. Propose 3 sujets de réflexion type examen avec un plan détaillé.',
    'Réponds avec le CSV dans un bloc de code séparé pour que je puisse le copier.',
  ].join('\n');
}

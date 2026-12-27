import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { usePlan } from '../state/usePlan';
import { Badge, Button, Card, ProgressBar, Ring, SectionTitle, Stat, SubjectChip, cx } from '../components/ui';
import { DayBars } from '../components/Charts';
import { DAY_NAMES, addDays, daysBetween, dayKey, formatDateFr, formatDuration, parseDayKey, startOfDay, startOfWeek } from '../core/dates';
import { liveSeconds, sumSeconds } from '../core/time';
import { daysSinceLastWork, nextSession } from '../core/planning';
import { capacityOf, deltaVsInitial, minutesLabel } from '../core/scheduler';
import { isPartielsPeriod, TRACK_COLORS, CONCOURS_RESTART } from '../core/goals';
import { groupOf } from '../core/subjects';
import { buildBank, gaps, cardStats, buildCards } from '../core/practice';
import { notionViews, results } from '../core/stats';
import { CURRICULUM } from '../content';
import { DaysList } from './Planning';
import type { Goal } from '../core/schema';
import { FreeTimerButton } from '../components/TimerPill';
import { MastersDeadlinesBlock } from './Masters';
import { JourneeDashboardBlock } from './Journee';

const SECTIONS = [
  ['journee', 'Ma journée guidée'],
  ['partiels', 'Partiels'],
  ['masters', 'Prochaines échéances (masters)'],
  ['aujourdhui', 'Planning du jour'],
  ['concours', 'INET et Banque de France'],
  ['temps', 'Temps de travail'],
  ['faiblesses', 'Points faibles et maîtrise'],
  ['echeances', 'Prochains examens et concours'],
  ['perso', 'Darija et reprise'],
] as const;

function loadHidden(): string[] {
  try {
    return JSON.parse(localStorage.getItem('o27:dash-hidden') || '[]');
  } catch {
    return [];
  }
}

export function Dashboard() {
  const store = useStore();
  const { progress, sessions, now, timer, library, migrationNotes, dismissMigrationNotes, calendar } = store;
  const plan = usePlan();
  const nav = useNavigate();
  const [hidden, setHidden] = useState<string[]>(loadHidden);
  const [custom, setCustom] = useState(false);
  const show = (k: string) => !hidden.includes(k);
  const toggle = (k: string) => {
    const next = hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k];
    setHidden(next);
    try { localStorage.setItem('o27:dash-hidden', JSON.stringify(next)); } catch { /* ignore */ }
  };

  const today = dayKey(now);
  const partielsActive = isPartielsPeriod(today) || progress.uniExams.some((e) => e.date >= today && e.date <= '2026-12-31');
  const live = liveSeconds(timer, now);
  const t0 = startOfDay(now);
  const todaySecs = sumSeconds(progress.timeEntries, { from: t0, to: addDays(t0, 1) }) + live;
  const ws = startOfWeek(now);
  const weekSecs = sumSeconds(progress.timeEntries, { from: ws, to: addDays(ws, 7) }) + live;
  const totalSecs = sumSeconds(progress.timeEntries) + live;
  const delta = deltaVsInitial(progress, sessions, now);
  const todayPlanned = (plan.days[0]?.items.reduce((a, i) => a + i.minutes, 0) || 0) + todaySecs / 60;
  const weekCap = Array.from({ length: 7 }, (_, i) => capacityOf(progress.availability, dayKey(addDays(ws, i)))).reduce((a, b) => a + b, 0);
  const status = new Map(plan.goals.map((g) => [g.goal.id, g]));
  const bank = useMemo(() => buildBank(sessions, library), [sessions, library]);
  const gapList = useMemo(() => gaps(progress, bank).filter((g) => g.persistent).slice(0, 3), [progress, bank]);
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);
  const res = results(progress);
  const cards = useMemo(() => buildCards(sessions, library), [sessions, library]);
  const cs = cardStats(cards, progress.cardStates, now);
  const gap = daysSinceLastWork(progress, now);
  const last = progress.lastLocation ? sessions.find((s) => s.id === progress.lastLocation!.sessionId) : null;
  const resume = last && progress.sessions[last.id]?.status !== 'terminee' ? last : null;
  const next = nextSession(sessions, progress);
  const nextExam = progress.uniExams.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const hour = new Date(now).getHours();
  const days = Array.from({ length: 7 }, (_, i) => {
    const from = addDays(ws, i);
    return { label: DAY_NAMES[i].slice(0, 3), minutes: (sumSeconds(progress.timeEntries, { from, to: addDays(from, 1) }) + (from === t0 ? live : 0)) / 60, planned: capacityOf(progress.availability, dayKey(from)), today: from === t0 };
  });

  const trackCard = (track: Goal['track'], title: string, to: string, emoji: string) => {
    const gs = plan.goals.filter((g) => g.goal.track === track && g.goal.active);
    const target = gs.reduce((a, g) => a + g.targetMin, 0);
    const worked = gs.reduce((a, g) => a + Math.min(g.workedMin, g.targetMin), 0);
    const color = TRACK_COLORS[track];
    const ev = calendar.find((e) => e.exam === track);
    const nextDate = ev?.examDates.find((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date) && d.date >= today);
    return (
      <Card accent={color} onClick={() => nav(to)}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase" style={{ color }}>Objectif principal</div>
            <div className="text-lg font-bold">{emoji} {title}</div>
          </div>
          {nextDate && <Badge color={color}>J−{daysBetween(t0, parseDayKey(nextDate.date).getTime())} · {nextDate.label.split(' (')[0]}</Badge>}
        </div>
        <div className="mt-2 text-sm"><b>{minutesLabel(worked)}</b> <span className="muted">/ {minutesLabel(target)}</span></div>
        <ProgressBar className="mt-1" value={target ? worked / target : 0} color={color} />
        <div className="mt-3 space-y-1.5">
          {gs.map((g) => (
            <div key={g.goal.id} className="flex items-center gap-2 text-xs">
              <span className="w-40 truncate">{g.goal.name.replace(/^Banque de France — |^INET — /, '')}</span>
              <div className="flex-1"><ProgressBar value={g.progress} color={color} height={5} /></div>
              <span className="muted w-16 text-right">{Math.round(g.workedMin / 60 * 10) / 10}/{g.goal.hours} h</span>
            </div>
          ))}
        </div>
        {today < CONCOURS_RESTART && <div className="muted mt-2 text-xs">En veille pendant les partiels : reprise progressive le {formatDateFr(CONCOURS_RESTART, { day: 'numeric', month: 'long' })}. Le travail fait avant est compté.</div>}
      </Card>
    );
  };

  const order = partielsActive ? ['partiels', 'journee', 'masters', 'aujourdhui', 'concours'] : ['journee', 'masters', 'concours', 'aujourdhui', 'partiels'];

  const blocks: Record<string, JSX.Element | null> = {
    journee: <JourneeDashboardBlock key="journee" />,
    masters: <MastersDeadlinesBlock key="masters" />,
    partiels: partielsActive && nextExam ? (
      <Card accent="#DB2777" key="partiels">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1">
            <div className="text-xs font-bold uppercase text-[#DB2777]">Priorité absolue · partiels</div>
            <div className="text-lg font-bold">Prochaine épreuve : {nextExam.subject}</div>
            <div className="muted text-sm capitalize">{formatDateFr(nextExam.date, { weekday: 'long', day: 'numeric', month: 'long' })}{nextExam.start ? ` · ${nextExam.start}${nextExam.end ? '–' + nextExam.end : ''}` : ' · horaire à compléter'}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {progress.uniExams.filter((e) => e.date >= today).slice(0, 8).map((e) => {
                const st = status.get(e.goalId);
                return <span key={e.id} className="rounded-lg bg-[#DB2777]/10 px-2 py-1 text-xs font-semibold text-[#DB2777]">{formatDateFr(e.date, { day: 'numeric', month: 'short' })} · {e.subject.slice(0, 28)} {st ? `· ${Math.round(st.progress * 100)} %` : ''}</span>;
              })}
            </div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-extrabold text-[#DB2777]">J−{daysBetween(t0, parseDayKey(nextExam.date).getTime())}</div>
            <Link to="/partiels"><Button color="#DB2777" className="mt-2">Mes révisions →</Button></Link>
          </div>
        </div>
        {plan.overload.some((o) => o.goal.startsWith('partiel')) && <Link to="/planning" className="mt-3 block rounded-xl bg-fin/10 p-2 text-sm font-semibold text-fin">⚠️ La charge de révision dépasse vos disponibilités : voir la proposition de réorganisation →</Link>}
      </Card>
    ) : null,
    aujourdhui: (
      <section key="aujourdhui">
        <SectionTitle action={<Link to="/planning" className="text-sm font-semibold text-eco">Planning complet →</Link>}>Aujourd’hui</SectionTitle>
        <DaysList days={plan.days.slice(0, 1)} />
        <details className="mt-2">
          <summary className="muted cursor-pointer text-sm">Voir les 6 jours suivants</summary>
          <div className="mt-2"><DaysList days={plan.days.slice(1, 7)} compact /></div>
        </details>
      </section>
    ),
    concours: (
      <div key="concours" className="grid gap-4 md:grid-cols-2">
        {trackCard('inet', 'Administrateur territorial — INET', '/prepa/inet', '🏛️')}
        {trackCard('bdf', 'Cadre — Banque de France', '/prepa/bdf', '🏦')}
      </div>
    ),
  };

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <div className="muted text-sm capitalize">{formatDateFr(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <h1 className="h1">{hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'} 👋</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="lg:hidden"><FreeTimerButton /></div>
          <button className="muted text-sm underline" onClick={() => setCustom((c) => !c)}>Personnaliser</button>
        </div>
      </header>

      {custom && (
        <Card className="!p-4">
          <div className="mb-2 text-sm font-semibold">Sections affichées</div>
          <div className="flex flex-wrap gap-2">
            {SECTIONS.map(([k, l]) => (
              <button key={k} onClick={() => toggle(k)} className={cx('rounded-full px-3 py-1.5 text-sm font-semibold', show(k) ? 'bg-eco text-white' : 'bg-slate-100 dark:bg-white/10')}>{show(k) ? '✓ ' : ''}{l}</button>
            ))}
          </div>
        </Card>
      )}

      {migrationNotes.length > 0 && (
        <Card className="border-2 border-eco/30">
          <div className="font-bold">✨ Votre cahier a été mis à jour</div>
          <ul className="mt-1 list-disc pl-5 text-sm">{migrationNotes.map((n) => <li key={n}>{n}</li>)}</ul>
          <p className="muted mt-1 text-xs">Toute votre progression a été conservée ; une sauvegarde automatique a été faite avant la mise à jour (Réglages → Sauvegardes automatiques).</p>
          <Button variant="soft" className="mt-2" onClick={dismissMigrationNotes}>OK</Button>
        </Card>
      )}

      {order.filter(show).map((k) => blocks[k])}

      {show('temps') && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-bold">Temps de travail de la semaine</div>
              <Link to="/chronos" className="text-sm font-semibold text-eco">Détails →</Link>
            </div>
            <DayBars days={days} />
            <div className="muted mt-2 text-xs">Barres pleines : temps réel · pointillés : disponibilités prévues.</div>
          </Card>
          <div className="grid gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-4 dark:bg-white/5">
              <Ring value={todayPlanned ? todaySecs / 60 / todayPlanned : 0} size={76} stroke={8} label={formatDuration(todaySecs)} />
              <div className="text-sm"><div className="font-bold">Aujourd’hui</div><div className="muted">prévu {minutesLabel(todayPlanned)}</div></div>
            </div>
            <Stat label="Semaine" value={formatDuration(weekSecs)} sub={`disponibilités : ${minutesLabel(weekCap)}`} />
            <Stat label="Avance / retard" value={delta ? (delta.delta >= 0 ? '+' : '') + minutesLabel(delta.delta) : '—'} sub={`total depuis le début : ${formatDuration(totalSecs)}`} color={delta && delta.delta >= 0 ? '#16a34a' : undefined} />
          </div>
        </div>
      )}

      {show('faiblesses') && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <div className="mb-2 flex items-center justify-between"><div className="font-bold">🎯 Points faibles</div><Link to="/progression" className="text-sm font-semibold text-eco">Analyse →</Link></div>
            {gapList.length ? (
              <div className="space-y-2">
                {gapList.map((g) => (
                  <div key={g.kind + g.key} className="rounded-xl bg-fin/10 p-3 text-sm">
                    <div>{g.message}</div>
                    <Link to={`/entrainement?${g.kind === 'chapitre' ? 'chapter' : 'keyword'}=${encodeURIComponent(g.key)}`} className="mt-1 inline-block text-xs font-semibold text-fin">S’entraîner sur ce point →</Link>
                  </div>
                ))}
              </div>
            ) : <div className="muted text-sm">Aucune difficulté persistante détectée. Une erreur isolée n’est pas une lacune : il faut des erreurs répétées sur plusieurs jours.</div>}
          </Card>
          <Card>
            <div className="mb-2 font-bold">📈 Scores et maîtrise</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>Réussite actuelle : <b>{res.latestRate === null ? '—' : Math.round(res.latestRate * 100) + ' %'}</b></div>
              <div>Réponses corrigées : <b>{res.graded}</b></div>
              <div>Notions maîtrisées : <b className="text-emerald-600">{views.filter((v) => v.category === 'maitrisee').length}</b></div>
              <div>À revoir : <b className="text-[#b5741f]">{views.filter((v) => v.category === 'fragile' || v.category === 'non-comprise').length}</b></div>
              <div>Flashcards du jour : <b>{cs.due}</b></div>
              <div>Cartes maîtrisées : <b>{cs.mastered}</b></div>
            </div>
            <div className="mt-3 flex gap-2">
              <Link to="/entrainement"><Button variant="soft">QCM</Button></Link>
              <Link to="/entrainement?tab=cartes"><Button variant="soft">Flashcards</Button></Link>
            </div>
          </Card>
        </div>
      )}

      {show('echeances') && (
        <Card>
          <div className="mb-3 flex items-center justify-between"><div className="font-bold">📅 Prochaines échéances</div><Link to="/calendrier" className="text-sm font-semibold text-eco">Calendrier →</Link></div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <div className="mb-1 text-xs font-bold uppercase text-[#DB2777]">Examens universitaires</div>
              {progress.uniExams.filter((e) => e.date >= today).slice(0, 4).map((e) => (
                <div key={e.id} className="flex justify-between text-sm"><span className="truncate">{e.subject}</span><span className="muted shrink-0">{formatDateFr(e.date, { day: 'numeric', month: 'short' })}</span></div>
              ))}
              {!progress.uniExams.some((e) => e.date >= today) && <div className="muted text-sm">Aucun examen à venir.</div>}
            </div>
            <div>
              <div className="mb-1 text-xs font-bold uppercase text-[#9673CE]">Concours</div>
              {calendar.flatMap((e) => [
                ...(e.registrationOpen ? [{ n: e.name, l: 'Ouverture des inscriptions', d: e.registrationOpen, s: e.dateStatus }] : []),
                ...(e.registrationClose ? [{ n: e.name, l: 'Clôture des inscriptions', d: e.registrationClose, s: e.dateStatus }] : []),
                ...e.examDates.filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.date)).map((x) => ({ n: e.name, l: x.label, d: x.date, s: e.dateStatus })),
              ]).filter((x) => x.d >= today).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 4).map((x, i) => {
                const left = daysBetween(t0, parseDayKey(x.d).getTime());
                return (
                  <div key={i} className="text-sm">
                    <span className={cx('mr-2 rounded-md px-1.5 py-0.5 text-xs font-bold', left <= 30 ? 'bg-fin/15 text-fin' : 'bg-slate-100 dark:bg-white/10')}>J−{left}</span>
                    {x.n.split(' — ')[0].split('(')[0]} · {x.l} <span className="muted text-xs">({x.s === 'confirmee' ? 'confirmée' : 'prévisionnelle'})</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {show('perso') && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <div className="mb-1 text-xs font-bold uppercase text-ink-soft">{resume ? 'Reprendre là où j’en étais' : 'Prochaine séance de cours'}</div>
            {(resume || next) ? (
              <>
                <div className="font-bold">{(resume || next)!.title}</div>
                <div className="mt-1"><SubjectChip subject={(resume || next)!.subject} /></div>
                <Button className="mt-3" color={groupOf((resume || next)!.subject).color} onClick={() => nav(`/seance/${(resume || next)!.id}${resume ? '?reprendre' : ''}`)}>▶ {resume ? 'Reprendre' : 'Commencer'}</Button>
              </>
            ) : <div className="muted text-sm">Toutes les séances disponibles sont terminées.</div>}
            {gap !== null && gap >= 3 && <p className="mt-3 text-sm text-anglais">Content de vous revoir : rien n’a été perdu. Reprenez en douceur avec une séance courte.</p>}
          </Card>
          <Card accent="#C0392B">
            <div className="font-bold">🗣️ Darija marocain</div>
            <div className="muted text-sm">Matière personnelle, hors des 2 h des concours.</div>
            <div className="mt-2 text-sm">{minutesLabel(status.get('darija')?.workedMin || 0)} pratiquées</div>
            <Link to="/matieres/darija"><Button variant="soft" className="mt-2">Pratiquer</Button></Link>
          </Card>
        </div>
      )}
    </div>
  );
}

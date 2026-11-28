import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { Button, Card, Ring, SectionTitle, Segmented, Stat, SubjectChip, ProgressBar } from '../components/ui';
import { DayBars } from '../components/Charts';
import { DAY_NAMES, addDays, daysBetween, formatDateFr, formatDuration, startOfDay, startOfWeek, parseDayKey } from '../core/dates';
import { liveSeconds, sumSeconds } from '../core/time';
import { advanceStats, daysSinceLastWork, nextSession, plannedMinutesForWeekday, project, weekTime } from '../core/planning';
import { groupOf } from '../core/subjects';
import { isDue } from '../core/srs';
import { badges } from '../core/rewards';
import type { Settings } from '../core/schema';

export function Dashboard() {
  const { progress, sessions, now, timer, setSettings, calendar } = useStore();
  const nav = useNavigate();
  const live = liveSeconds(timer, now);
  const today = startOfDay(now);
  const todaySecs = sumSeconds(progress.timeEntries, { from: today, to: addDays(today, 1) }) + live;
  const plannedToday = plannedMinutesForWeekday(progress.settings, (new Date(now).getDay() + 6) % 7);
  const wt = weekTime(progress, now);
  const weekActual = wt.actualMin + live / 60;
  const adv = advanceStats(sessions, progress, now);
  const next = nextSession(sessions, progress);
  const last = progress.lastLocation ? sessions.find((s) => s.id === progress.lastLocation!.sessionId) : null;
  const resume = last && progress.sessions[last.id]?.status !== 'terminee' ? last : null;
  const gap = daysSinceLastWork(progress, now);
  const projection = useMemo(() => project(sessions, progress, now, 7), [sessions, progress, now]);
  const dueCount = Object.values(progress.notions).filter((n) => isDue(n, now)).length;
  const ws = startOfWeek(now);
  const days = Array.from({ length: 7 }, (_, i) => {
    const from = addDays(ws, i);
    return {
      label: DAY_NAMES[i].slice(0, 3),
      minutes: (sumSeconds(progress.timeEntries, { from, to: addDays(from, 1) }) + (from === today ? live : 0)) / 60,
      planned: plannedMinutesForWeekday(progress.settings, i),
      today: from === today,
    };
  });
  const deadlines = calendar
    .flatMap((e) => [
      ...(e.registrationClose ? [{ e, label: 'Clôture des inscriptions', date: e.registrationClose }] : []),
      ...e.examDates.map((d) => ({ e, label: d.label, date: d.date })),
    ])
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date) && parseDayKey(d.date).getTime() >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const earned = badges(progress, sessions).filter((b) => b.earned);
  const hour = new Date(now).getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  const target = resume || next;

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <div className="muted text-sm capitalize">{formatDateFr(now, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="h1">{hello} 👋</h1>
        </div>
        <Segmented<Settings['mode']>
          value={progress.settings.mode}
          onChange={(mode) => setSettings({ mode })}
          options={[
            { value: 'minimum', label: '🌙 Minimum' },
            { value: 'normal', label: '☀️ Normal' },
            { value: 'intensif', label: '🔥 Intensif' },
          ]}
        />
      </header>

      {gap !== null && gap >= 3 && (
        <Card className="bg-gradient-to-r from-anglais/15 to-coll/10">
          <div className="text-lg font-bold">Content de vous revoir !</div>
          <p className="muted mt-1 text-sm">
            Rien n’a été perdu : votre progression vous attend exactement là où vous l’avez laissée. Pour redémarrer en douceur, une séance courte suffit
            {progress.settings.mode !== 'minimum' ? ' — le mode minimum (10 à 20 min) peut aider.' : '.'}
          </p>
          {progress.settings.mode !== 'minimum' && (
            <Button variant="soft" className="mt-3" onClick={() => setSettings({ mode: 'minimum' })}>Passer en mode minimum pour quelques jours</Button>
          )}
        </Card>
      )}

      {/* Reprendre */}
      {target ? (
        <Card accent={groupOf(target.subject).color} className="!p-0">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <div className="muted mb-1 text-xs font-bold uppercase tracking-wide">{resume ? 'Reprendre là où j’en étais' : 'Prochaine séance'}</div>
              <div className="text-xl font-bold leading-snug">{target.title}</div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <SubjectChip subject={target.subject} />
                <span className="muted">{target.durationMin} min · {target.pages.length} pages</span>
                {resume && <span className="muted">· page {(progress.lastLocation?.pageIndex ?? 0) + 1}/{target.pages.length}</span>}
              </div>
              {resume && <ProgressBar className="mt-3" value={((progress.lastLocation?.pageIndex ?? 0) + 1) / target.pages.length} color={groupOf(target.subject).color} />}
            </div>
            <Button className="!px-6 !py-4 text-base" color={groupOf(target.subject).color} onClick={() => nav(`/seance/${target.id}${resume ? '?reprendre' : ''}`)}>
              {resume ? '▶ Reprendre' : '▶ Commencer'}
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="text-lg font-bold">Toutes les séances disponibles sont terminées 🎉</div>
          <p className="muted mt-1 text-sm">Demandez à votre professeur (ChatGPT) la semaine suivante, puis importez-la dans l’onglet ChatGPT. En attendant : révisions et cartes de mémorisation.</p>
          <div className="mt-3 flex gap-2">
            <Link to="/professeur"><Button>Importer de nouveaux cours</Button></Link>
            <Link to="/revisions"><Button variant="soft">Réviser</Button></Link>
          </div>
        </Card>
      )}

      {/* Aujourd’hui & semaine */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-4">
            <Ring value={plannedToday ? todaySecs / 60 / plannedToday : todaySecs > 0 ? 1 : 0} color="#5189D5" label={formatDuration(todaySecs)} sub="aujourd’hui" size={104} />
            <div className="flex-1">
              <div className="font-bold">Aujourd’hui</div>
              <div className="muted text-sm">Objectif indicatif : {plannedToday ? `${plannedToday} min` : 'repos ou travail libre'}</div>
              {plannedToday > 0 && todaySecs / 60 > plannedToday && <div className="mt-1 text-sm font-semibold text-emerald-600">+{Math.round(todaySecs / 60 - plannedToday)} min en plus, tout est comptabilisé ✨</div>}
              <div className="mt-2 space-y-1">
                {projection[0]?.sessions.slice(0, 3).map((s) => (
                  <Link key={s.id} to={`/seance/${s.id}`} className="flex items-center gap-2 text-sm hover:underline">
                    <span className="h-2 w-2 rounded-full" style={{ background: groupOf(s.subject).color }} />
                    {s.title}
                    {progress.sessions[s.id]?.status === 'en-cours' && <span className="muted text-xs">(en cours)</span>}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <Ring value={wt.plannedMin ? weekActual / wt.plannedMin : 0} color="#4CAAA8" sub="semaine" size={104} />
            <div className="flex-1">
              <div className="font-bold">Cette semaine</div>
              <div className="muted text-sm">{formatDuration(weekActual * 60)} sur {formatDuration(wt.plannedMin * 60)} prévues</div>
              {weekActual > wt.plannedMin && <div className="mt-1 text-sm font-semibold text-emerald-600">Heures supplémentaires : {formatDuration((weekActual - wt.plannedMin) * 60)}</div>}
              <div className="mt-2 text-sm">
                {adv.advance > 0 ? <span className="font-semibold text-emerald-600">En avance de {adv.advance} séance{adv.advance > 1 ? 's' : ''} 🚀</span> : adv.advance === 0 ? <span>Pile dans le rythme prévu.</span> : <span className="muted">{-adv.advance} séance{adv.advance < -1 ? 's' : ''} du planning initial en attente — à votre rythme.</span>}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-bold">Temps de travail de la semaine</div>
            <Link to="/chronos" className="text-sm font-semibold text-eco">Détails →</Link>
          </div>
          <DayBars days={days} />
          <div className="muted mt-2 text-xs">Barres pleines : temps réel · pointillés : objectif indicatif.</div>
        </Card>
        <div className="grid gap-4">
          <Stat label="Séances terminées" value={`${adv.done}/${adv.total}`} sub={adv.doneAhead ? `dont ${adv.doneAhead} en avance` : undefined} />
          <Link to="/revisions">
            <Stat label="Révisions du jour" value={dueCount} sub={dueCount ? 'notions à revoir →' : 'rien d’urgent'} color={dueCount ? '#E6A14E' : undefined} />
          </Link>
        </div>
      </div>

      {/* Suite du planning */}
      <div>
        <SectionTitle action={<Link to="/planning" className="text-sm font-semibold text-eco">Planning →</Link>}>Prochains jours (recalculé automatiquement)</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projection.slice(0, 6).map((d) => (
            <Card key={d.date} className="!p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="font-semibold capitalize">{d.date === today ? 'Aujourd’hui' : formatDateFr(d.date, { weekday: 'long', day: 'numeric' })}</div>
                <div className="muted text-xs">{d.capacity ? `${d.capacity} min` : 'libre'}</div>
              </div>
              {d.sessions.length ? (
                <div className="space-y-1.5">
                  {d.sessions.map((s) => (
                    <Link key={s.id} to={`/seance/${s.id}`} className="flex items-center gap-2 rounded-lg p-1.5 text-sm hover:bg-slate-100 dark:hover:bg-white/5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: groupOf(s.subject).color }} />
                      <span className="flex-1 truncate">{s.title}</span>
                      <span className="muted text-xs">{s.durationMin}′</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="muted text-sm">{d.capacity ? 'Révisions, cartes ou travail libre' : 'Repos ou travail libre'}</div>
              )}
            </Card>
          ))}
        </div>
        <p className="muted mt-2 text-xs">Vous pouvez commencer n’importe quelle séance disponible dès maintenant : rien n’est bloqué par le calendrier.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div className="font-bold">🎯 Prochaines échéances</div>
            <Link to="/calendrier" className="text-sm font-semibold text-eco">Calendrier →</Link>
          </div>
          {deadlines.length ? (
            <div className="space-y-2">
              {deadlines.map((d, i) => {
                const left = daysBetween(today, parseDayKey(d.date).getTime());
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-16 shrink-0 rounded-xl py-1.5 text-center text-sm font-bold ${left <= 30 ? 'bg-fin/15 text-fin' : 'bg-slate-100 dark:bg-white/5'}`}>J−{left}</div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{d.e.name}</div>
                      <div className="muted text-xs">{d.label} · {formatDateFr(d.date)} · {d.e.dateStatus === 'confirmee' ? 'confirmée' : 'estimation'}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="muted text-sm">Aucune date confirmée ou estimée à venir. Demandez une mise à jour du calendrier à ChatGPT.</div>
          )}
        </Card>
        <Card>
          <div className="mb-3 font-bold">🏅 Récompenses</div>
          {earned.length ? (
            <div className="flex flex-wrap gap-2">
              {earned.map((b) => (
                <span key={b.id} title={b.desc} className="inline-flex items-center gap-1.5 rounded-full bg-cg/15 px-3 py-1.5 text-sm font-semibold">{b.icon} {b.title}</span>
              ))}
            </div>
          ) : (
            <div className="muted text-sm">Votre première récompense arrive à la fin de votre première séance.</div>
          )}
          <div className="mt-4 border-t border-slate-200 pt-3 text-sm dark:border-white/10">
            <div className="mb-1 font-semibold">Défis facultatifs du jour</div>
            <ul className="muted space-y-1">
              <li>• 5 cartes de mémorisation dans Révisions</li>
              <li>• Expliquer une notion à voix haute en 2 minutes, sans notes</li>
              <li>• Lire un article de Vie publique et en tirer 3 idées</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}

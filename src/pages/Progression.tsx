import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Card, SectionTitle, Stat, ProgressBar, Badge, Empty, Segmented } from '../components/ui';
import { HBars } from '../components/Charts';
import { CURRICULUM, notionName } from '../content';
import { coverageByChapter, coverageByExam, coverageBySubject, notionViews, recurringErrors, results, sessionsBySubject } from '../core/stats';
import { groupOf, subjectName } from '../core/subjects';
import { advanceStats } from '../core/planning';
import { formatDateFr, formatDuration } from '../core/dates';
import { secondsBySubject, sumSeconds } from '../core/time';
import { LEVEL_LABELS } from '../core/srs';

export function ProgressionPage() {
  const { progress, sessions, now } = useStore();
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);
  const [subject, setSubject] = useState(CURRICULUM.subjects[0]?.id);
  const [sector, setSector] = useState<'public' | 'prive'>('public');
  const adv = advanceStats(sessions, progress, now);
  const res = results(progress);
  const errs = recurringErrors(progress);
  const bySubject = coverageBySubject(CURRICULUM, views).filter((r) => r.total > 0);
  const exams = coverageByExam(CURRICULUM, views).filter((e) => e.sector === sector);
  const sess = sessionsBySubject(sessions, progress);
  const timeBySubject = secondsBySubject(progress.timeEntries);
  const cats = {
    maitrisee: views.filter((v) => v.category === 'maitrisee'),
    fragile: views.filter((v) => v.category === 'fragile'),
    nonComprise: views.filter((v) => v.category === 'non-comprise'),
    consultee: views.filter((v) => v.consulted),
  };
  const exById = useMemo(() => {
    const m = new Map<string, { title: string; session: string }>();
    for (const s of sessions) for (const p of s.pages) for (const b of p.blocks) if (b.type === 'exercise') m.set(b.exercise.id, { title: 'question' in b.exercise ? (b.exercise as { question: string }).question : 'statement' in b.exercise ? (b.exercise as { statement: string }).statement : b.exercise.id, session: s.id });
    return m;
  }, [sessions]);

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Progression</h1>
        <p className="muted mt-1">Couverture du programme et maîtrise sont distinctes : consulter une notion ne veut pas dire la maîtriser.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Temps total" value={formatDuration(sumSeconds(progress.timeEntries))} sub="depuis le début" />
        <Stat label="Séances" value={`${adv.done}/${adv.total}`} sub={`${adv.doneAhead} en avance · ${adv.repeats} révision(s) de séance`} />
        <Stat label="Réussite 1re tentative" value={res.firstTryRate === null ? '—' : `${Math.round(res.firstTryRate * 100)} %`} sub={`${res.graded} réponses corrigées`} />
        <Stat label="Réussite actuelle" value={res.latestRate === null ? '—' : `${Math.round(res.latestRate * 100)} %`} sub={`${res.open} réponse(s) rédigée(s)`} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Notions maîtrisées" value={cats.maitrisee.length} color="#16a34a" sub={`sur ${views.length} au référentiel`} />
        <Stat label="Notions fragiles" value={cats.fragile.length} color="#E6A14E" />
        <Stat label="Non comprises" value={cats.nonComprise.length} color="#D77878" sub={`${cats.consultee.length} notion(s) consultée(s)`} />
      </div>

      <section>
        <SectionTitle>Par matière</SectionTitle>
        <Card>
          {bySubject.length ? (
            <div className="space-y-4">
              {bySubject.map((r) => {
                const g = groupOf(r.id);
                const s = sess.get(r.id);
                return (
                  <div key={r.id}>
                    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <button className="font-semibold hover:underline" onClick={() => setSubject(r.id)}>{g.emoji} {r.name}</button>
                      <span className="muted text-xs">
                        couverture {r.consulted}/{r.total} · maîtrise ≥2 : {r.mastered} · {formatDuration(timeBySubject[r.id] || 0)}{s ? ` · séances ${s.done}/${s.total}` : ''}
                      </span>
                    </div>
                    <div className="relative h-3 overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
                      <div className="absolute inset-y-0 left-0 rounded-full opacity-35" style={{ width: `${(r.consulted / r.total) * 100}%`, background: g.color }} />
                      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(r.mastered / r.total) * 100}%`, background: g.color }} />
                    </div>
                  </div>
                );
              })}
              <div className="muted text-xs">Clair : notions consultées · foncé : notions expliquées sans assistance ou maîtrisées.</div>
            </div>
          ) : (
            <Empty>Le référentiel est vide.</Empty>
          )}
        </Card>
      </section>

      <section>
        <SectionTitle>Par chapitre : {subjectName(subject)}</SectionTitle>
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
          {CURRICULUM.subjects.map((s) => (
            <button key={s.id} onClick={() => setSubject(s.id)} className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3 text-xs font-semibold ${subject === s.id ? 'text-white' : 'bg-slate-100 dark:bg-white/10'}`} style={subject === s.id ? { background: groupOf(s.id).color } : undefined}>
              {s.name}
            </button>
          ))}
        </div>
        <Card>
          <div className="space-y-3">
            {coverageByChapter(CURRICULUM, views, subject).map((c) => (
              <div key={c.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{c.name}</span>
                  <span className="muted text-xs">{c.consulted}/{c.total} consultées · niveau moyen {c.avgLevel.toFixed(1)}/3</span>
                </div>
                <ProgressBar value={c.total ? c.avgLevel / 3 : 0} color={groupOf(subject).color} height={6} />
                <div className="mt-1 flex flex-wrap gap-1">
                  {views.filter((v) => v.chapter === c.id).map((v) => (
                    <span key={v.id} title={LEVEL_LABELS[v.level]} className="rounded-md px-1.5 py-0.5 text-[11px]" style={{ background: v.level ? groupOf(subject).color + ['00', '30', '60', 'aa'][v.level] : 'rgba(148,163,184,.15)' }}>
                      {v.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section>
        <SectionTitle action={<Segmented value={sector} onChange={setSector} options={[{ value: 'public', label: 'Concours publics' }, { value: 'prive', label: 'Examens privés' }]} />}>Par concours / examen</SectionTitle>
        <Card>
          <HBars rows={exams.map((e) => ({ label: `${'★'.repeat(Math.max(0, 6 - e.priority))} ${e.name}`, value: e.total ? Math.round((e.consulted / e.total) * 100) : 0, color: sector === 'public' ? '#9673CE' : '#E6A14E', sub: `${e.consulted}/${e.total} notions vues · ${e.mastered} maîtrisées (≥2)` }))} max={100} />
          <p className="muted mt-3 text-xs">Couverture calculée sur les notions du référentiel associées à chaque épreuve. Les programmes marqués « à vérifier » dans le référentiel doivent être confrontés aux textes officiels.</p>
        </Card>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 font-bold">⚠️ Erreurs récurrentes</div>
          {errs.notions.length ? (
            <div className="space-y-1.5">
              {errs.notions.slice(0, 8).map(([n, c]) => (
                <div key={n} className="flex justify-between text-sm"><span>{notionName(n)}</span><Badge color="#D77878">{c} erreur{c > 1 ? 's' : ''}</Badge></div>
              ))}
            </div>
          ) : <div className="muted text-sm">Aucune erreur enregistrée.</div>}
          {errs.failing.length > 0 && (
            <div className="mt-4">
              <div className="mb-1 text-sm font-semibold">Exercices à refaire ({errs.failing.length})</div>
              {errs.failing.slice(0, 6).map((a) => {
                const ex = exById.get(a.exerciseId);
                return (
                  <Link key={a.id} to={`/seance/${ex?.session || a.sessionId}`} className="block truncate text-sm text-[#3d6fb5] hover:underline dark:text-[#8db5ec]">• {ex?.title || a.exerciseId}</Link>
                );
              })}
            </div>
          )}
          <Link to="/carnet" className="mt-3 inline-block text-sm font-semibold text-eco">Carnet d’erreurs →</Link>
        </Card>
        <Card>
          <div className="mb-3 font-bold">🧠 Notions</div>
          <NotionList title="Non comprises" color="#D77878" list={cats.nonComprise.map((v) => v.name)} />
          <NotionList title="Fragiles" color="#E6A14E" list={cats.fragile.map((v) => v.name)} />
          <NotionList title="Maîtrisées" color="#16a34a" list={cats.maitrisee.map((v) => v.name)} />
          <div className="mt-3">
            <div className="mb-1 text-sm font-semibold">Prochaines révisions</div>
            {views.filter((v) => v.nextReview).sort((a, b) => (a.nextReview || 0) - (b.nextReview || 0)).slice(0, 5).map((v) => (
              <div key={v.id} className="muted flex justify-between text-sm"><span>{v.name}</span><span>{formatDateFr(v.nextReview!, { day: 'numeric', month: 'short' })}</span></div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function NotionList({ title, color, list }: { title: string; color: string; list: string[] }) {
  return (
    <div className="mb-3">
      <div className="mb-1 text-sm font-semibold" style={{ color }}>{title} ({list.length})</div>
      <div className="flex flex-wrap gap-1">
        {list.length ? list.slice(0, 20).map((n) => <span key={n} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs dark:bg-white/10">{n}</span>) : <span className="muted text-xs">—</span>}
      </div>
    </div>
  );
}

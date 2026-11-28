import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Card, ProgressBar, SectionTitle, cx } from '../components/ui';
import { DAY_NAMES, formatDuration, sessionDate, formatDateFr } from '../core/dates';
import { sumSeconds } from '../core/time';
import { groupOf, subjectName } from '../core/subjects';
import { missingPrerequisites, sortSessions } from '../core/planning';
import { sessionScore, notionViews } from '../core/stats';
import { CURRICULUM, examName } from '../content';

export function Parcours() {
  const { sessions, progress } = useStore();
  const [filter, setFilter] = useState<string>('tout');
  const groups = useMemo(() => [...new Set(sessions.map((s) => groupOf(s.subject).id))], [sessions]);
  const filtered = sortSessions(sessions).filter((s) => filter === 'tout' || groupOf(s.subject).id === filter || s.track === filter);
  const weeks = [...new Set(filtered.map((s) => s.week))];
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);

  return (
    <div className="space-y-6 pb-6 pt-2">
      <header>
        <h1 className="h1">Parcours</h1>
        <p className="muted mt-1">Toutes les séances disponibles. Vous pouvez avancer librement sur les jours et semaines suivants.</p>
      </header>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <FilterChip active={filter === 'tout'} onClick={() => setFilter('tout')} label="Tout" />
        {groups.map((g) => (
          <FilterChip key={g} active={filter === g} onClick={() => setFilter(g)} label={`${groupOf(g).emoji} ${groupOf(g).name}`} color={groupOf(g).color} />
        ))}
        {CURRICULUM.tracks.map((t) => (
          <FilterChip key={t.id} active={filter === t.id} onClick={() => setFilter(t.id)} label={`🎯 ${t.name}`} />
        ))}
      </div>

      {weeks.map((w) => (
        <section key={w}>
          <SectionTitle>Semaine {w}</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {filtered
              .filter((s) => s.week === w)
              .map((s) => {
                const sp = progress.sessions[s.id];
                const g = groupOf(s.subject);
                const secs = sumSeconds(progress.timeEntries, { sessionId: s.id });
                const score = sessionScore(progress, s.id);
                const missing = missingPrerequisites(s, progress, sessions);
                const pct = sp?.status === 'terminee' ? 1 : sp ? sp.visitedPages.length / s.pages.length : 0;
                return (
                  <Link key={s.id} to={`/seance/${s.id}`}>
                    <Card className="h-full !p-4 transition hover:-translate-y-0.5 hover:shadow-lg" accent={g.color}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold" style={{ color: g.color }}>{g.emoji} {subjectName(s.subject)}</span>
                        <span className="muted capitalize">{DAY_NAMES[s.day - 1]} · {formatDateFr(sessionDate(progress.settings.startDate, s.week, s.day), { day: 'numeric', month: 'short' })}</span>
                      </div>
                      <div className="font-bold leading-snug">{s.title}</div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {sp?.status === 'terminee' && <Badge color="#16a34a">✓ Terminée{sp.completions > 1 ? ` ×${sp.completions}` : ''}</Badge>}
                        {sp?.status === 'en-cours' && <Badge color="#E6A14E">En cours</Badge>}
                        {s.optional && <Badge color="#8395AC">Facultative</Badge>}
                        {s.track && <Badge color="#64748b">{CURRICULUM.tracks.find((t) => t.id === s.track)?.name || s.track}</Badge>}
                        {missing.length > 0 && <Badge color="#94a3b8">🧩 Prérequis</Badge>}
                        <span className="muted text-xs">{s.durationMin} min · {s.pages.length} pages{secs ? ` · ${formatDuration(secs)} réalisées` : ''}{score.score !== null ? ` · ${Math.round(score.score * 100)} %` : ''}</span>
                      </div>
                      <ProgressBar className="mt-3" value={pct} color={g.color} height={6} />
                    </Card>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}

      <section>
        <SectionTitle>Parcours spécifiques des examens</SectionTitle>
        <p className="muted -mt-1 mb-3 text-sm">Chaque catégorie d’épreuve est reliée aux notions du référentiel. Les séances correspondantes seront ajoutées par ChatGPT au fil des semaines.</p>
        <div className="grid gap-4 lg:grid-cols-3">
          {CURRICULUM.tracks.map((t) => (
            <Card key={t.id}>
              <div className="font-bold">{t.name}</div>
              <div className="muted mb-3 text-xs">{examName(t.exam)}</div>
              <div className="space-y-2.5">
                {t.categories.map((c) => {
                  const ns = views.filter((v) => c.notions.includes(v.id));
                  const seen = ns.filter((v) => v.consulted).length;
                  return (
                    <div key={c.id}>
                      <div className="flex justify-between text-sm">
                        <span>{c.name}</span>
                        <span className="muted text-xs">{seen}/{ns.length}</span>
                      </div>
                      <ProgressBar value={ns.length ? seen / ns.length : 0} color={groupOf(c.subject).color} height={5} />
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function FilterChip({ active, onClick, label, color }: { active: boolean; onClick: () => void; label: string; color?: string }) {
  return (
    <button onClick={onClick} className={cx('min-h-[40px] shrink-0 whitespace-nowrap rounded-full border px-3.5 text-sm font-semibold transition', active ? 'border-transparent text-white' : 'border-slate-300 dark:border-white/15')} style={active ? { background: color || '#1f2433' } : undefined}>
      {label}
    </button>
  );
}

import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { usePlan } from '../state/usePlan';
import { Badge, Card, ProgressBar, SectionTitle, Stat } from '../components/ui';
import { goalOfSession, TRACK_COLORS } from '../core/goals';
import { minutesLabel } from '../core/scheduler';
import { sortSessions } from '../core/planning';
import { groupOf, subjectName } from '../core/subjects';
import { notionViews, coverageBySubject } from '../core/stats';
import { CURRICULUM } from '../content';
import { formatDateFr } from '../core/dates';

const INET_SUBJECTS = ['institutions-politiques', 'droit-constitutionnel', 'droit-administratif', 'institutions-administratives', 'collectivites-territoriales', 'fonction-publique', 'finances-publiques', 'finances-locales', 'macroeconomie', 'theories-economiques', 'economie-internationale', 'politiques-publiques', 'management-public', 'culture-generale', 'geopolitique', 'union-europeenne', 'methodologie'];

const BDF_BLOCKS = [
  { goal: 'bdf-aptitude', title: 'Tests d’aptitude', to: '/aptitude', subjects: ['aptitude', 'logique', 'mathematiques'], desc: 'Raisonnement numérique, logique, verbal et abstrait, chronométré.' },
  { goal: 'bdf-dossier', title: 'Étude de dossier (épreuve principale)', to: '/matieres/etude-dossier', subjects: ['etude-dossier'], desc: 'Méthode progressive, lecture de tableaux et graphiques, entraînements rédigés puis examens blancs de 3 h.' },
  { goal: 'bdf-anglais', title: 'Anglais', to: '/matieres/anglais', subjects: ['anglais'], desc: 'Grammaire, vocabulaire bancaire et financier, compréhension de la presse économique.' },
  { goal: 'bdf-eco', title: 'Économie et culture financière', to: '/matieres/culture-financiere', subjects: ['culture-financiere'], desc: 'Banque centrale, BCE, politique monétaire, inflation, système bancaire, marchés.' },
  { goal: 'bdf-consolidation', title: 'Examens blancs et consolidation', to: '/redactions', subjects: [], desc: 'À partir de mars : examens blancs complets, corrections et révision finale.' },
];

export function Prepa() {
  const { track = 'inet' } = useParams();
  const { progress, sessions, calendar } = useStore();
  const plan = usePlan();
  const t = track === 'bdf' ? 'bdf' : 'inet';
  const color = TRACK_COLORS[t];
  const goals = plan.goals.filter((g) => g.goal.track === t);
  const target = goals.reduce((a, g) => a + g.targetMin, 0);
  const worked = goals.reduce((a, g) => a + g.workedMin, 0);
  const ev = calendar.find((e) => e.exam === t);
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);
  const cov = coverageBySubject(CURRICULUM, views);
  const trackSessions = sortSessions(sessions).filter((s) => (goalOfSession(s) || '').startsWith(t));

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <div className="text-xs font-bold uppercase" style={{ color }}>Objectif principal</div>
        <h1 className="h1">{t === 'bdf' ? '🏦 Cadre de la Banque de France' : '🏛️ Administrateur territorial — INET'}</h1>
        {t === 'bdf' ? (
          <p className="muted mt-1">Priorité calendaire jusqu’à l’écrit (date de travail : 20 mars 2027, à confirmer). Structure retenue selon vos informations, à vérifier sur l’avis de concours officiel.</p>
        ) : (
          <p className="muted mt-1">Progression parallèle (≈ 25 h avant le 20 mars), puis montée en puissance avant les écrits. Les connaissances communes (économie, finances publiques, anglais) sont mutualisées avec la Banque de France.</p>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Réalisé" value={minutesLabel(worked)} sub={`sur ${minutesLabel(target)} prévues`} color={color} />
        <Stat label="Reste" value={minutesLabel(Math.max(0, target - worked))} />
        <Stat label="Séances" value={`${trackSessions.filter((s) => progress.sessions[s.id]?.status === 'terminee').length}/${trackSessions.length}`} sub="disponibles" />
        <Stat label="Statut des dates" value={ev ? (ev.dateStatus === 'confirmee' ? 'Confirmées' : ev.dateStatus === 'estimation' ? 'Prévisionnelles' : 'Non publiées') : '—'} sub={ev?.lastVerified ? `vérifié le ${formatDateFr(ev.lastVerified)}` : 'jamais vérifiées'} />
      </div>

      <section>
        <SectionTitle>{t === 'bdf' ? 'Les cinq blocs' : 'Objectifs'}</SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          {(t === 'bdf' ? BDF_BLOCKS : goals.map((g) => ({ goal: g.goal.id, title: g.goal.name, to: '/planning', subjects: [], desc: g.goal.notes || '' }))).map((b) => {
            const st = plan.goals.find((g) => g.goal.id === b.goal);
            return (
              <Link key={b.goal} to={b.to}>
                <Card className="h-full" accent={color}>
                  <div className="font-bold">{b.title}</div>
                  <div className="muted text-sm">{b.desc}</div>
                  {st && (
                    <>
                      <ProgressBar className="mt-2" value={st.progress} color={color} height={6} />
                      <div className="muted mt-1 text-xs">{minutesLabel(st.workedMin)} / {minutesLabel(st.targetMin)} · planifié {minutesLabel(st.plannedMin)} · échéance {formatDateFr(st.goal.deadline)}</div>
                    </>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {t === 'inet' && (
        <section>
          <SectionTitle>Matières du concours</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {INET_SUBJECTS.map((id) => {
              const c = cov.find((x) => x.id === id);
              const g = groupOf(id);
              return (
                <Link key={id} to={`/matieres/${id}`}>
                  <Card className="!p-4">
                    <div className="text-sm font-semibold" style={{ color: g.color }}>{g.emoji} {subjectName(id)}</div>
                    {c && <><ProgressBar className="mt-2" value={c.total ? c.consulted / c.total : 0} color={g.color} height={5} /><div className="muted mt-1 text-xs">{c.consulted}/{c.total} notions vues · {c.mastered} maîtrisées</div></>}
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <SectionTitle>Séances de cours rattachées</SectionTitle>
        <div className="grid gap-2 md:grid-cols-2">
          {trackSessions.map((s) => (
            <Link key={s.id} to={`/seance/${s.id}`}>
              <Card className="!p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{s.title}</span>
                  {progress.sessions[s.id]?.status === 'terminee' ? <Badge color="#16a34a">✓</Badge> : <span className="muted text-xs">{s.durationMin} min</span>}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {ev && (
        <Card>
          <div className="font-bold">Calendrier et conditions</div>
          <div className="mt-2 space-y-1 text-sm">
            {ev.examDates.map((d) => <div key={d.label} className="flex justify-between gap-2"><span className="muted">{d.label}</span><span>{/^\d{4}/.test(d.date) ? formatDateFr(d.date) : d.date}</span></div>)}
          </div>
          {ev.notes && <p className="muted mt-2 text-xs">{ev.notes}</p>}
          <Link to="/calendrier" className="mt-2 inline-block text-sm font-semibold text-eco">Détails et modification des dates →</Link>
        </Card>
      )}
    </div>
  );
}

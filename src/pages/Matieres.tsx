import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, Modal, ProgressBar, SectionTitle, cx } from '../components/ui';
import { CURRICULUM } from '../content';
import { groupOf, subjectName, GROUPS } from '../core/subjects';
import { notionViews } from '../core/stats';
import { buildBank, buildCards, cardStats } from '../core/practice';
import { sortSessions } from '../core/planning';
import { Markdown } from '../components/Markdown';
import { openFile } from './Bibliotheque';
import type { LibCourse, LibResource } from '../core/schema';

export function Matieres() {
  const { library, progress } = useStore();
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);
  const groups = GROUPS.filter((g) => CURRICULUM.subjects.some((s) => s.group === g.id));
  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Matières</h1>
        <p className="muted mt-1">Chaque matière regroupe ses chapitres, cours, fiches, exercices, QCM, flashcards, ressources, PDF et examens blancs.</p>
      </header>
      {groups.map((g) => (
        <section key={g.id}>
          <SectionTitle>{g.emoji} {g.name}</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM.subjects.filter((s) => s.group === g.id).map((s) => {
              const v = views.filter((x) => x.subject === s.id);
              const seen = v.filter((x) => x.consulted).length;
              return (
                <Link key={s.id} to={`/matieres/${s.id}`}>
                  <Card className="h-full !p-4" accent={g.color}>
                    <div className="font-bold">{s.name}</div>
                    <div className="muted text-xs">{s.chapters.length} chapitre(s) · {v.length} notions</div>
                    <ProgressBar className="mt-2" value={v.length ? seen / v.length : 0} color={g.color} height={5} />
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {library.subjects.length > 0 && (
        <section>
          <SectionTitle>Mes matières</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {library.subjects.map((s) => (
              <Link key={s.id} to={`/matieres/${s.id}`}><Card className="!p-4" accent={s.color}><div className="font-bold">{s.name}</div><div className="muted text-xs">{s.chapters.length} chapitre(s)</div></Card></Link>
            ))}
          </div>
        </section>
      )}
      <Link to="/bibliotheque?tab=subjects"><Button variant="soft">+ Ajouter une matière</Button></Link>
    </div>
  );
}

export function MatiereDetail() {
  const { id = '' } = useParams();
  const { sessions, library, progress, now } = useStore();
  const cur = CURRICULUM.subjects.find((s) => s.id === id);
  const custom = library.subjects.find((s) => s.id === id);
  const color = custom?.color || groupOf(id).color;
  const name = cur?.name || custom?.name || progress.goals.find((g) => g.id === id)?.name || subjectName(id);
  const views = useMemo(() => notionViews(CURRICULUM, progress), [progress]);
  const bank = useMemo(() => buildBank(sessions, library).filter((b) => b.subject === id), [sessions, library, id]);
  const cards = useMemo(() => buildCards(sessions, library).filter((c) => c.subject === id), [sessions, library, id]);
  const cs = cardStats(cards, progress.cardStates, now);
  const subSessions = sortSessions(sessions).filter((s) => s.subject === id);
  const courses = library.courses.filter((c) => c.subject === id);
  const resources = library.resources.filter((r) => r.subject === id);
  const files = library.files.filter((f) => f.subject === id);
  const dossiers = library.dossiers.filter((d) => d.subject === id);
  const [course, setCourse] = useState<LibCourse | null>(null);
  const chapters: { id: string; name: string; notions?: { id: string; name: string }[]; subchapters?: { name: string }[] }[] = cur?.chapters || custom?.chapters || [];

  return (
    <div className="space-y-6 pb-8 pt-2">
      <Link to="/matieres" className="text-sm font-semibold text-eco">← Matières</Link>
      <header>
        <h1 className="h1" style={{ color }}>{name}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link to={`/entrainement?subject=${id}`}><Button variant="soft">✅ QCM ({bank.length})</Button></Link>
          <Link to="/entrainement?tab=cartes"><Button variant="soft">🃏 Flashcards ({cs.total}, {cs.due} à revoir)</Button></Link>
          <Link to={`/bibliotheque?subject=${id}`}><Button variant="ghost">+ Ajouter un contenu</Button></Link>
        </div>
      </header>

      {chapters.length > 0 && (
        <section>
          <SectionTitle>Chapitres</SectionTitle>
          <div className="space-y-2">
            {chapters.map((c) => {
              const v = views.filter((x) => x.chapter === c.id);
              const chapBank = bank.filter((b) => b.chapter === c.name);
              const chapCourses = courses.filter((x) => x.chapter === c.name || x.chapter === c.id);
              return (
                <Card key={c.id} className="!p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">{c.name}</div>
                    <div className="flex gap-1.5 text-xs">
                      {chapCourses.length > 0 && <Badge color={color}>{chapCourses.length} cours</Badge>}
                      {chapBank.length > 0 && <Link to={`/entrainement?subject=${id}&chapter=${encodeURIComponent(c.name)}`}><Badge color="#16a34a">{chapBank.length} QCM →</Badge></Link>}
                    </div>
                  </div>
                  {c.subchapters && c.subchapters.length > 0 && <div className="muted mt-1 text-xs">Sous-chapitres : {c.subchapters.map((s) => s.name).join(' · ')}</div>}
                  {v.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {v.map((n) => <span key={n.id} title={`Niveau ${n.level}/3`} className={cx('rounded-md px-1.5 py-0.5 text-[11px]', n.level >= 2 ? 'font-semibold' : '')} style={{ background: n.level ? color + ['00', '30', '60', 'aa'][n.level] : 'rgba(148,163,184,.15)' }}>{n.name}</span>)}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <SectionTitle>Séances de cours</SectionTitle>
        {subSessions.length ? (
          <div className="grid gap-2 md:grid-cols-2">
            {subSessions.map((s) => (
              <Link key={s.id} to={`/seance/${s.id}`}><Card className="!p-3"><div className="flex justify-between gap-2"><span className="text-sm font-semibold">{s.title}</span>{progress.sessions[s.id]?.status === 'terminee' ? <Badge color="#16a34a">✓</Badge> : <span className="muted text-xs">{s.durationMin} min</span>}</div></Card></Link>
            ))}
          </div>
        ) : <Empty>Pas encore de séance intégrée : importez-en via l’onglet ChatGPT, ou ajoutez un cours dans la Bibliothèque.</Empty>}
      </section>

      {courses.length > 0 && (
        <section>
          <SectionTitle>Cours et fiches</SectionTitle>
          <div className="grid gap-2 md:grid-cols-2">
            {courses.map((c) => <Card key={c.id} className="!p-3" onClick={() => setCourse(c)}><div className="text-sm font-semibold">{c.kind === 'fiche' ? '🗒️' : '📄'} {c.title}</div><div className="muted text-xs">{c.chapter || 'Sans chapitre'}{c.minutes ? ` · ${c.minutes} min` : ''}</div></Card>)}
          </div>
        </section>
      )}

      {dossiers.length > 0 && (
        <section>
          <SectionTitle>Dossiers</SectionTitle>
          {dossiers.map((d) => <Link key={d.id} to={`/dossiers/${d.id}`}><Card className="!p-3"><div className="text-sm font-semibold">🗞️ {d.title}</div><div className="muted text-xs">{d.date}</div></Card></Link>)}
        </section>
      )}

      <ResourcesBlock resources={resources} />

      {files.length > 0 && (
        <section>
          <SectionTitle>PDF</SectionTitle>
          <div className="grid gap-2 md:grid-cols-2">{files.map((f) => <Card key={f.id} className="!p-3" onClick={() => openFile(f.id)}><div className="text-sm font-semibold">📎 {f.name}</div></Card>)}</div>
        </section>
      )}

      {course && (
        <Modal open onClose={() => setCourse(null)} title={course.title} wide>
          <Markdown text={course.body} />
        </Modal>
      )}
    </div>
  );
}

const CAT: [LibResource['category'], string][] = [['indispensable', '⭐ Indispensables'], ['complementaire', 'Complémentaires'], ['approfondissement', 'Approfondissement'], ['actualite', 'Actualités']];

export function ResourcesBlock({ resources }: { resources: LibResource[] }) {
  if (!resources.length) return null;
  return (
    <section>
      <SectionTitle>Ressources</SectionTitle>
      <div className="space-y-4">
        {CAT.map(([k, l]) => {
          const list = resources.filter((r) => r.category === k);
          if (!list.length) return null;
          return (
            <div key={k}>
              <div className="mb-2 text-sm font-bold">{l}</div>
              <div className="grid gap-2 md:grid-cols-2">{list.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ResourceCard({ r }: { r: LibResource }) {
  return (
    <a href={r.url} target="_blank" rel="noreferrer">
      <Card className="h-full !p-3 hover:shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="text-sm font-semibold">{r.title} ↗</div>
          <Badge color="#64748b">{r.type}</Badge>
        </div>
        <div className="muted text-xs">{[r.author, r.org].filter(Boolean).join(' · ')}{r.minutes ? ` · ${r.minutes} min` : ''} · niveau {r.level}/3{r.publishedAt ? ` · ${r.publishedAt}` : ''}</div>
        {r.interest && <div className="mt-1 text-xs">{r.interest}</div>}
      </Card>
    </a>
  );
}

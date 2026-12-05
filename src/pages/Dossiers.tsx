import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, SectionTitle } from '../components/ui';
import { Markdown } from '../components/Markdown';
import { DOSSIER_SECTIONS } from '../core/schema';
import { ExerciseCard } from '../exercises/Exercise';
import { ExerciseHostCtx } from '../exercises/context';
import { formatDateFr } from '../core/dates';
import { subjectName } from '../core/subjects';
import { ResourceCard } from './Matieres';
import { CURRICULUM } from '../content';

export function Dossiers() {
  const { library } = useStore();
  const [theme, setTheme] = useState('');
  const themes = [...new Set(library.dossiers.map((d) => d.theme))];
  const list = library.dossiers.filter((d) => !theme || d.theme === theme).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-6 pb-8 pt-2">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">🗞️ Études de dossiers et actualités</h1>
          <p className="muted mt-1">Dossiers datés, structurés en 14 parties, inspirés des classes préparatoires ECG. Sans IA intégrée, l’actualité est mise à jour manuellement : ajoutez ou importez les dossiers préparés avec ChatGPT.</p>
        </div>
        <Link to="/bibliotheque?tab=dossiers"><Button>+ Ajouter un dossier</Button></Link>
      </header>
      {themes.length > 1 && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setTheme('')} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${!theme ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-slate-100 dark:bg-white/10'}`}>Tous</button>
          {themes.map((t) => <button key={t} onClick={() => setTheme(t)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${theme === t ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-slate-100 dark:bg-white/10'}`}>{t}</button>)}
        </div>
      )}
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((d) => (
            <Link key={d.id} to={`/dossiers/${d.id}`}>
              <Card className="h-full">
                <div className="flex justify-between gap-2"><Badge color="#B5643C">{d.theme}</Badge>{d.status === 'provisoire' && <Badge color="#b7791f">Provisoire</Badge>}</div>
                <div className="mt-2 font-bold">{d.title}</div>
                <div className="muted text-xs">Mis à jour le {formatDateFr(d.date)} · {subjectName(d.subject)}</div>
              </Card>
            </Link>
          ))}
        </div>
      ) : <Empty>Aucun dossier.</Empty>}
      <Card>
        <div className="font-bold">Thèmes à couvrir</div>
        <div className="muted mt-1 text-sm">Géopolitique internationale · économie mondiale · relations internationales · dette publique · politiques monétaires · Union européenne · énergie · intelligence artificielle · démographie · travail · inégalités · environnement · transformations sociales · grandes puissances.</div>
        <div className="muted mt-2 text-xs">Chapitres de géopolitique du référentiel : {CURRICULUM.subjects.find((s) => s.id === 'geopolitique')?.chapters.map((c) => c.name).join(' · ')}</div>
      </Card>
    </div>
  );
}

export function DossierDetail() {
  const { id } = useParams();
  const { library } = useStore();
  const d = library.dossiers.find((x) => x.id === id);
  if (!d) return <div className="py-16 text-center">Dossier introuvable. <Link to="/dossiers" className="text-eco">Retour</Link></div>;
  const res = library.resources.filter((r) => r.subject === d.subject).slice(0, 4);
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8 pt-2">
      <Link to="/dossiers" className="text-sm font-semibold text-eco">← Dossiers</Link>
      <header>
        <div className="flex gap-2"><Badge color="#B5643C">{d.theme}</Badge>{d.status === 'provisoire' && <Badge color="#b7791f">Contenu provisoire — chiffres à vérifier</Badge>}</div>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight">{d.title}</h1>
        <div className="muted text-sm">Dossier daté du {formatDateFr(d.date)}</div>
      </header>
      <nav className="flex flex-wrap gap-1.5 text-xs">
        {DOSSIER_SECTIONS.filter(([k]) => d.sections[k]).map(([k, l], i) => <a key={k} href={`#sec-${k}`} className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-white/10">{i + 1}. {l}</a>)}
      </nav>
      {DOSSIER_SECTIONS.filter(([k]) => d.sections[k]).map(([k, l], i) => (
        <section key={k} id={`sec-${k}`} className="scroll-mt-4">
          <SectionTitle>{i + 1}. {l}</SectionTitle>
          <div className="font-serif text-[1.04em]"><Markdown text={d.sections[k]} /></div>
        </section>
      ))}
      {d.exercises.length > 0 && (
        <section>
          <SectionTitle>Exercices</SectionTitle>
          <ExerciseHostCtx.Provider value={{ context: 'seance', deferred: false, revealed: true }}>
            {d.exercises.map((e, i) => <ExerciseCard key={e.id} exercise={e} index={i + 1} />)}
          </ExerciseHostCtx.Provider>
        </section>
      )}
      {res.length > 0 && (
        <section>
          <SectionTitle>Pour aller plus loin</SectionTitle>
          <div className="grid gap-2 md:grid-cols-2">{res.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
        </section>
      )}
    </div>
  );
}

export function Ressources() {
  const { library } = useStore();
  const [subject, setSubject] = useState('');
  const subjects = [...new Set(library.resources.map((r) => r.subject))];
  const list = library.resources.filter((r) => !subject || r.subject === subject);
  return (
    <div className="space-y-5 pb-8 pt-2">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">🔗 Ressources</h1>
          <p className="muted mt-1">Ressources gratuites et fiables, classées par intérêt. Aucun lien n’est inventé : ajoutez les vôtres depuis la Bibliothèque.</p>
        </div>
        <Link to="/bibliotheque?tab=resources"><Button>+ Ajouter</Button></Link>
      </header>
      <select className="input !w-auto" value={subject} onChange={(e) => setSubject(e.target.value)}>
        <option value="">Toutes les matières ({library.resources.length})</option>
        {subjects.map((s) => <option key={s} value={s}>{subjectName(s)}</option>)}
      </select>
      <div className="grid gap-2 md:grid-cols-2">{list.map((r) => <div key={r.id}><div className="muted mb-1 text-[11px] uppercase">{subjectName(r.subject)} · {r.category}</div><ResourceCard r={r} /></div>)}</div>
    </div>
  );
}

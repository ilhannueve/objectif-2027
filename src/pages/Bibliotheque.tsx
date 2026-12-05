import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, Modal, cx } from '../components/ui';
import { BUILTIN_IDS, CURRICULUM } from '../content';
import { CSV_TEMPLATES, cardsFromCsv, importLibraryPack, questionsFromCsv, removeItem, resourcesFromCsv, restoreHidden, upsert, type Collection } from '../core/library';
import { DOSSIER_SECTIONS, LibQuestionSchema, LibraryPackSchema, formatZodError, type LibCard, type LibCourse, type LibDossier, type LibQuestion, type LibResource, type LibSubject } from '../core/schema';
import { readFileText, shareOrDownload, downloadText } from '../core/io';
import { save, load, remove } from '../core/storage';
import { stripCodeFence } from '../core/merge';
import { uid } from '../core/uid';
import { dayKey } from '../core/dates';
import { subjectName } from '../core/subjects';

type Tab = 'courses' | 'questions' | 'cards' | 'resources' | 'files' | 'dossiers' | 'subjects' | 'import';
const TABS: [Tab, string][] = [['courses', '📄 Cours et fiches'], ['questions', '✅ QCM'], ['cards', '🃏 Flashcards'], ['resources', '🔗 Ressources'], ['files', '📎 PDF'], ['dossiers', '🗞️ Dossiers'], ['subjects', '📚 Matières'], ['import', '📥 Import CSV / JSON']];

export function useSubjectOptions() {
  const { library, progress } = useStore();
  const opts = new Map<string, string>();
  for (const s of CURRICULUM.subjects) opts.set(s.id, s.name);
  for (const s of library.subjects) opts.set(s.id, s.name);
  for (const g of progress.goals.filter((x) => x.track === 'partiels')) opts.set(g.id, g.name);
  return [...opts.entries()].sort((a, b) => a[1].localeCompare(b[1], 'fr'));
}

export function SubjectSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const opts = useSubjectOptions();
  return (
    <select className="input mt-1" value={value} onChange={(e) => onChange(e.target.value)}>
      {!opts.some(([id]) => id === value) && <option value={value}>{value || '— choisir —'}</option>}
      {opts.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  );
}

const kw = (s: string) => s.split(/[|,]/).map((x) => x.trim()).filter(Boolean);

export function Bibliotheque() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'courses');
  const tabParam = params.get('tab') as Tab | null;
  useEffect(() => { if (tabParam) setTab(tabParam); }, [tabParam]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<{ c: Collection; item: Record<string, unknown> | null } | null>(null);
  const { library, setLibrary, userLibrary, progress } = useStore();
  const presetSubject = params.get('subject') || 'culture-generale';
  const match = (...t: (string | null | undefined)[]) => !q || t.join(' ').toLowerCase().includes(q.toLowerCase());
  const del = async (c: Collection, id: string) => {
    if (!window.confirm('Supprimer cet élément ? (les contenus intégrés sont seulement masqués et restaurables)')) return;
    if (c === 'files') await remove(`file:${id}`);
    await setLibrary((l) => removeItem(l, c, id, BUILTIN_IDS.has(`${c}:${id}`)));
  };
  const goalName = (id: string) => progress.goals.find((g) => g.id === id)?.name || subjectName(id);

  const row = (c: Collection, id: string, title: string, sub: string, item: Record<string, unknown>) => (
    <Card key={id} className="!p-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{title}</div>
          <div className="muted truncate text-xs">{sub}{BUILTIN_IDS.has(`${c}:${id}`) ? ' · intégré' : ''}</div>
        </div>
        {c !== 'files' && <button className="text-xs font-semibold text-eco" onClick={() => setEditing({ c, item })}>Modifier</button>}
        <button className="text-xs text-rose-600" onClick={() => del(c, id)}>Supprimer</button>
      </div>
    </Card>
  );

  return (
    <div className="space-y-5 pb-8 pt-2">
      <header>
        <h1 className="h1">📚 Bibliothèque</h1>
        <p className="muted mt-1">Ajoutez, modifiez et supprimez vos contenus sans programmation. Tout est enregistré sur l’iPad et inclus dans les sauvegardes.</p>
      </header>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
        {TABS.map(([t, l]) => <button key={t} onClick={() => setTab(t)} className={cx('min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold', tab === t ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-slate-100 dark:bg-white/10')}>{l}</button>)}
      </div>
      {tab !== 'import' && (
        <div className="flex flex-wrap gap-2">
          <input className="input !w-auto flex-1" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
          {tab !== 'files' && <Button onClick={() => setEditing({ c: tab as Collection, item: null })}>+ Ajouter</Button>}
          {tab === 'files' && <PdfUpload subject={presetSubject} />}
        </div>
      )}

      {tab === 'courses' && <List items={library.courses.filter((x) => match(x.title, x.subject, x.chapter)).map((x) => row('courses', x.id, x.title, `${x.kind === 'fiche' ? 'Fiche' : 'Cours'} · ${goalName(x.subject)}${x.chapter ? ' · ' + x.chapter : ''}`, x))} empty="Aucun cours ajouté. Collez un cours préparé avec ChatGPT (format Markdown simple)." />}
      {tab === 'questions' && <List items={library.questions.filter((x) => match(qText(x), x.subject, x.chapter, x.keywords.join(' '))).map((x) => row('questions', x.id, qText(x), `${goalName(x.subject)}${x.chapter ? ' · ' + x.chapter : ''} · ${x.type} · ${x.points} pt`, x as unknown as Record<string, unknown>))} empty="Aucun QCM ajouté : utilisez « Ajouter » ou l’import CSV." />}
      {tab === 'cards' && <List items={library.cards.filter((x) => match(x.front, x.back, x.subject)).map((x) => row('cards', x.id, x.front, `${goalName(x.subject)} · ${x.kind}`, x))} empty="Aucune flashcard." />}
      {tab === 'resources' && <List items={library.resources.filter((x) => match(x.title, x.org, x.subject)).map((x) => row('resources', x.id, x.title, `${goalName(x.subject)} · ${x.category} · ${x.org || x.type}`, x))} empty="Aucune ressource." />}
      {tab === 'files' && <List items={library.files.filter((x) => match(x.name, x.subject)).map((x) => <FileRow key={x.id} f={x} onDelete={() => del('files', x.id)} />)} empty="Aucun PDF. Ajoutez vos supports de cours (ils restent sur l’iPad)." />}
      {tab === 'dossiers' && <List items={library.dossiers.filter((x) => match(x.title, x.theme)).map((x) => row('dossiers', x.id, x.title, `${x.date} · ${x.theme} · ${x.status}`, x))} empty="Aucun dossier." />}
      {tab === 'subjects' && (
        <>
          <p className="muted text-sm">Les matières du référentiel sont intégrées. Ajoutez ici vos propres matières, chapitres et sous-chapitres (un chapitre par ligne ; sous-chapitres après « {'>'} », séparés par « ; »).</p>
          <List items={library.subjects.filter((x) => match(x.name)).map((x) => row('subjects', x.id, x.name, `${x.chapters.length} chapitre(s)`, x))} empty="Aucune matière personnalisée." />
        </>
      )}
      {tab === 'import' && <ImportPanel />}
      {userLibrary.hidden.length > 0 && tab !== 'import' && <button className="muted text-xs underline" onClick={() => setLibrary(restoreHidden)}>Restaurer les {userLibrary.hidden.length} contenu(s) intégré(s) masqué(s)</button>}
      {editing && <Editor c={editing.c} item={editing.item} presetSubject={presetSubject} onClose={() => setEditing(null)} />}
    </div>
  );
}

function List({ items, empty }: { items: JSX.Element[]; empty: string }) {
  return items.length ? <div className="grid gap-2 md:grid-cols-2">{items}</div> : <Empty>{empty}</Empty>;
}

export function qText(x: LibQuestion) {
  return x.type === 'mcq' || x.type === 'numeric' ? x.question : x.type === 'truefalse' ? x.statement : x.type === 'open' ? x.prompt : x.type === 'flashcard' ? x.front : x.type === 'order' ? x.instructions : (x.instructions || x.id);
}

function FileRow({ f, onDelete }: { f: { id: string; name: string; size: number; subject: string }; onDelete: () => void }) {
  return (
    <Card className="!p-3">
      <div className="flex items-center gap-3">
        <span className="text-2xl">📎</span>
        <div className="min-w-0 flex-1"><div className="truncate font-semibold">{f.name}</div><div className="muted text-xs">{subjectName(f.subject)} · {(f.size / 1024 / 1024).toFixed(1)} Mo</div></div>
        <button className="text-xs font-semibold text-eco" onClick={() => openFile(f.id)}>Ouvrir</button>
        <button className="text-xs text-rose-600" onClick={onDelete}>Supprimer</button>
      </div>
    </Card>
  );
}

export async function openFile(id: string) {
  const blob = await load<Blob>(`file:${id}`);
  if (!blob) return window.alert('Fichier introuvable sur cet appareil.');
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function PdfUpload({ subject }: { subject: string }) {
  const { setLibrary } = useStore();
  const ref = useRef<HTMLInputElement>(null);
  const [sub, setSub] = useState(subject);
  const [chapter, setChapter] = useState('');
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="w-56"><SubjectSelect value={sub} onChange={setSub} /></div>
      <input className="input !w-40" placeholder="Chapitre (facultatif)" value={chapter} onChange={(e) => setChapter(e.target.value)} />
      <Button onClick={() => ref.current?.click()}>+ Ajouter un PDF</Button>
      <input ref={ref} type="file" accept="application/pdf,.pdf" multiple className="hidden" onChange={async (e) => {
        for (const f of Array.from(e.target.files || [])) {
          const id = uid('pdf');
          await save(`file:${id}`, f);
          await setLibrary((l) => upsert(l, 'files', { id, subject: sub, chapter: chapter || null, subchapter: null, name: f.name, size: f.size, mime: f.type || 'application/pdf', addedAt: Date.now() }));
        }
        e.target.value = '';
      }} />
    </div>
  );
}

function Editor({ c, item, presetSubject, onClose }: { c: Collection; item: Record<string, unknown> | null; presetSubject: string; onClose: () => void }) {
  const { setLibrary } = useStore();
  const [err, setErr] = useState('');
  const commit = async (obj: unknown) => {
    await setLibrary((l) => upsert(l, c, obj as never));
    onClose();
  };
  const title = `${item ? 'Modifier' : 'Ajouter'} — ${TABS.find(([t]) => t === c)?.[1] || c}`;
  return (
    <Modal open onClose={onClose} title={title} wide>
      {c === 'courses' && <CourseForm init={item as LibCourse | null} preset={presetSubject} onSave={commit} />}
      {c === 'questions' && <QuestionForm init={item as LibQuestion | null} preset={presetSubject} onSave={commit} setErr={setErr} />}
      {c === 'cards' && <CardForm init={item as LibCard | null} preset={presetSubject} onSave={commit} />}
      {c === 'resources' && <ResourceForm init={item as LibResource | null} preset={presetSubject} onSave={commit} setErr={setErr} />}
      {c === 'dossiers' && <DossierForm init={item as LibDossier | null} onSave={commit} />}
      {c === 'subjects' && <SubjectForm init={item as LibSubject | null} onSave={commit} />}
      {err && <pre className="mt-2 whitespace-pre-wrap text-sm text-rose-600">{err}</pre>}
    </Modal>
  );
}

function CourseForm({ init, preset, onSave }: { init: LibCourse | null; preset: string; onSave: (o: LibCourse) => void }) {
  const [f, setF] = useState<LibCourse>(init ?? { id: uid('cours'), subject: preset, chapter: null, subchapter: null, title: '', kind: 'cours', body: '', minutes: null, updatedAt: '' });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">Matière<SubjectSelect value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /></label>
        <label className="text-sm font-semibold">Type<select className="input mt-1" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as LibCourse['kind'] })}><option value="cours">Cours</option><option value="fiche">Fiche</option></select></label>
        <label className="text-sm font-semibold">Chapitre<input className="input mt-1" value={f.chapter ?? ''} onChange={(e) => setF({ ...f, chapter: e.target.value || null })} /></label>
        <label className="text-sm font-semibold">Sous-chapitre<input className="input mt-1" value={f.subchapter ?? ''} onChange={(e) => setF({ ...f, subchapter: e.target.value || null })} /></label>
      </div>
      <label className="block text-sm font-semibold">Titre<input className="input mt-1" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label className="block text-sm font-semibold">Durée estimée (min)<input type="number" min={0} className="input mt-1 !w-32" value={f.minutes ?? ''} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) || null })} /></label>
      <label className="block text-sm font-semibold">Contenu (Markdown simple : # titre, - liste, **gras**)<textarea className="input mt-1 font-mono !text-sm" rows={14} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
      <Button disabled={!f.title.trim()} onClick={() => onSave({ ...f, updatedAt: dayKey(Date.now()) })}>Enregistrer</Button>
    </div>
  );
}

function QuestionForm({ init, preset, onSave, setErr }: { init: LibQuestion | null; preset: string; onSave: (o: LibQuestion) => void; setErr: (s: string) => void }) {
  const simple = !init || init.type === 'mcq' || init.type === 'truefalse';
  const [json, setJson] = useState(init && !simple ? JSON.stringify(init, null, 2) : '');
  const [f, setF] = useState(() => ({
    subject: init?.subject ?? preset,
    chapter: init?.chapter ?? '',
    type: (init?.type === 'truefalse' ? 'truefalse' : 'mcq') as 'mcq' | 'truefalse',
    question: init ? qText(init) : '',
    options: init?.type === 'mcq' ? init.options.join('\n') : '',
    correct: init?.type === 'mcq' ? init.correct.map((i) => String.fromCharCode(65 + i)).join(',') : init?.type === 'truefalse' ? (init.answer ? 'vrai' : 'faux') : 'A',
    explanation: init && 'explanation' in init ? String(init.explanation) : '',
    difficulty: init?.difficulty ?? 2,
    points: init?.points ?? 1,
    keywords: init?.keywords.join(', ') ?? '',
  }));
  if (!simple) {
    return (
      <div className="space-y-3">
        <p className="muted text-sm">Ce type d’exercice se modifie au format JSON (voir LIBRARY_SCHEMA.json).</p>
        <textarea className="input font-mono !text-xs" rows={16} value={json} onChange={(e) => setJson(e.target.value)} />
        <Button onClick={() => { try { const r = LibQuestionSchema.safeParse(JSON.parse(json)); if (!r.success) return setErr(formatZodError(r.error)); onSave(r.data); } catch (e) { setErr(String(e)); } }}>Enregistrer</Button>
      </div>
    );
  }
  const build = () => {
    const base = { id: init?.id ?? uid('q'), subject: f.subject, chapter: f.chapter || null, subchapter: null, keywords: kw(f.keywords), notions: [], difficulty: f.difficulty, points: f.points, explanation: f.explanation || 'Pas d’explication.' };
    const obj = f.type === 'truefalse'
      ? { ...base, type: 'truefalse', statement: f.question, answer: /^v/i.test(f.correct) }
      : (() => {
          const options = f.options.split('\n').map((x) => x.trim()).filter(Boolean);
          const correct = f.correct.toUpperCase().split(/[,| ]+/).filter(Boolean).map((l) => l.charCodeAt(0) - 65).filter((i) => i >= 0 && i < options.length);
          return { ...base, type: 'mcq', question: f.question, options, correct, multiple: correct.length > 1 };
        })();
    const r = LibQuestionSchema.safeParse(obj);
    if (!r.success) return setErr(formatZodError(r.error));
    onSave(r.data);
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">Matière<SubjectSelect value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /></label>
        <label className="text-sm font-semibold">Chapitre<input className="input mt-1" value={f.chapter} onChange={(e) => setF({ ...f, chapter: e.target.value })} /></label>
        <label className="text-sm font-semibold">Format<select className="input mt-1" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as 'mcq' | 'truefalse' })}><option value="mcq">QCM</option><option value="truefalse">Vrai / faux</option></select></label>
      </div>
      <label className="block text-sm font-semibold">{f.type === 'mcq' ? 'Question' : 'Affirmation'}<textarea className="input mt-1" rows={2} value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} /></label>
      {f.type === 'mcq' && <label className="block text-sm font-semibold">Choix (un par ligne : A, B, C…)<textarea className="input mt-1" rows={4} value={f.options} onChange={(e) => setF({ ...f, options: e.target.value })} /></label>}
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="text-sm font-semibold">{f.type === 'mcq' ? 'Bonne(s) réponse(s) (ex. B ou A,C)' : 'Réponse (vrai/faux)'}<input className="input mt-1" value={f.correct} onChange={(e) => setF({ ...f, correct: e.target.value })} /></label>
        <label className="text-sm font-semibold">Difficulté<select className="input mt-1" value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: Number(e.target.value) })}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option></select></label>
        <label className="text-sm font-semibold">Points<input type="number" min={0.5} step={0.5} className="input mt-1" value={f.points} onChange={(e) => setF({ ...f, points: Number(e.target.value) || 1 })} /></label>
        <label className="text-sm font-semibold">Mots-clés<input className="input mt-1" value={f.keywords} onChange={(e) => setF({ ...f, keywords: e.target.value })} placeholder="décentralisation, préfet" /></label>
      </div>
      <label className="block text-sm font-semibold">Explication<textarea className="input mt-1" rows={3} value={f.explanation} onChange={(e) => setF({ ...f, explanation: e.target.value })} /></label>
      <Button disabled={!f.question.trim()} onClick={build}>Enregistrer</Button>
    </div>
  );
}

function CardForm({ init, preset, onSave }: { init: LibCard | null; preset: string; onSave: (o: LibCard) => void }) {
  const [f, setF] = useState<LibCard>(init ?? { id: uid('carte'), subject: preset, chapter: null, subchapter: null, front: '', back: '', kind: 'definition', difficulty: 2, keywords: [] });
  const [k, setK] = useState(f.keywords.join(', '));
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="text-sm font-semibold">Matière<SubjectSelect value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /></label>
        <label className="text-sm font-semibold">Chapitre<input className="input mt-1" value={f.chapter ?? ''} onChange={(e) => setF({ ...f, chapter: e.target.value || null })} /></label>
        <label className="text-sm font-semibold">Type<select className="input mt-1" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as LibCard['kind'] })}>{['definition', 'comparaison', 'application', 'raisonnement', 'vocabulaire', 'autre'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold">Difficulté<select className="input mt-1" value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: Number(e.target.value) })}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option></select></label>
      </div>
      <label className="block text-sm font-semibold">Recto (question)<textarea className="input mt-1" rows={2} value={f.front} onChange={(e) => setF({ ...f, front: e.target.value })} /></label>
      <label className="block text-sm font-semibold">Verso (réponse détaillée)<textarea className="input mt-1" rows={4} value={f.back} onChange={(e) => setF({ ...f, back: e.target.value })} /></label>
      <label className="block text-sm font-semibold">Mots-clés<input className="input mt-1" value={k} onChange={(e) => setK(e.target.value)} /></label>
      <Button disabled={!f.front.trim() || !f.back.trim()} onClick={() => onSave({ ...f, keywords: kw(k) })}>Enregistrer</Button>
    </div>
  );
}

function ResourceForm({ init, preset, onSave, setErr }: { init: LibResource | null; preset: string; onSave: (o: LibResource) => void; setErr: (s: string) => void }) {
  const [f, setF] = useState<LibResource>(init ?? { id: uid('res'), subject: preset, chapter: null, subchapter: null, title: '', author: '', org: '', type: 'article', minutes: null, level: 2, interest: '', url: '', publishedAt: '', category: 'complementaire' });
  const t = (k: keyof LibResource, label: string) => <label className="text-sm font-semibold">{label}<input className="input mt-1" value={String(f[k] ?? '')} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">Matière<SubjectSelect value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /></label>
        <label className="text-sm font-semibold">Chapitre<input className="input mt-1" value={f.chapter ?? ''} onChange={(e) => setF({ ...f, chapter: e.target.value || null })} /></label>
        {t('title', 'Titre')}{t('url', 'Lien (https://…)')}{t('author', 'Auteur')}{t('org', 'Organisme')}
        <label className="text-sm font-semibold">Support<select className="input mt-1" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as LibResource['type'] })}>{['video', 'conference', 'podcast', 'article', 'rapport', 'publication', 'statistiques', 'texte-juridique', 'document', 'site'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold">Catégorie<select className="input mt-1" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as LibResource['category'] })}><option value="indispensable">Indispensable</option><option value="complementaire">Complémentaire</option><option value="approfondissement">Approfondissement</option><option value="actualite">Actualité</option></select></label>
        <label className="text-sm font-semibold">Durée (min)<input type="number" min={0} className="input mt-1" value={f.minutes ?? ''} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) || null })} /></label>
        <label className="text-sm font-semibold">Niveau<select className="input mt-1" value={f.level} onChange={(e) => setF({ ...f, level: Number(e.target.value) })}><option value={1}>1 — accessible</option><option value={2}>2 — intermédiaire</option><option value={3}>3 — avancé</option></select></label>
        {t('publishedAt', 'Date de publication')}{t('interest', 'Intérêt pédagogique')}
      </div>
      <Button disabled={!f.title.trim()} onClick={() => { if (!/^https?:\/\//.test(f.url)) return setErr('Lien invalide : il doit commencer par https://'); onSave(f); }}>Enregistrer</Button>
    </div>
  );
}

function DossierForm({ init, onSave }: { init: LibDossier | null; onSave: (o: LibDossier) => void }) {
  const [f, setF] = useState<LibDossier>(init ?? { id: uid('dos'), title: '', date: dayKey(Date.now()), theme: 'economie', subject: 'geopolitique', status: 'provisoire', sections: {}, exercises: [] });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold sm:col-span-3">Titre<input className="input mt-1" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label className="text-sm font-semibold">Date<input type="date" className="input mt-1" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="text-sm font-semibold">Thème<input className="input mt-1" value={f.theme} onChange={(e) => setF({ ...f, theme: e.target.value })} /></label>
        <label className="text-sm font-semibold">Matière<SubjectSelect value={f.subject} onChange={(v) => setF({ ...f, subject: v })} /></label>
      </div>
      {DOSSIER_SECTIONS.map(([k, l]) => (
        <label key={k} className="block text-sm font-semibold">{l}<textarea className="input mt-1" rows={3} value={f.sections[k] || ''} onChange={(e) => setF({ ...f, sections: { ...f.sections, [k]: e.target.value } })} /></label>
      ))}
      <Button disabled={!f.title.trim()} onClick={() => onSave(f)}>Enregistrer</Button>
    </div>
  );
}

function SubjectForm({ init, onSave }: { init: LibSubject | null; onSave: (o: LibSubject) => void }) {
  const [name, setName] = useState(init?.name ?? '');
  const [color, setColor] = useState(init?.color ?? '#64748b');
  const [chapters, setChapters] = useState(init ? init.chapters.map((c) => c.name + (c.subchapters.length ? ' > ' + c.subchapters.map((s) => s.name).join(' ; ') : '')).join('\n') : '');
  const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || uid('x');
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold">Nom<input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="block text-sm font-semibold">Couleur<input type="color" className="mt-1 h-10 w-20" value={color} onChange={(e) => setColor(e.target.value)} /></label>
      <label className="block text-sm font-semibold">Chapitres (un par ligne ; « Chapitre {'>'} sous-chapitre ; sous-chapitre »)<textarea className="input mt-1" rows={8} value={chapters} onChange={(e) => setChapters(e.target.value)} /></label>
      <Button disabled={!name.trim()} onClick={() => onSave({
        id: init?.id ?? `perso-${slug(name)}`,
        name, color, group: 'autre',
        chapters: chapters.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
          const [c, subs] = l.split('>');
          return { id: slug(c), name: c.trim(), subchapters: (subs || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => ({ id: slug(s), name: s })) };
        }),
      })}>Enregistrer</Button>
    </div>
  );
}

function ImportPanel() {
  const { setLibrary } = useStore();
  const [kind, setKind] = useState<'questions' | 'cards' | 'resources' | 'json'>('questions');
  const [text, setText] = useState('');
  const [report, setReport] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const run = async () => {
    if (kind === 'json') {
      try {
        const r = LibraryPackSchema.safeParse(JSON.parse(stripCodeFence(text)));
        if (!r.success) return setReport('JSON invalide :\n' + formatZodError(r.error));
        let counts: Record<string, number> = {};
        await setLibrary((l) => { const res = importLibraryPack(l, r.data); counts = res.counts; return res.lib; });
        setReport('✓ Import terminé : ' + Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', '));
      } catch (e) { setReport('JSON invalide : ' + (e as Error).message); }
      return;
    }
    const res = kind === 'questions' ? questionsFromCsv(text) : kind === 'cards' ? cardsFromCsv(text) : resourcesFromCsv(text);
    if (res.items.length) await setLibrary((l) => res.items.reduce((acc, it) => upsert(acc, kind, it as never), l));
    setReport(`✓ ${res.items.length} élément(s) importé(s).${res.errors.length ? `\n${res.errors.length} ligne(s) ignorée(s) :\n${res.errors.slice(0, 10).join('\n')}` : ''}`);
  };
  return (
    <Card>
      <div className="flex flex-wrap gap-2">
        {([['questions', 'QCM (CSV)'], ['cards', 'Flashcards (CSV)'], ['resources', 'Ressources (CSV)'], ['json', 'Bibliothèque (JSON)']] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setKind(k); setReport(''); }} className={cx('rounded-full px-3 py-1.5 text-sm font-semibold', kind === k ? 'bg-eco text-white' : 'bg-slate-100 dark:bg-white/10')}>{l}</button>
        ))}
      </div>
      <p className="muted mt-3 text-sm">{kind === 'json' ? 'Collez un objet JSON {"type":"library", "items": {...}} conforme à LIBRARY_SCHEMA.json. Les éléments sont ajoutés ou mis à jour par identifiant ; rien n’est supprimé.' : 'Séparateur « ; », « , » ou tabulation (détecté automatiquement). Première ligne = en-têtes. Un export depuis Numbers ou un tableau généré par ChatGPT convient.'}</p>
      {kind !== 'json' && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="soft" onClick={() => setText(CSV_TEMPLATES[kind])}>Insérer le modèle</Button>
          <Button variant="soft" onClick={() => downloadText(`modele-${kind}.csv`, CSV_TEMPLATES[kind], 'text/csv')}>Télécharger le modèle</Button>
        </div>
      )}
      <textarea className="input mt-3 min-h-[180px] font-mono !text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === 'json' ? '{"type":"library", ...}' : CSV_TEMPLATES[kind].split('\n')[0]} />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={run} disabled={!text.trim()}>Importer</Button>
        <Button variant="soft" onClick={() => ref.current?.click()}>Choisir un fichier…</Button>
        <input ref={ref} type="file" accept=".csv,.txt,.json,text/csv,application/json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await readFileText(f)); e.target.value = ''; }} />
      </div>
      {report && <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-100 p-3 text-sm dark:bg-white/5">{report}</pre>}
      <ExportLibrary />
    </Card>
  );
}

function ExportLibrary() {
  const { userLibrary } = useStore();
  return (
    <div className="mt-4 border-t border-slate-200 pt-3 dark:border-white/10">
      <Badge color="#64748b">Export</Badge>
      <Button variant="ghost" onClick={() => shareOrDownload(`objectif2027-bibliotheque-${dayKey(Date.now())}.json`, JSON.stringify({ type: 'library', schemaVersion: '1.1', title: 'Ma bibliothèque', items: { ...userLibrary.items, files: [] } }, null, 2))}>Exporter mes contenus (JSON, sans les PDF)</Button>
    </div>
  );
}

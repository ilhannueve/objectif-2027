import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, SectionTitle, Segmented, Stat, cx } from '../components/ui';
import { ExerciseCard } from '../exercises/Exercise';
import { ExerciseHostCtx } from '../exercises/context';
import { buildBank, buildCards, cardSession, cardStats, chapterSummaries, drawSession, filterBank, gradeCard, lastAttempts, relierFromCards, type BankItem, type CardItem, type ChapterSummary, type PracticeFilter } from '../core/practice';
import { subjectName } from '../core/subjects';
import { formatDuration } from '../core/dates';
import { Rich } from '../components/Rich';

export function Entrainement() {
  const [params] = useSearchParams();
  type Tab = 'chapitres' | 'qcm' | 'cartes';
  const toTab = (t: string | null): Tab => (t === 'cartes' ? 'cartes' : t === 'chapitres' ? 'chapitres' : t === 'qcm' || params.get('subject') || params.get('keyword') || params.get('chapter') ? 'qcm' : 'chapitres');
  const [tab, setTab] = useState<Tab>(toTab(params.get('tab')));
  const tabParam = params.get('tab');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setTab(toTab(tabParam)); }, [tabParam]);
  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Entraînement</h1>
        <p className="muted mt-1">Sessions différentes à chaque fois, tirées de toute la bibliothèque (cours intégrés et contenus importés). Les questions ratées reviennent plus souvent.</p>
      </header>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'chapitres', label: '📚 Par chapitre' }, { value: 'qcm', label: '✅ QCM et exercices' }, { value: 'cartes', label: '🃏 Flashcards' }]} />
      {tab === 'chapitres' ? <ParChapitre /> : tab === 'qcm' ? <Qcm /> : <Cartes />}
    </div>
  );
}

function labelOf(subject: string, progressGoals: { id: string; name: string }[]) {
  return progressGoals.find((g) => g.id === subject)?.name || subjectName(subject);
}

function Qcm() {
  const { sessions, library, progress, timerStart, timer } = useStore();
  const [params] = useSearchParams();
  const bank = useMemo(() => buildBank(sessions, library), [sessions, library]);
  const [f, setF] = useState<PracticeFilter>({ subject: params.get('subject') || undefined, keyword: params.get('keyword') || undefined, chapter: params.get('chapter') || undefined });
  const [n, setN] = useState(10);
  const [mode, setMode] = useState<'entrainement' | 'examen'>('entrainement');
  const [run, setRun] = useState<{ items: BankItem[]; startedAt: number; revealed: boolean } | null>(null);
  const pool = filterBank(bank, f, progress);
  const subjects = [...new Set(bank.map((b) => b.subject))];
  const chapters = [...new Set(bank.filter((b) => !f.subject || b.subject === f.subject).map((b) => b.chapter).filter(Boolean))] as string[];
  const keywords = [...new Set(bank.filter((b) => (!f.subject || b.subject === f.subject) && (!f.chapter || b.chapter === f.chapter)).flatMap((b) => b.keywords))].sort();

  if (run)
    return (
      <Runner items={run.items} startedAt={run.startedAt} mode={mode} revealed={run.revealed} onReveal={() => setRun({ ...run, revealed: true })} onExit={() => setRun(null)}>
        <Button onClick={() => setRun({ items: drawSession(pool, n, progress), startedAt: Date.now(), revealed: mode !== 'examen' })}>Nouvelle session</Button>
        <Button variant="soft" onClick={() => { setF({ ...f, onlyFailed: true }); setRun(null); }}>Refaire mes erreurs</Button>
      </Runner>
    );

  return (
    <div className="space-y-4">
      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold">Matière
            <select className="input mt-1" value={f.subject || ''} onChange={(e) => setF({ ...f, subject: e.target.value || undefined, chapter: undefined, keyword: undefined })}>
              <option value="">Toutes ({bank.length})</option>
              {subjects.map((s) => <option key={s} value={s}>{labelOf(s, progress.goals)} ({bank.filter((b) => b.subject === s).length})</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Chapitre
            <select className="input mt-1" value={f.chapter || ''} onChange={(e) => setF({ ...f, chapter: e.target.value || undefined })}>
              <option value="">Tous</option>
              {chapters.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Notion / mot-clé
            <select className="input mt-1" value={f.keyword || ''} onChange={(e) => setF({ ...f, keyword: e.target.value || undefined })}>
              <option value="">Toutes</option>
              {keywords.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Difficulté
            <select className="input mt-1" value={f.difficulty || ''} onChange={(e) => setF({ ...f, difficulty: Number(e.target.value) || undefined })}>
              <option value="">Toutes</option><option value="1">● Facile</option><option value="2">●● Moyen</option><option value="3">●●● Difficile</option>
            </select>
          </label>
          <label className="text-sm font-semibold">Type
            <select className="input mt-1" value={f.type || ''} onChange={(e) => setF({ ...f, type: (e.target.value || undefined) as PracticeFilter['type'] })}>
              <option value="">Tous</option><option value="mcq">QCM</option><option value="truefalse">Vrai/faux</option><option value="fill">Textes à trous</option><option value="match">À relier</option><option value="order">Classements</option><option value="numeric">Calcul</option>
            </select>
          </label>
          <label className="text-sm font-semibold">Nombre de questions
            <select className="input mt-1" value={n} onChange={(e) => setN(Number(e.target.value))}>{[5, 10, 15, 20, 30].map((x) => <option key={x}>{x}</option>)}</select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Segmented value={mode} onChange={setMode} options={[{ value: 'entrainement', label: 'Correction immédiate' }, { value: 'examen', label: 'Examen blanc (correction à la fin)' }]} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.onlyFailed} onChange={(e) => setF({ ...f, onlyFailed: e.target.checked })} /> Seulement mes erreurs</label>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button disabled={!pool.length} onClick={() => {
            if (timer.status === 'arrete') timerStart(null, null, f.subject || null, null, mode === 'examen' ? 'examen' : 'exercices');
            setRun({ items: drawSession(pool, n, progress), startedAt: Date.now(), revealed: mode !== 'examen' });
          }}>▶ Lancer ({Math.min(n, pool.length)} questions)</Button>
          <span className="muted text-sm">{pool.length} question(s) disponibles avec ces filtres</span>
        </div>
      </Card>
      {!bank.length && <Empty>Aucune question : importez des QCM dans la Bibliothèque.</Empty>}
    </div>
  );
}

/** Déroulé d'une session (QCM, textes à trous, associations) avec score en direct. */
function Runner({ items, startedAt, mode, revealed, onReveal, onExit, title, children }: { items: BankItem[]; startedAt: number; mode: 'entrainement' | 'examen'; revealed: boolean; onReveal: () => void; onExit: () => void; title?: string; children?: React.ReactNode }) {
  const { progress } = useStore();
  const ids = new Set(items.map((i) => i.ex.id));
  const latest = new Map<string, { score: number | null; correct: boolean | null }>();
  for (const a of progress.attempts) if (a.at >= startedAt && ids.has(a.exerciseId) && a.context === (mode === 'examen' ? 'examen' : 'revision')) latest.set(a.exerciseId, a);
  const pts = items.reduce((s, i) => s + (latest.get(i.ex.id)?.score ?? 0) * i.ex.points, 0);
  const max = items.reduce((s, i) => s + i.ex.points, 0);
  const answered = latest.size;
  const correct = [...latest.values()].filter((a) => a.correct).length;
  const finished = answered === items.length;
  return (
    <div className="space-y-4">
      {title && <div className="text-lg font-bold text-ink dark:text-white">{title}</div>}
      <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-brand p-3 text-white shadow-lg">
        <span className="font-bold">{mode === 'examen' && !revealed ? `Répondu : ${answered}/${items.length}` : `Score : ${Math.round(pts * 100) / 100} / ${max} pt · ${correct}/${answered} justes`}</span>
        {mode === 'examen' && !revealed && <span className="text-sm opacity-80">Temps : {formatDuration((Date.now() - startedAt) / 1000)}</span>}
        <span className="flex-1" />
        {mode === 'examen' && !revealed && <button className="rounded-xl bg-white/20 px-3 py-1.5 text-sm font-semibold" onClick={onReveal}>Remettre ma copie</button>}
        <button className="rounded-xl bg-white/20 px-3 py-1.5 text-sm font-semibold" onClick={onExit}>Terminer</button>
      </div>
      <ExerciseHostCtx.Provider value={{ context: mode === 'examen' ? 'examen' : 'revision', deferred: mode === 'examen', revealed, fresh: true }}>
        {items.map((it, i) => (
          <div key={it.ex.id + startedAt}>
            <div className="muted -mb-3 mt-4 text-xs">{labelOf(it.subject, progress.goals)}{it.chapter ? ` · ${it.chapter}` : ''} · {it.origin}</div>
            <ExerciseCard exercise={it.ex} index={i + 1} />
          </div>
        ))}
      </ExerciseHostCtx.Provider>
      {(finished || revealed) && (
        <Card>
          <div className="text-lg font-bold">Bilan : {Math.round(pts * 100) / 100} / {max} points ({max ? Math.round((pts / max) * 100) : 0} %)</div>
          <p className="muted text-sm">Les erreurs alimentent l’analyse des lacunes (Progression) et reviendront plus souvent dans les prochaines sessions.</p>
          <div className="mt-3 flex flex-wrap gap-2">{children}</div>
        </Card>
      )}
    </div>
  );
}

/** Les chapitres de révision du cours (« Méthode… », « Thème 1… ») passent avant les autres. */
const chapRank = (c: string) => (/^Méthode/.test(c) ? 0 : /^(Thème|Chapitre|Fiche|Axe|Étape)\s*\d/i.test(c) ? 1 : 2);
/** Matières des partiels, dans l'ordre des épreuves de décembre. */
const PARTIEL_SUBJECTS = ['finances-publiques', 'oraux', 'ppse', 'gestion-publique', 'fonction-publique', 'economie-politique', 'gpac', 'methodologie', 'culture-numerique', 'culture-administrative', 'institutions-administratives', 'institutions-politiques', 'droit-administratif', 'droit-des-contrats'];
const subjRank = (s: string) => (PARTIEL_SUBJECTS.includes(s) ? PARTIEL_SUBJECTS.indexOf(s) : PARTIEL_SUBJECTS.length);

type ChapterMode = 'qcm' | 'relier' | 'trous' | 'tout';
const CH_MODE_LABEL: Record<ChapterMode, string> = { qcm: 'QCM', relier: 'Flashcards à relier', trous: 'Textes à trous', tout: 'Tout le chapitre' };

/** Révision par chapitre : QCM, flashcards à relier, textes à trous et flashcards de chaque chapitre. */
function ParChapitre() {
  const { sessions, library, progress, timerStart, timer } = useStore();
  const navigate = useNavigate();
  const bank = useMemo(() => buildBank(sessions, library), [sessions, library]);
  const cards = useMemo(() => buildCards(sessions, library), [sessions, library]);
  const all = useMemo(() => chapterSummaries(bank, cards), [bank, cards]);
  const subjects = [...new Set(all.map((c) => c.subject))].sort((a, b) => subjRank(a) - subjRank(b));
  const preferred = subjects.includes('finances-publiques') ? 'finances-publiques' : subjects[0] || '';
  const [subject, setSubject] = useState(preferred);
  const [run, setRun] = useState<{ items: BankItem[]; startedAt: number; title: string; summary: ChapterSummary; mode: ChapterMode } | null>(null);
  const list = all.filter((c) => c.subject === subject).sort((a, b) => chapRank(a.chapter) - chapRank(b.chapter) || a.chapter.localeCompare(b.chapter, 'fr', { numeric: true }));
  const last = lastAttempts(progress);
  const mastery = (c: ChapterSummary) => {
    const items = [...c.qcm, ...c.fill, ...c.match];
    const seen = items.filter((i) => last.has(i.ex.id));
    return { seen: seen.length, total: items.length, ok: seen.filter((i) => last.get(i.ex.id)!.correct).length };
  };
  const start = (c: ChapterSummary, m: ChapterMode) => {
    const pick = m === 'qcm' ? drawSession(c.qcm, c.qcm.length, progress) : m === 'trous' ? drawSession(c.fill, c.fill.length, progress) : m === 'relier' ? [...relierFromCards(c.cards), ...c.match] : [...drawSession(c.qcm, c.qcm.length, progress), ...c.fill, ...relierFromCards(c.cards), ...c.match, ...c.other];
    if (!pick.length) return;
    if (timer.status === 'arrete') timerStart(null, null, c.subject, null, 'exercices');
    setRun({ items: pick, startedAt: Date.now(), title: `${c.chapter} — ${CH_MODE_LABEL[m]}`, summary: c, mode: m });
    window.scrollTo({ top: 0 });
  };
  if (run)
    return (
      <Runner items={run.items} startedAt={run.startedAt} mode="entrainement" revealed onReveal={() => undefined} onExit={() => setRun(null)} title={run.title}>
        <Button onClick={() => start(run.summary, run.mode)}>Recommencer (nouvel ordre)</Button>
        <Button variant="soft" onClick={() => setRun(null)}>Choisir un autre chapitre</Button>
      </Runner>
    );
  if (!all.length) return <Empty>Aucun exercice classé par chapitre pour l’instant.</Empty>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold">Matière
          <select className="input mt-1 !w-auto min-w-[16rem]" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjects.map((s) => <option key={s} value={s}>{labelOf(s, progress.goals)}</option>)}
          </select>
        </label>
        <p className="muted max-w-xl text-sm">Choisissez un chapitre de révision : QCM, flashcards à relier, textes à trous ou cartes à retourner. Les questions ratées reviennent en priorité.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const m = mastery(c);
          const pct = m.seen ? Math.round((m.ok / m.seen) * 100) : null;
          return (
            <Card key={c.chapter} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="font-bold leading-snug text-ink dark:text-white">{c.chapter}</div>
                {pct !== null && <Badge color={pct >= 80 ? '#16a34a' : pct >= 50 ? '#D9822B' : '#C2417A'}>{pct} %</Badge>}
              </div>
              <div className="muted mt-1 text-xs">{m.seen}/{m.total} exercices déjà faits{c.cards.length ? ` · ${c.cards.length} flashcard(s)` : ''}</div>
              <div className="mt-4 grid flex-1 grid-cols-2 gap-2">
                <Button variant="soft" disabled={!c.qcm.length} onClick={() => start(c, 'qcm')}>✅ QCM ({c.qcm.length})</Button>
                <Button variant="soft" disabled={c.cards.length < 2 && !c.match.length} onClick={() => start(c, 'relier')}>🔗 À relier ({relierFromCards(c.cards, () => 0.5).length + c.match.length})</Button>
                <Button variant="soft" disabled={!c.fill.length} onClick={() => start(c, 'trous')}>✍️ Textes à trous ({c.fill.length})</Button>
                <Button variant="soft" disabled={!c.cards.length} onClick={() => navigate(`/entrainement?tab=cartes&subject=${encodeURIComponent(c.subject)}&chapter=${encodeURIComponent(c.chapter)}`)}>🃏 Flashcards ({c.cards.length})</Button>
              </div>
              <Button className="mt-2" onClick={() => start(c, 'tout')}>▶ Tout le chapitre</Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Cartes() {
  const { sessions, library, progress, update, now } = useStore();
  const cards = useMemo(() => buildCards(sessions, library), [sessions, library]);
  const [params] = useSearchParams();
  const [subject, setSubject] = useState(params.get('subject') || '');
  const [chapter, setChapter] = useState(params.get('chapter') || '');
  const [kind, setKind] = useState('');
  const [difficulty, setDifficulty] = useState(0);
  const [n, setN] = useState(20);
  const [run, setRun] = useState<{ queue: CardItem[]; done: number; results: Record<string, number> } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const pool = cards.filter((c) => (!subject || c.subject === subject) && (!chapter || c.chapter === chapter) && (!kind || c.kind === kind) && (!difficulty || c.difficulty === difficulty));
  const st = cardStats(pool, progress.cardStates, now);
  const subjects = [...new Set(cards.map((c) => c.subject))];

  if (run) {
    const card = run.queue[0];
    if (!card) {
      const vals = Object.values(run.results);
      return (
        <Card>
          <div className="text-lg font-bold">Session terminée : {run.done} cartes</div>
          <div className="muted mt-1 text-sm">Sues : {vals.filter((v) => v >= 2).length} · difficiles : {vals.filter((v) => v === 1).length} · à revoir : {vals.filter((v) => v === 0).length}</div>
          <div className="mt-3 flex gap-2"><Button onClick={() => setRun(null)}>Retour</Button></div>
        </Card>
      );
    }
    const grade = (g: number) => {
      update((p) => ({ ...p, cardStates: { ...p.cardStates, [card.id]: gradeCard(p.cardStates[card.id], g, Date.now()) } }));
      const rest = run.queue.slice(1);
      // carte non sue : elle réapparaît plus loin dans la même session
      if (g === 0) rest.splice(Math.min(rest.length, 3), 0, card);
      setRun({ queue: rest, done: run.done + 1, results: { ...run.results, [card.id]: g } });
      setFlipped(false);
    };
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="muted flex justify-between text-sm"><span>{labelOf(card.subject, progress.goals)}{card.chapter ? ` · ${card.chapter}` : ''}</span><span>{run.queue.length} restante(s)</span></div>
        <button onClick={() => setFlipped((f) => !f)} className="flip-card block w-full text-left">
          <div className={cx('flip-inner min-h-[260px]', flipped && 'is-flipped')}>
            <div className="flip-face flex items-center justify-center rounded-3xl bg-white p-8 text-center text-xl font-semibold shadow-card dark:bg-white/5">
              <div><Rich text={card.front} /><div className="muted mt-4 text-xs font-normal">Touchez pour voir la réponse</div></div>
            </div>
            <div className="flip-face flip-back flex items-center justify-center rounded-3xl bg-gradient-to-br from-eco/10 to-coll/10 p-8 text-center text-lg">
              <div><Rich text={card.back} /></div>
            </div>
          </div>
        </button>
        {flipped ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button variant="soft" onClick={() => grade(0)}>😕 Pas su</Button>
            <Button variant="soft" onClick={() => grade(1)}>😬 Difficile</Button>
            <Button variant="soft" onClick={() => grade(2)}>🙂 Su</Button>
            <Button variant="soft" onClick={() => grade(3)}>😀 Facile</Button>
          </div>
        ) : <div className="muted text-center text-sm">Essayez de répondre à voix haute avant de retourner la carte.</div>}
        <div className="flex justify-center"><button className="muted text-xs underline" onClick={() => setRun(null)}>Arrêter la session</button></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Cartes" value={st.total} />
        <Stat label="À revoir aujourd’hui" value={st.due} color={st.due ? '#E6A14E' : undefined} />
        <Stat label="Nouvelles" value={st.fresh} />
        <Stat label="Maîtrisées" value={st.mastered} color="#16a34a" />
        <Stat label="Difficiles" value={st.difficult} color={st.difficult ? '#D77878' : undefined} />
      </div>
      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold">Matière<select className="input mt-1" value={subject} onChange={(e) => { setSubject(e.target.value); setChapter(''); }}><option value="">Toutes</option>{subjects.map((s) => <option key={s} value={s}>{labelOf(s, progress.goals)}</option>)}</select></label>
          <label className="text-sm font-semibold">Chapitre<select className="input mt-1" value={chapter} onChange={(e) => setChapter(e.target.value)}><option value="">Tous</option>{[...new Set(cards.filter((c) => !subject || c.subject === subject).map((c) => c.chapter).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'fr', { numeric: true })).map((c) => <option key={c!} value={c!}>{c}</option>)}</select></label>
          <label className="text-sm font-semibold">Type<select className="input mt-1" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">Tous</option><option value="definition">Définition</option><option value="comparaison">Comparaison</option><option value="application">Application</option><option value="raisonnement">Raisonnement</option><option value="vocabulaire">Vocabulaire</option></select></label>
          <label className="text-sm font-semibold">Difficulté<select className="input mt-1" value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))}><option value={0}>Toutes</option><option value={1}>Facile</option><option value={2}>Moyenne</option><option value={3}>Difficile</option></select></label>
          <label className="text-sm font-semibold">Cartes par session<select className="input mt-1" value={n} onChange={(e) => setN(Number(e.target.value))}>{[10, 20, 30, 50].map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button disabled={!pool.length} onClick={() => { setRun({ queue: cardSession(pool, progress.cardStates, n, Date.now()), done: 0, results: {} }); setFlipped(false); }}>▶ Lancer une session</Button>
          <span className="muted text-sm">Ordre aléatoire ; cartes à revoir et difficiles en priorité ; répétition espacée J+1 → J+60.</span>
        </div>
      </Card>
      <SectionTitle>Cartes difficiles</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {pool.filter((c) => (progress.cardStates[c.id]?.lapses || 0) >= 2).slice(0, 30).map((c) => <Badge key={c.id} color="#D77878">{c.front.slice(0, 60)}</Badge>)}
        {!pool.some((c) => (progress.cardStates[c.id]?.lapses || 0) >= 2) && <span className="muted text-sm">Aucune pour l’instant.</span>}
      </div>
    </div>
  );
}

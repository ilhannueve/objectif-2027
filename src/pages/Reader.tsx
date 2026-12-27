import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { groupOf, subjectName } from '../core/subjects';
import { formatDuration } from '../core/dates';
import { liveSeconds, sumSeconds } from '../core/time';
import { missingPrerequisites, nextSession } from '../core/planning';
import { Blocks } from '../components/Blocks';
import { AskTeacherButton } from '../components/AskTeacher';
import { Badge, Button, Modal, cx } from '../components/ui';
import { ExerciseHostCtx } from '../exercises/context';
import type { Page, Session } from '../core/schema';
import { afterStudy, emptyNotion, LEVEL_LABELS } from '../core/srs';
import { notionName, CHAT_PROMPTS } from '../content';
import { sessionAnalysisPrompt } from '../core/prompts';
import { copyText, CHATGPT_URL } from '../core/io';
import { sessionScore } from '../core/stats';
import { activityOfPage, goalOfSession } from '../core/goals';
import { GoalSelect } from '../components/GoalSelect';
import { ChatDiscuss } from '../components/ChatDiscuss';

const KIND_LABEL: Record<Page['kind'], string> = {
  intro: 'Introduction',
  definitions: 'Définitions',
  lesson: 'Leçon',
  explanation: 'Explications',
  examples: 'Exemples',
  diagram: 'Schémas',
  mechanisms: 'Mécanismes',
  authors: 'Auteurs et références',
  deepening: 'Approfondissement',
  exercises: 'Exercices',
  quiz: 'QCM',
  open: 'Questions ouvertes',
  synthesis: 'Synthèse',
  chatgpt: 'Échange avec ChatGPT',
  exam: 'Examen blanc',
};

export function Reader() {
  const { id } = useParams();
  const { sessions, progress } = useStore();
  const session = sessions.find((s) => s.id === id);
  if (!session) {
    return (
      <div className="py-20 text-center">
        <p className="mb-4">Séance introuvable.</p>
        <Link to="/parcours" className="font-semibold text-eco">← Retour au parcours</Link>
      </div>
    );
  }
  const missing = missingPrerequisites(session, progress, sessions);
  if (missing.length) return <PrereqGate session={session} missing={missing} />;
  return <ReaderInner key={session.id} session={session} />;
}

function PrereqGate({ session, missing }: { session: Session; missing: Session[] }) {
  const { update } = useStore();
  const nav = useNavigate();
  return (
    <div className="mx-auto max-w-xl py-16">
      <div className="card text-center">
        <div className="mb-2 text-4xl">🧩</div>
        <h1 className="mb-2 text-xl font-bold">Prérequis pédagogique recommandé</h1>
        <p className="muted mb-4">« {session.title} » s’appuie sur :</p>
        <div className="mb-5 space-y-2">
          {missing.map((m) => (
            <Link key={m.id} to={`/seance/${m.id}`} className="block rounded-xl bg-slate-100 p-3 font-semibold dark:bg-white/5">
              {m.title} →
            </Link>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            update((p) => ({ ...p, sessions: { ...p.sessions, [session.id]: { ...baseSP(session.id), ...p.sessions[session.id], prerequisiteOverride: true } } }));
          }}
        >
          Je maîtrise déjà ces notions : commencer quand même
        </Button>
        <div className="mt-3">
          <button className="text-sm text-ink-soft underline" onClick={() => nav(-1)}>Retour</button>
        </div>
      </div>
    </div>
  );
}

function baseSP(sessionId: string) {
  return { sessionId, status: 'non-commencee' as const, lastPageIndex: 0, visitedPages: [], startedAt: null, completedAt: null, completions: 0, prerequisiteOverride: false };
}

function ReaderInner({ session }: { session: Session }) {
  const store = useStore();
  const { progress, update, timer, now, timerStart, timerPage, timerPause, timerResume, setSettings, timerMeta } = store;
  const [params, setParams] = useSearchParams();
  const sp = progress.sessions[session.id];
  const initial = params.get('p') !== null ? Number(params.get('p')) : sp?.status === 'terminee' && params.get('reprendre') === null ? 0 : sp?.lastPageIndex ?? 0;
  const [idx, setIdx] = useState(Math.min(Math.max(0, initial || 0), session.pages.length - 1));
  const [toc, setToc] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const page = session.pages[idx];
  const g = groupOf(session.subject);
  const topRef = useRef<HTMLDivElement>(null);
  const timerMine = timer.sessionId === session.id && timer.status !== 'arrete';

  // Navigation directe vers une page (?p=) alors que la séance est déjà ouverte
  const pParam = params.get('p');
  useEffect(() => {
    if (pParam !== null) setIdx(Math.min(Math.max(0, Number(pParam) || 0), session.pages.length - 1));
  }, [pParam, session.pages.length]);

  // Démarrage / changement de page du chronomètre
  useEffect(() => {
    if (timer.sessionId === session.id && timer.status !== 'arrete') timerPage(page.id, activityOfPage(page));
    else if (progress.settings.autoStartTimer) timerStart(session.id, page.id, session.subject, goalOfSession(session), activityOfPage(page));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.id]);

  // Reprise automatique en revenant sur une séance mise en pause
  useEffect(() => {
    if (progress.settings.autoStartTimer && timer.sessionId === session.id && timer.status === 'pause' && !store.autoPaused) timerResume();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause quand on quitte la séance
  const timerRef = useRef(timer);
  timerRef.current = timer;
  useEffect(
    () => () => {
      if (timerRef.current.sessionId === session.id && timerRef.current.status === 'en-cours') store.timerPause();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Mémorise la position (reprise automatique)
  useEffect(() => {
    update((p) => {
      const cur = p.sessions[session.id] || baseSP(session.id);
      const visited = cur.visitedPages.includes(page.id) ? cur.visitedPages : [...cur.visitedPages, page.id];
      return {
        ...p,
        lastLocation: { sessionId: session.id, pageIndex: idx },
        sessions: {
          ...p.sessions,
          [session.id]: {
            ...cur,
            status: cur.status === 'terminee' ? 'terminee' : 'en-cours',
            startedAt: cur.startedAt ?? Date.now(),
            lastPageIndex: idx,
            visitedPages: visited,
            contentVersion: session.version,
          },
        },
      };
    });
    if (params.get('p') !== null) setParams({}, { replace: true });
    topRef.current?.scrollIntoView({ block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const sessionSecs = sumSeconds(progress.timeEntries, { sessionId: session.id }) + (timerMine ? liveSeconds(timer, now) : 0);
  const pageSecs = sumSeconds(progress.timeEntries, { sessionId: session.id, pageId: page.id }) + (timerMine && timer.pageId === page.id ? liveSeconds(timer, now) : 0);
  const cumul = session.pages.slice(0, idx + 1).reduce((a, p) => a + p.durationMin, 0);
  const segment = timer.status === 'en-cours' && timerMine ? liveSeconds(timer, now) : 0;

  // Rappel de pause (après un long segment continu)
  const [lastBreakAck, setLastBreakAck] = useState(0);
  const continuous = useContinuous(timerMine && timer.status === 'en-cours', now);
  const showBreak = progress.settings.pauseReminderMin > 0 && continuous / 60 >= progress.settings.pauseReminderMin && now - lastBreakAck > progress.settings.pauseReminderMin * 60000;

  const parts = useMemo(() => new Set(progress.timeEntries.filter((e) => e.sessionId === session.id).map((e) => new Date(e.start).toDateString())).size, [progress.timeEntries, session.id]);

  return (
    <div ref={topRef} className="pb-32">
      {/* En-tête collant */}
      <div className="sticky top-0 z-20 -mx-4 mb-4 border-b border-slate-200/70 bg-paper/90 px-4 pb-3 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur dark:border-white/5 dark:bg-paper-dark/90 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-2">
          <Link to="/parcours" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/10" aria-label="Retour">←</Link>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold" style={{ color: g.color }}>{g.emoji} {subjectName(session.subject)} · Semaine {session.week}</div>
            <div className="truncate font-bold">{session.title}</div>
          </div>
          <div className="hidden items-center sm:flex">
            <button className="h-10 w-10 rounded-xl text-sm font-bold hover:bg-slate-200/60 dark:hover:bg-white/10" onClick={() => setSettings({ fontScale: Math.max(0.8, +(progress.settings.fontScale - 0.1).toFixed(2)) })} aria-label="Réduire le texte">A−</button>
            <button className="h-10 w-10 rounded-xl text-lg font-bold hover:bg-slate-200/60 dark:hover:bg-white/10" onClick={() => setSettings({ fontScale: Math.min(1.6, +(progress.settings.fontScale + 0.1).toFixed(2)) })} aria-label="Agrandir le texte">A+</button>
          </div>
          <button onClick={() => setToc(true)} className="flex h-10 items-center gap-1 rounded-xl px-3 text-sm font-semibold hover:bg-slate-200/60 dark:hover:bg-white/10">
            ☰ <span className="tabular-nums">{idx + 1}/{session.pages.length}</span>
          </button>
        </div>
        <div className="mt-2 flex gap-1">
          {session.pages.map((p, i) => (
            <button key={p.id} onClick={() => setIdx(i)} className="h-1.5 rounded-full transition-all" style={{ flex: p.durationMin, background: i <= idx ? g.color : sp?.visitedPages.includes(p.id) ? g.color + '66' : 'rgba(148,163,184,.3)' }} aria-label={`Page ${i + 1}`} />
          ))}
        </div>
        {/* Chronomètre */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className={cx('h-2 w-2 rounded-full', timerMine && timer.status === 'en-cours' ? 'animate-pulse bg-emerald-500' : 'bg-slate-400')} />
            <span className="muted">Page</span>
            <b className="font-mono tabular-nums">{formatDuration(pageSecs, true)}</b>
            <span className="muted">/ {page.durationMin} min</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="muted">Séance</span>
            <b className="font-mono tabular-nums">{formatDuration(sessionSecs, true)}</b>
            <span className="muted">/ {session.durationMin} min (repère : {cumul} min à la fin de cette page)</span>
          </span>
          <span className="ml-auto flex gap-1.5">
            {timerMine && (
              <span className="flex items-center gap-1">
                <span className="muted hidden sm:inline">Compté pour</span>
                <GoalSelect className="input !w-44 !py-1 !text-xs" value={timer.goal ?? null} onChange={(g) => timerMeta(g, timer.activity ?? activityOfPage(page))} />
              </span>
            )}
            {!timerMine && <button className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white" onClick={() => timerStart(session.id, page.id, session.subject, goalOfSession(session), activityOfPage(page))}>▶ Démarrer</button>}
            {timerMine && timer.status === 'en-cours' && <button className="rounded-lg bg-slate-200 px-3 py-1.5 font-semibold dark:bg-white/10" onClick={timerPause}>⏸ Pause</button>}
            {timerMine && timer.status === 'pause' && <button className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white" onClick={timerResume}>▶ Reprendre</button>}
          </span>
        </div>
        {store.autoPaused && timerMine && timer.status === 'pause' && (
          <div className="mt-2 rounded-xl bg-amber-100 px-3 py-2 text-xs text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
            Chronomètre mis en pause automatiquement pendant que l’application était en arrière-plan. <button className="font-bold underline" onClick={timerResume}>Reprendre</button>
          </div>
        )}
        {showBreak && segment > 0 && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-anglais/15 px-3 py-2 text-xs">
            <span>☕ Vous travaillez depuis {Math.round(continuous / 60)} min sans pause : 5 minutes de pause aident à mémoriser.</span>
            <span className="flex gap-2">
              <button className="font-bold underline" onClick={() => { timerPause(); setLastBreakAck(Date.now()); }}>Faire une pause</button>
              <button className="underline" onClick={() => setLastBreakAck(Date.now())}>Plus tard</button>
            </span>
          </div>
        )}
      </div>

      {/* Contenu de la page */}
      <article key={page.id} className="animate-in">
        <div className="mb-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge color={g.color}>{KIND_LABEL[page.kind]}</Badge>
            <span className="muted text-xs">⏱ {page.durationMin} min estimées</span>
            {session.status === 'provisoire' && idx === 0 && <Badge color="#b7791f">Contenu provisoire — à vérifier par ChatGPT</Badge>}
            {parts > 1 && idx === 0 && <span className="muted text-xs">Séance fractionnée en {parts} parties</span>}
          </div>
          <h1 className="text-[1.6em] font-extrabold leading-tight tracking-tight">{page.title}</h1>
        </div>
        {page.timedExam ? (
          <ExamPage session={session} page={page} color={g.color} />
        ) : (
          <ExerciseHostCtx.Provider value={{ session, page, context: 'seance', deferred: false, revealed: true }}>
            <Blocks blocks={page.blocks} color={g.color} />
          </ExerciseHostCtx.Provider>
        )}
        {idx === session.pages.length - 1 && session.sources.length > 0 && (
          <div className="mt-8 rounded-2xl bg-slate-100 p-4 text-sm dark:bg-white/5">
            <div className="mb-2 font-bold">Sources et références</div>
            <ul className="space-y-1">
              {session.sources.map((s, i) => (
                <li key={i}>
                  {s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="text-[#3d6fb5] underline dark:text-[#8db5ec]">{s.label}</a> : s.label}{' '}
                  <span className="muted">· {s.kind}{s.verified ? ' · vérifiée' : ' · à vérifier'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6">
          <AskTeacherButton session={session} page={page} />
        </div>
        {(page.id === 'sujet-v2' || (idx === session.pages.length - 1 && !session.pages.some((p) => p.id === 'sujet-v2'))) && (
          <div className="mt-4">
            <ChatDiscuss key={session.id} session={session} prompt={CHAT_PROMPTS[session.id]} exerciseId={page.id === 'sujet-v2' ? `${session.id}-SUJ-v2` : undefined} />
          </div>
        )}
      </article>

      {/* Navigation bas de page */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/70 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-white/5 dark:bg-paper-dark/95 lg:pl-60">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="soft" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Précédent</Button>
          <div className="muted hidden flex-1 truncate text-center text-xs sm:block">{idx < session.pages.length - 1 ? `Suivant : ${session.pages[idx + 1].title}` : 'Dernière page'}</div>
          <div className="flex-1 sm:hidden" />
          {idx < session.pages.length - 1 ? (
            <Button color={g.color} onClick={() => setIdx(idx + 1)}>Suivant →</Button>
          ) : (
            <Button color={g.color} onClick={() => setFinishOpen(true)}>✓ Terminer la séance</Button>
          )}
        </div>
      </div>

      <Modal open={toc} onClose={() => setToc(false)} title="Sommaire de la séance">
        <div className="space-y-1.5">
          {session.pages.map((p, i) => {
            const secs = sumSeconds(progress.timeEntries, { sessionId: session.id, pageId: p.id });
            const visited = sp?.visitedPages.includes(p.id);
            return (
              <button key={p.id} onClick={() => { setIdx(i); setToc(false); }} className={cx('flex w-full items-center gap-3 rounded-xl p-3 text-left', i === idx ? 'bg-eco/10' : 'hover:bg-slate-100 dark:hover:bg-white/5')}>
                <span className={cx('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', visited ? 'text-white' : 'bg-slate-200 dark:bg-white/10')} style={visited ? { background: g.color } : undefined}>{visited ? '✓' : i + 1}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{p.title}</span>
                  <span className="muted text-xs">{KIND_LABEL[p.kind]} · {p.durationMin} min prévues{secs > 0 ? ` · ${formatDuration(secs)} passées` : ''}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
          <Button variant="outline" onClick={() => { setToc(false); setFinishOpen(true); }}>Terminer la séance maintenant</Button>
        </div>
      </Modal>

      {finishOpen && <FinishModal session={session} onClose={() => setFinishOpen(false)} />}
    </div>
  );
}

function useContinuous(running: boolean, now: number) {
  const startRef = useRef<number | null>(null);
  if (running && startRef.current === null) startRef.current = now;
  if (!running) startRef.current = null;
  return startRef.current ? (now - startRef.current) / 1000 : 0;
}

function ExamPage({ session, page, color }: { session: Session; page: Page; color: string }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { now } = useStore();
  const left = startedAt ? page.durationMin * 60 - (now - startedAt) / 1000 : page.durationMin * 60;
  if (!startedAt && !revealed) {
    return (
      <div className="card text-center">
        <div className="mb-2 text-4xl">⏳</div>
        <p className="mb-1 font-semibold">Examen blanc chronométré : {page.durationMin} minutes.</p>
        <p className="muted mb-4 text-sm">Les corrections s’affichent quand vous remettez votre copie. Le compte à rebours est indicatif : il ne bloque jamais.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button color={color} onClick={() => setStartedAt(Date.now())}>Commencer l’examen</Button>
          <Button variant="soft" onClick={() => setRevealed(true)}>Voir en mode entraînement</Button>
        </div>
      </div>
    );
  }
  return (
    <ExerciseHostCtx.Provider value={{ session, page, context: 'examen', deferred: true, revealed }}>
      {!revealed && (
        <div className={cx('sticky top-40 z-10 mb-4 flex items-center justify-between rounded-2xl p-3 text-white shadow-lg', left < 0 ? 'bg-rose-600' : 'bg-ink')}>
          <span className="font-mono text-xl font-bold tabular-nums">{left < 0 ? `+${formatDuration(-left, true)}` : formatDuration(left, true)}</span>
          <span className="text-sm">{left < 0 ? 'Temps écoulé — vous pouvez terminer' : 'temps restant'}</span>
          <button className="rounded-xl bg-white/20 px-3 py-2 text-sm font-semibold" onClick={() => setRevealed(true)}>Remettre ma copie</button>
        </div>
      )}
      <Blocks blocks={page.blocks} color={color} />
    </ExerciseHostCtx.Provider>
  );
}

function FinishModal({ session, onClose }: { session: Session; onClose: () => void }) {
  const { progress, update, sessions, timerStop, timer } = useStore();
  const nav = useNavigate();
  const [levels, setLevels] = useState<Record<string, number>>(() => Object.fromEntries(session.notions.map((n) => [n, Math.max(1, progress.notions[n]?.level ?? 1)])));
  const [difficulty, setDifficulty] = useState(progress.sessions[session.id]?.difficulty || '');
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const score = sessionScore(progress, session.id);

  const finish = () => {
    if (timer.sessionId === session.id) timerStop();
    const now = Date.now();
    update((p) => {
      const cur = p.sessions[session.id] || baseSP(session.id);
      const notions = { ...p.notions };
      for (const [n, l] of Object.entries(levels)) notions[n] = afterStudy(notions[n] || emptyNotion(n), l, now);
      return {
        ...p,
        notions,
        sessions: { ...p.sessions, [session.id]: { ...cur, status: 'terminee', completedAt: now, completions: cur.completions + 1, difficulty: difficulty || undefined, lastPageIndex: 0 } },
      };
    });
    setDone(true);
  };

  const next = useMemo(() => (done ? nextSession(sessions, { ...progress, sessions: { ...progress.sessions, [session.id]: { ...(progress.sessions[session.id] || baseSP(session.id)), status: 'terminee' } } }) : null), [done, sessions, progress, session.id]);

  return (
    <Modal open onClose={onClose} title={done ? 'Séance terminée 🎉' : 'Terminer la séance'} wide>
      {!done ? (
        <>
          <p className="muted mb-4 text-sm">Évaluez honnêtement chaque notion : cela distingue une notion <b>consultée</b> d’une notion <b>maîtrisée</b> et programme vos révisions (J+1, J+3, J+7, J+15, J+30).</p>
          <div className="space-y-3">
            {session.notions.map((n) => (
              <div key={n} className="rounded-xl bg-slate-100 p-3 dark:bg-white/5">
                <div className="mb-2 text-sm font-semibold">{notionName(n)}</div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {[0, 1, 2, 3].map((l) => (
                    <button key={l} onClick={() => setLevels({ ...levels, [n]: l })} className={cx('min-h-[44px] rounded-lg px-2 text-xs font-semibold', levels[n] === l ? 'bg-eco text-white' : 'bg-white dark:bg-white/10')}>
                      {l} · {LEVEL_LABELS[l]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <label className="mb-1 mt-4 block text-sm font-semibold">Difficultés rencontrées (facultatif)</label>
          <textarea className="input" rows={2} value={difficulty} onChange={(e) => setDifficulty(e.target.value)} placeholder="Ce qui reste flou, ce que je veux approfondir…" />
          <div className="mt-4 flex gap-2">
            <Button onClick={finish}>Valider et terminer</Button>
            <Button variant="ghost" onClick={onClose}>Continuer la séance</Button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-4 rounded-2xl bg-gradient-to-br from-eco/15 to-coll/15 p-4">
            <div className="text-lg font-bold">Bravo, chaque séance compte.</div>
            <div className="muted text-sm">
              Temps : {formatDuration(sumSeconds(progress.timeEntries, { sessionId: session.id }))} · Exercices : {score.score === null ? 'aucun exercice corrigé' : `${Math.round(score.score * 100)} % de réussite (${score.n})`}
            </div>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Button
              onClick={async () => {
                setCopied(await copyText(sessionAnalysisPrompt(session, progress, difficulty)));
              }}
            >
              📋 Faire analyser ma séance
            </Button>
            <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">Ouvrir ChatGPT ↗</a>
          </div>
          {copied && <p className="mb-4 text-sm text-emerald-600">Résultats détaillés copiés : collez-les dans ChatGPT.</p>}
          {next ? (
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div className="muted text-xs font-semibold uppercase">Envie de continuer ?</div>
              <div className="mb-3 font-bold">{next.title} · {next.durationMin} min</div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => { onClose(); nav(`/seance/${next.id}`); }}>Commencer</Button>
                <Button variant="soft" onClick={() => { onClose(); nav('/'); }}>Retour à l’accueil</Button>
              </div>
            </div>
          ) : (
            <Button variant="soft" onClick={() => { onClose(); nav('/'); }}>Retour à l’accueil</Button>
          )}
        </>
      )}
    </Modal>
  );
}

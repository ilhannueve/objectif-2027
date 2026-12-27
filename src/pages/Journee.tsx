/**
 * « Ma journée » : programme guidé S02–S05. L'application choisit la journée et le bloc ;
 * l'utilisateur n'a qu'à travailler, valider le bloc et faire ses rappels.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { PROGRAMME } from '../content';
import type { Block, Exercise, GuidedState, Page, Session } from '../core/schema';
import type { ProgCase, ProgDay } from '../core/prepa';
import {
  COURSE_LABELS,
  GRID_THRESHOLD,
  REVIEW_LABELS,
  answerReview,
  blocksOf,
  canSwap,
  caseOfWeek,
  completeBlock,
  courseState,
  dayState,
  dayTotal,
  gridTotal,
  markReserveDone,
  moduleSummary,
  normalizeMinutes,
  postpone,
  projection,
  recallQueue,
  setMinutes,
  setSelfEval,
  startDay,
  swapCase,
  todayOf,
  undoSwap,
  upcomingReperes,
  week1End,
  MAX_DAY_MIN,
  type EffectiveBlock,
  type DueItem,
} from '../core/guided';
import { dayKey, formatDateFr, formatDuration, DAY_NAMES } from '../core/dates';
import { liveSeconds } from '../core/time';
import { Blocks } from '../components/Blocks';
import { ExerciseHostCtx } from '../exercises/context';
import { ExerciseCard } from '../exercises/Exercise';
import { Rich } from '../components/Rich';
import { Badge, Button, Card, Empty, ProgressBar, SectionTitle, Segmented, cx } from '../components/ui';
import { autoBackup } from '../core/backup';

const COLOR = '#2F5BEA';
type Vue = 'aujourdhui' | 'programme' | 'cas' | 'reserve' | 'references' | 'reglages';
const VUES: { value: Vue; label: string }[] = [
  { value: 'aujourdhui', label: 'Aujourd’hui' },
  { value: 'programme', label: '28 jours' },
  { value: 'cas', label: 'Cas' },
  { value: 'reserve', label: 'Réserve' },
  { value: 'references', label: 'Références' },
  { value: 'reglages', label: 'Réglages' },
];

function useGuided() {
  const store = useStore();
  const g = store.progress.guided;
  const setG = (fn: (g: GuidedState) => GuidedState) => store.update((p) => ({ ...p, guided: fn(p.guided) }));
  const today = dayKey(store.now);
  const w1 = useMemo(() => week1End(store.progress, store.sessions), [store.progress, store.sessions]);
  return { ...store, g, setG, today, w1 };
}

function sessionOf(sessions: Session[], id: string) {
  return sessions.find((s) => s.id === id);
}

export function findExercise(sessions: Session[], id: string): { ex: Exercise; session: Session; page: Page } | null {
  for (const s of sessions) {
    if (!s.id.startsWith('CP27-')) continue;
    for (const p of s.pages) for (const b of p.blocks) if (b.type === 'exercise' && b.exercise.id === id) return { ex: b.exercise, session: s, page: p };
  }
  return null;
}

/* ---------------- Page ---------------- */

export function Journee() {
  const [params, setParams] = useSearchParams();
  const vue = (params.get('vue') as Vue) || 'aujourdhui';
  const { g, progress } = useGuided();
  const sum = moduleSummary(PROGRAMME, g, progress.attempts);
  return (
    <div className="space-y-5 pb-8 pt-2">
      <header>
        <div className="text-xs font-bold uppercase text-brand">Programme guidé · semaines 2 à 5</div>
        <h1 className="h1">Ma journée</h1>
        <p className="muted mt-1 text-sm">L’application choisit la journée et le bloc. {sum.done}/{sum.total} journées faites · {sum.consolidated} cours consolidés · {sum.toReview} à revoir{sum.reserve ? ` · ${sum.reserve} en réserve` : ''}.</p>
        <ProgressBar className="mt-2" value={sum.done / sum.total} />
      </header>
      <div className="overflow-x-auto">
        <Segmented value={vue} options={VUES} onChange={(v) => setParams(v === 'aujourdhui' ? {} : { vue: v })} />
      </div>
      {vue === 'aujourdhui' && <Aujourdhui />}
      {vue === 'programme' && <Programme28 />}
      {vue === 'cas' && <CasListe />}
      {vue === 'reserve' && <Reserve />}
      {vue === 'references' && <References />}
      {vue === 'reglages' && <Reglages />}
    </div>
  );
}

/* ---------------- Aujourd'hui ---------------- */

function Echeances() {
  const { today } = useGuided();
  const list = upcomingReperes(PROGRAMME, today, 4);
  if (!list.length) return null;
  return (
    <Card>
      <div className="mb-2 text-sm font-bold">Prochaines échéances (repères du cahier)</div>
      <ul className="space-y-1 text-sm">
        {list.map((r) => (
          <li key={r.evenement} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">{r.evenement}</span>
            <span className="muted">{r.debut === r.fin ? formatDateFr(r.debut) : `${r.debut <= today ? 'jusqu’au' : `du ${formatDateFr(r.debut, { day: 'numeric', month: 'short' })} au`} ${formatDateFr(r.fin)}`}</span>
            <a className="text-xs text-brand underline" href={r.source} target="_blank" rel="noopener noreferrer">source officielle</a>
          </li>
        ))}
      </ul>
      <p className="muted mt-2 text-xs">Dates transmises par le cahier (vérification indiquée le 23/12/2026), à contrôler sur la notice officielle. Elles servent à ordonner tes rappels, pas à modifier l’ordre des cours.</p>
    </Card>
  );
}

function Aujourdhui() {
  const ctx = useGuided();
  const { g, setG, today, w1, progress } = ctx;
  const t = todayOf(PROGRAMME, g, today, w1);
  const w1Count = ctx.sessions.filter((s) => s.id.startsWith('s01-')).length;
  const w1Done = ctx.sessions.filter((s) => s.id.startsWith('s01-') && progress.sessions[s.id]?.status === 'terminee').length;
  const showRecallAside = t.mode !== 'jour' || t.block !== 4;
  const due = recallQueue(PROGRAMME, g, today, null).items.length;
  return (
    <div className="space-y-4">
      {t.mode === 'jour' && <DayView day={t.day} resumed={t.resumed} />}
      {t.mode === 'termine-aujourdhui' && (
        <Card accent="#059669">
          <div className="text-lg font-bold">✅ Journée {t.day.code} terminée</div>
          <p className="muted mt-1 text-sm">Tes rappels sont programmés (J+1, J+3, J+7, J+14). La journée suivante t’attend demain.</p>
          {t.next && <Button variant="soft" className="mt-3" onClick={() => setG((x) => startDay(x, t.next!.id, today))}>Avancer : commencer {t.next.code} maintenant</Button>}
        </Card>
      )}
      {t.mode === 'pas-encore' && (
        <Card>
          <div className="text-lg font-bold">Début prévu le {formatDateFr(t.start, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <p className="muted mt-1 text-sm">Le programme commence le lendemain de ta semaine 1 ({w1Done}/{w1Count} séances terminées).</p>
          <Button className="mt-3" onClick={() => setG((x) => startDay(x, t.next.id, today))}>Commencer {t.next.code} dès aujourd’hui</Button>
        </Card>
      )}
      {t.mode === 'repos' && (
        <Card>
          <div className="text-lg font-bold">Jour de repos choisi</div>
          <p className="muted mt-1 text-sm">Prochaine journée : {t.next.code} · {t.next.title}.</p>
          <Button variant="soft" className="mt-3" onClick={() => setG((x) => startDay(x, t.next.id, today))}>Travailler quand même</Button>
        </Card>
      )}
      {t.mode === 'fin' && <FinModule />}
      {t.mode !== 'fin' && t.mode !== 'jour' && w1Done < w1Count && (
        <p className="muted text-xs">Semaine 1 : {w1Done}/{w1Count} séances terminées. Elles restent accessibles dans « Toutes les séances ».</p>
      )}
      {showRecallAside && due > 0 && (
        <Card>
          <SectionTitle>Rappels du jour</SectionTitle>
          <RecallBlock day={null} />
        </Card>
      )}
      <Echeances />
    </div>
  );
}

function FinModule() {
  return (
    <Card accent="#059669">
      <div className="text-lg font-bold">🏁 Module S02–S05 terminé : le stock de journées est épuisé</div>
      <p className="mt-2 text-sm">Les rappels continuent jusqu’à J+14 et la réserve reste disponible. Ce module est un complément ciblé : il ne couvre pas l’ensemble des programmes.</p>
      <ul className="mt-2 list-disc pl-5 text-sm">
        <li>Séries de difficulté croissante sur l’étude de dossier Banque de France et l’anglais.</li>
        <li>Compositions et notes INET en durée réelle.</li>
        <li>Ouvrage de Sciences Po Lyon 2027 après sa publication ; majeures choisies à Lille et Aix.</li>
        <li>Tests complets et oraux ; autres voies (magistratures, douanes, DGCCRF, santé, travail) à approfondir.</li>
      </ul>
    </Card>
  );
}

function BlockStatus({ g, day, b }: { g: GuidedState; day: ProgDay; b: EffectiveBlock }) {
  const st = g.days[day.id];
  if (st?.skipped.includes(b.index)) return <Badge color="#B45309">reporté</Badge>;
  if (st?.done.includes(b.index)) return <Badge color="#059669">fait</Badge>;
  if ((st?.current ?? 0) === b.index) return <Badge color={COLOR}>en cours</Badge>;
  return <span className="muted text-xs">à venir</span>;
}

function DayView({ day, resumed }: { day: ProgDay; resumed: boolean }) {
  const { g, setG, sessions } = useGuided();
  const blocks = blocksOf(day, g, PROGRAMME);
  const st = g.days[day.id];
  const current = st?.current ?? 0;
  const [open, setOpen] = useState<number>(current);
  useEffect(() => setOpen(current), [current, day.id]);
  const session = sessionOf(sessions, day.id);
  const c = caseOfWeek(PROGRAMME, day.week);
  const swap = g.swaps[String(day.week)];
  if (!session) return <Empty>Contenu introuvable pour {day.id}.</Empty>;
  return (
    <div className="space-y-3">
      <Card accent={COLOR}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase text-brand">Semaine {day.week} · jour {day.day} · {day.code}</div>
            <div className="text-lg font-bold">{day.title}</div>
            <div className="muted text-sm">{day.parcours} · {day.matiere}</div>
          </div>
          <Badge>{dayTotal(day, g, PROGRAMME)} min de travail · pauses en plus</Badge>
        </div>
        {resumed && <p className="mt-2 text-sm font-semibold text-brand">↺ Reprise : bloc {Math.min(current, 4) + 1} sur 5.</p>}
        <ol className="mt-3 space-y-1">
          {blocks.map((b) => (
            <li key={b.index}>
              <button className={cx('flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 text-left text-sm', open === b.index ? 'bg-brand-soft font-semibold' : 'hover:bg-paper-soft')} onClick={() => setOpen(b.index)} aria-expanded={open === b.index}>
                <span><b>{b.minutes} min</b> · {b.label}</span>
                <BlockStatus g={g} day={day} b={b} />
              </button>
            </li>
          ))}
        </ol>
        {c && !swap && canSwap(g, day, PROGRAMME) && (
          <div className="mt-3 rounded-xl bg-paper-soft p-3 text-sm ring-1 ring-line">
            <b>Cas de la semaine disponible :</b> « {c.title} ». Il peut remplacer le bloc de 60 min (même durée, une fois par semaine) ; l’atelier remplacé passe en réserve.
            <div><Button variant="soft" className="mt-2" onClick={() => setG((x) => swapCase(x, day, PROGRAMME, Date.now()))}>Remplacer le bloc de 60 min par le cas</Button></div>
          </div>
        )}
        {swap?.dayId === day.id && !g.cases[swap.caseId] && !st?.done.includes(1) && (
          <button className="mt-2 text-xs text-brand underline" onClick={() => setG((x) => undoSwap(x, day.week))}>Annuler le remplacement par le cas</button>
        )}
      </Card>
      {blocks[open] && <BlockView key={`${day.id}-${open}`} day={day} block={blocks[open]} session={session} />}
    </div>
  );
}

function useBlockTime(sessionId: string, pageIds: string[]) {
  const { progress, timer, now } = useStore();
  const logged = progress.timeEntries.filter((e) => e.sessionId === sessionId && e.pageId && pageIds.includes(e.pageId)).reduce((a, e) => a + e.seconds, 0);
  const mine = timer.sessionId === sessionId && !!timer.pageId && pageIds.includes(timer.pageId);
  return { seconds: logged + (mine ? liveSeconds(timer, now) : 0), mine, running: mine && timer.status === 'en-cours' };
}

function BlockTimer({ sessionId, pageId, pageIds, subject, goal, minutes }: { sessionId: string; pageId: string; pageIds: string[]; subject: string; goal: string; minutes: number }) {
  const { timerStart, timerPause, timerResume, timer } = useStore();
  const { seconds, mine, running } = useBlockTime(sessionId, pageIds);
  const ratio = seconds / (minutes * 60);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-paper-soft p-3 ring-1 ring-line">
      <div className="min-w-[140px] flex-1">
        <div className="text-sm font-semibold">{formatDuration(seconds, true)} / {minutes} min</div>
        <ProgressBar value={Math.min(1, ratio)} height={6} />
        {ratio >= 1 && <div className="mt-1 text-xs font-semibold text-amber-700">Temps du bloc écoulé : termine ou fais une pause.</div>}
      </div>
      {!mine && <Button onClick={() => timerStart(sessionId, pageId, subject, goal, 'exercices')}>▶ {seconds > 0 ? 'Reprendre' : 'Démarrer'} le bloc</Button>}
      {mine && running && <Button variant="soft" onClick={timerPause}>⏸ Pause (hors temps)</Button>}
      {mine && !running && timer.status === 'pause' && <Button onClick={timerResume}>▶ Reprendre</Button>}
    </div>
  );
}

function firstExerciseId(page: Page): string | null {
  for (const b of page.blocks) if (b.type === 'exercise') return b.exercise.id;
  return null;
}

function pageOf(session: Session, id: string) {
  return session.pages.find((p) => p.id === id);
}

function PageBlocks({ session, page }: { session: Session; page: Page }) {
  return (
    <ExerciseHostCtx.Provider value={{ session, page, context: 'seance', deferred: false, revealed: true }}>
      <Blocks blocks={page.blocks} color={COLOR} />
    </ExerciseHostCtx.Provider>
  );
}

function promptOf(session: Session | undefined, exId: string): string | null {
  if (!session) return null;
  for (const p of session.pages) for (const b of p.blocks) if (b.type === 'exercise' && b.exercise.id === exId) return b.exercise.type === 'open' ? b.exercise.prompt : null;
  return null;
}

function courseContext(s: Session): Block[] {
  const cours = s.pages.find((p) => p.id === 'cours');
  return (cours?.blocks || []).filter((b) => b.type === 'callout' || b.type === 'example' || b.type === 'paragraph').slice(0, 4);
}

function ContextPanel({ day, block, session }: { day: ProgDay; block: EffectiveBlock; session: Session }) {
  const { sessions } = useStore();
  if (block.index === 0) return null;
  const prev = day.blocks[block.index - 1];
  const prevPrompt = block.index >= 2 ? promptOf(session, prev.exerciseIds[0]) : null;
  const refs = day.refs.map((code) => PROGRAMME.days.find((d) => d.code === code)).filter(Boolean) as ProgDay[];
  return (
    <details className="rounded-xl bg-paper-soft p-3 text-sm ring-1 ring-line" open={refs.length > 0}>
      <summary className="cursor-pointer font-semibold">Contexte : le cours du jour{prevPrompt ? ' et l’atelier précédent' : ''}{refs.length ? ` · renvoi à ${refs.map((r) => r.code).join(', ')}` : ''}</summary>
      <div className="mt-2 space-y-3">
        <div><div className="text-xs font-bold uppercase text-ink-soft">Cours {day.code}</div><Blocks blocks={courseContext(session)} color={COLOR} /></div>
        {prevPrompt && <div><div className="text-xs font-bold uppercase text-ink-soft">Atelier précédent</div><Rich text={prevPrompt} /></div>}
        {refs.map((r) => {
          const rs = sessionOf(sessions, r.id);
          return rs ? <div key={r.id}><div className="text-xs font-bold uppercase text-ink-soft">Rappel de {r.code} · {r.title}</div><Blocks blocks={courseContext(rs).concat(rs.pages.find((p) => p.id === 'cours')!.blocks.filter((b) => b.type === 'example'))} color={COLOR} /></div> : null;
        })}
      </div>
    </details>
  );
}

function SelfGrid({ exerciseId, note }: { exerciseId: string; note?: string }) {
  const { g, setG } = useGuided();
  const grid = g.selfEval[exerciseId] || [-1, -1, -1, -1];
  const complete = grid.every((x) => x >= 0);
  return (
    <div className="mt-2 rounded-xl border border-line p-3 text-sm">
      <div className="font-semibold">Autoévaluation de ma copie (0, 1 ou 2 par critère)</div>
      {PROGRAMME.grid.map((q, i) => (
        <div key={i} className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="flex-1">{q}</span>
          <span className="flex gap-1">
            {[0, 1, 2].map((v) => (
              <button key={v} aria-pressed={grid[i] === v} className={cx('h-11 w-11 rounded-lg border-2 font-bold', grid[i] === v ? 'border-brand bg-brand-soft' : 'border-line')} onClick={() => setG((x) => setSelfEval(x, exerciseId, grid.map((y, j) => (j === i ? v : Math.max(0, y)))))}>{v}</button>
            ))}
          </span>
        </div>
      ))}
      {complete && <div className={cx('mt-2 font-semibold', gridTotal(grid) < GRID_THRESHOLD ? 'text-amber-700' : 'text-emerald-700')}>{gridTotal(grid)}/8 {gridTotal(grid) < GRID_THRESHOLD ? '· réécris le passage le plus faible : il revient à J+1.' : ''}</div>}
      <p className="muted mt-1 text-xs">{note || 'Ce score sert à repérer quoi réécrire ; il ne prédit pas une note de jury.'}</p>
    </div>
  );
}

function BlockView({ day, block, session }: { day: ProgDay; block: EffectiveBlock; session: Session }) {
  const { g, setG, today, progress, timer, timerStop } = useGuided();
  const st = g.days[day.id];
  const done = !!st?.done.includes(block.index);
  const finish = (skipped = false) => {
    const sid = block.caseId || day.id;
    if (timer.sessionId === sid) timerStop();
    setG((x) => (skipped ? postpone(x, day, block.index, today, Date.now(), progress.attempts) : completeBlock(x, day, block.index, today, progress.attempts)));
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };
  const start = () => { if (!st) setG((x) => startDay(x, day.id, today)); };
  return (
    <Card className="space-y-3" onClick={undefined}>
      <div className="flex flex-wrap items-center justify-between gap-2" onClick={start}>
        <div className="font-bold">Bloc {block.index + 1} · {block.minutes} min · {block.label}</div>
        {done && <Badge color="#059669">{st?.skipped.includes(block.index) ? 'reporté en réserve' : 'terminé'}</Badge>}
      </div>
      <p className="muted text-sm">🧭 {PROGRAMME.method.find((m) => m.kind === block.kind)?.text}</p>
      <div onClick={start}>
        <BlockTimer sessionId={block.caseId || day.id} pageId={block.pageIds[0]} pageIds={block.pageIds} subject={session.subject} goal={block.goal} minutes={block.minutes} />
      </div>
      <ContextPanel day={day} block={block} session={session} />
      {block.caseId ? (
        <CaseView c={PROGRAMME.cases.find((x) => x.id === block.caseId)!} />
      ) : block.kind === 'rappel' ? (
        <RecallBlock day={day} />
      ) : (
        block.pageIds.map((pid) => {
          const page = pageOf(session, pid);
          if (!page) return null;
          return (
            <div key={pid} onClick={start}>
              {block.pageIds.length > 1 && <h3 className="mb-1 mt-2 text-base font-bold">{page.title}</h3>}
              <PageBlocks session={session} page={page} />
              {(page.kind === 'open' || page.kind === 'exercises') && firstExerciseId(page) ? <SelfGrid exerciseId={firstExerciseId(page)!} note={pid === 'production' ? 'Sous 6/8 ou sans grille, la réécriture revient à J+1. Ce score ne prédit pas une note de jury.' : undefined} /> : null}
            </div>
          );
        })
      )}
      {!done && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          <Button onClick={() => finish(false)}>✓ Bloc terminé</Button>
          {block.needsExternal && <Button variant="soft" onClick={() => finish(true)}>Document indisponible : reporter en réserve</Button>}
          <span className="muted self-center text-xs">Terminer un bloc ne vaut pas réussite : seuls tes résultats et tes rappels comptent.</span>
        </div>
      )}
      {block.needsExternal && !done && <p className="text-xs text-amber-700">Cette consigne suppose un document en ligne (internet requis) ; rien n’est téléchargé automatiquement.</p>}
    </Card>
  );
}

/* ---------------- Rappels ---------------- */

function RecallBlock({ day }: { day: ProgDay | null }) {
  const { g, today } = useGuided();
  const { items, overflow } = recallQueue(PROGRAMME, g, today, day);
  if (!items.length) return <p className="text-sm font-semibold text-emerald-700">✓ Aucun rappel en attente pour aujourd’hui.</p>;
  const it = items[0];
  return (
    <div className="space-y-2">
      <div className="muted text-xs">{items.length} rappel{items.length > 1 ? 's' : ''} à faire{overflow ? ` · ${overflow} reporté${overflow > 1 ? 's' : ''} à demain pour tenir dans le bloc` : ''}</div>
      <RecallItem key={`${it.id}-${it.due}-${g.reviews[it.id]?.history.length ?? 0}`} item={it} />
    </div>
  );
}

function RecallItem({ item }: { item: DueItem }) {
  const { setG, today, sessions, progress } = useGuided();
  const [shown, setShown] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const f = findExercise(sessions, item.id);
  if (!f) return null;
  const tag = item.isNew ? 'Nouvelle carte' : `Rappel ${REVIEW_LABELS[Math.min(item.stage, 3)]}`;
  const answer = (ok: boolean) => setG((x) => answerReview(x, item.id, ok, today, item.dayId, item.kind));
  if (f.ex.type === 'flashcard') {
    return (
      <div className="rounded-xl border-2 border-line p-4">
        <div className="muted mb-1 text-xs">{tag} · {f.session.title}</div>
        <div className="text-lg font-semibold"><Rich text={f.ex.front} /></div>
        {!shown ? <Button className="mt-3" onClick={() => setShown(true)}>Voir la réponse</Button> : (
          <>
            <div className="mt-3 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-500/10"><Rich text={f.ex.back} /></div>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => answer(true)}>Je savais</Button>
              <Button variant="soft" onClick={() => answer(false)}>Je ne savais pas</Button>
            </div>
          </>
        )}
      </div>
    );
  }
  const att = progress.attempts.filter((a) => a.exerciseId === item.id && a.context === 'revision' && a.at >= openedAt).pop();
  return (
    <div className="rounded-xl border-2 border-line p-3">
      <div className="muted text-xs">{item.kind === 'reecriture' ? 'Réécriture de ta production' : 'Question ratée ou non tentée'} · {tag} · {f.session.title}</div>
      <ExerciseHostCtx.Provider value={{ session: f.session, page: f.page, context: 'revision', deferred: false, revealed: true, fresh: true }}>
        <ExerciseCard exercise={f.ex} />
      </ExerciseHostCtx.Provider>
      {item.kind === 'reecriture' ? (
        att ? <ReecritureVerdict id={item.id} onDone={answer} /> : <p className="muted text-xs">Réécris le passage le plus faible puis enregistre ta réponse.</p>
      ) : att ? (
        <Button onClick={() => answer(att.correct === true)}>Enregistrer ce rappel ({att.correct ? 'réussi' : 'à refaire demain'})</Button>
      ) : (
        <p className="muted text-xs">Réponds puis valide pour programmer le prochain rappel.</p>
      )}
    </div>
  );
}

function ReecritureVerdict({ id, onDone }: { id: string; onDone: (ok: boolean) => void }) {
  const [grid, setGrid] = useState([-1, -1, -1, -1]);
  const total = grid.reduce((a, b) => a + Math.max(0, b), 0);
  return (
    <div className="mt-2 rounded-xl border border-line p-3 text-sm" data-id={id}>
      <div className="font-semibold">Grille de la version réécrite</div>
      {PROGRAMME.grid.map((q, i) => (
        <div key={i} className="mt-1 flex items-center justify-between gap-2">
          <span className="flex-1">{q}</span>
          {[0, 1, 2].map((v) => <button key={v} aria-pressed={grid[i] === v} className={cx('h-11 w-11 rounded-lg border-2 font-bold', grid[i] === v ? 'border-brand bg-brand-soft' : 'border-line')} onClick={() => setGrid(grid.map((y, j) => (j === i ? v : y)))}>{v}</button>)}
        </div>
      ))}
      {grid.every((x) => x >= 0) && <Button className="mt-2" onClick={() => onDone(total >= GRID_THRESHOLD)}>Enregistrer ({total}/8)</Button>}
    </div>
  );
}

/* ---------------- 28 jours ---------------- */

function Programme28() {
  const { g, today, w1, progress } = useGuided();
  const dates = projection(PROGRAMME, g, today, w1);
  return (
    <div className="space-y-4">
      {[2, 3, 4, 5].map((w) => (
        <Card key={w}>
          <div className="mb-2 font-bold">Semaine {w}{caseOfWeek(PROGRAMME, w) ? ` · cas : ${caseOfWeek(PROGRAMME, w)!.title}` : ''}</div>
          <ul className="divide-y divide-line">
            {PROGRAMME.days.filter((d) => d.week === w).map((d) => {
              const ds = dayState(g, d.id);
              const cs = courseState(d, g, progress.attempts);
              return (
                <li key={d.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
                  <span className="w-24 shrink-0 font-semibold capitalize">{formatDateFr(dates.get(d.id)!, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <span className="w-10 shrink-0 font-mono text-xs">{d.code}</span>
                  <span className="min-w-[160px] flex-1">{d.title} <span className="muted">· {d.parcours}</span></span>
                  <Badge color={ds === 'terminee' ? '#059669' : ds === 'en-cours' ? COLOR : '#64748b'}>{ds === 'terminee' ? 'faite' : ds === 'en-cours' ? 'en cours' : 'à venir'}</Badge>
                  <span className="muted text-xs">{COURSE_LABELS[cs]}</span>
                  <Link className="text-xs text-brand underline" to={`/seance/${d.id}`}>consulter</Link>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      <p className="muted text-xs">Dates recalculées chaque jour : une journée par jour de travail, dans l’ordre du cahier. Les dates du cahier (du 28/12 au 24/01) sont indicatives. « Consulter » ouvre le cours sans le compter comme réussi.</p>
    </div>
  );
}

/* ---------------- Cas ---------------- */

function CasListe() {
  const { g } = useGuided();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <p className="muted text-sm">Quatre cas de synthèse originaux (trois pièces chacun). Ce ne sont ni des annales ni des épreuves en durée officielle : durées et barèmes sont pédagogiques.</p>
      {PROGRAMME.cases.map((c) => (
        <Card key={c.id}>
          <button className="flex w-full items-center justify-between gap-2 text-left" onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
            <span><span className="muted text-xs">Semaine {c.week} · {c.minutes} min</span><br /><b>{c.title}</b></span>
            <Badge color={g.cases[c.id]?.submittedAt ? '#059669' : g.cases[c.id] ? COLOR : '#64748b'}>{g.cases[c.id]?.submittedAt ? 'remis' : g.cases[c.id] ? 'en cours' : 'à faire'}</Badge>
          </button>
          {open === c.id && <div className="mt-3"><CaseView c={c} standalone /></div>}
        </Card>
      ))}
    </div>
  );
}

function CaseView({ c, standalone }: { c: ProgCase; standalone?: boolean }) {
  const { g, setG } = useGuided();
  const st = g.cases[c.id];
  const [text, setText] = useState(st?.answer || '');
  useEffect(() => {
    if (!st || st.submittedAt) return;
    const h = setTimeout(() => setG((x) => ({ ...x, cases: { ...x.cases, [c.id]: { ...x.cases[c.id], answer: text } } })), 400);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  const begin = () => setG((x) => (x.cases[c.id] ? x : { ...x, cases: { ...x.cases, [c.id]: { startedAt: Date.now(), submittedAt: null, answer: '', grid: [] } } }));
  return (
    <div className="space-y-3 text-sm">
      <p className="rounded-lg bg-amber-50 p-2 text-xs dark:bg-white/5">Cas d’entraînement (création pédagogique) : 10 min de lecture, 35 min de production, 15 min de correction. Le corrigé reste caché jusqu’à la remise.</p>
      {standalone && <BlockTimer sessionId={c.id} pageId={c.id} pageIds={[c.id]} subject="etude-dossier" goal={c.goal} minutes={c.minutes} />}
      {c.pieces.map((p, i) => (
        <div key={i} className="rounded-xl border-l-4 border-brand bg-paper-soft p-3"><div className="text-xs font-bold uppercase text-ink-soft">Pièce {i + 1}</div><Rich text={p} /></div>
      ))}
      <div className="font-semibold"><Rich text={c.question} /></div>
      {!st ? <Button onClick={begin}>Commencer le cas</Button> : (
        <>
          <textarea className="input min-h-[200px]" value={st.submittedAt ? st.answer : text} disabled={!!st.submittedAt} onChange={(e) => setText(e.target.value)} placeholder="Ta copie (enregistrée sur cet appareil)…" aria-label="Copie du cas" />
          {!st.submittedAt ? (
            <Button disabled={!text.trim()} onClick={() => setG((x) => ({ ...x, cases: { ...x.cases, [c.id]: { ...x.cases[c.id], answer: text, submittedAt: Date.now() } } }))}>Remettre ma copie et voir le corrigé</Button>
          ) : (
            <>
              <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10"><div className="mb-1 font-bold">Éléments de corrigé</div><Rich text={c.correction} /></div>
              <div className="rounded-xl bg-slate-100 p-3 dark:bg-white/5"><b>Barème indicatif (pédagogique) :</b> {c.bareme}</div>
              <SelfGrid exerciseId={c.id} />
            </>
          )}
        </>
      )}
      <div className="muted text-xs">Sources : {c.sources.map((s) => PROGRAMME.sources.find((x) => x.code === s)?.title || s).join(' · ')}</div>
    </div>
  );
}

/* ---------------- Réserve ---------------- */

function Reserve() {
  const { g, setG, sessions } = useGuided();
  const items = g.reserve.filter((r) => r.doneAt === null);
  if (!items.length) return <Empty>Aucun atelier en réserve. Un atelier y arrive quand le cas de la semaine le remplace ou quand un document manque.</Empty>;
  return (
    <div className="space-y-3">
      {items.map((r) => {
        const f = findExercise(sessions, r.exerciseId);
        if (!f) return null;
        return (
          <Card key={r.exerciseId + r.at}>
            <div className="muted text-xs">{r.reason === 'cas' ? 'Remplacé par le cas de la semaine' : 'Reporté : document indisponible'} · {f.session.title}</div>
            <ExerciseHostCtx.Provider value={{ session: f.session, page: f.page, context: 'seance', deferred: false, revealed: true }}>
              <ExerciseCard exercise={f.ex} />
            </ExerciseHostCtx.Provider>
            <Button variant="soft" onClick={() => setG((x) => markReserveDone(x, r.exerciseId, Date.now()))}>Sortir de la réserve (fait)</Button>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------- Références ---------------- */

function References() {
  return (
    <Card>
      <p className="muted mb-3 text-sm">{PROGRAMME.sources.length} références officielles. Chaque lien s’ouvre seulement si tu le touches et nécessite internet ; aucun document n’est téléchargé automatiquement. Vérifie la notice de ta session avant toute inscription.</p>
      <ul className="divide-y divide-line text-sm">
        {PROGRAMME.sources.map((s) => (
          <li key={s.code} className="flex items-baseline gap-3 py-2">
            <span className="w-12 shrink-0 font-mono text-xs">{s.code}</span>
            <a className="text-brand underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------------- Réglages ---------------- */

const BLOCK_NAMES = ['Cours et copie', 'Atelier 1', 'Atelier 2', 'Application nouvelle', 'Rappel actif'];

function Reglages() {
  const { g, setG, progress, update } = useGuided();
  const [mins, setMins] = useState(g.settings.minutes.map(String));
  const [msg, setMsg] = useState('');
  const norm = normalizeMinutes(mins.map(Number));
  const raw = mins.reduce((a, b) => a + (Number(b) || 0), 0);
  const align = async () => {
    if (!window.confirm('Mettre tes disponibilités du planning à 4 h par jour (0 les jours de repos) ? Une sauvegarde automatique est faite avant.')) return;
    await autoBackup('Avant alignement des disponibilités sur les journées guidées', { progress });
    const total = norm.reduce((a, b) => a + b, 0);
    update((p) => ({ ...p, availability: { ...p.availability, weekly: [0, 1, 2, 3, 4, 5, 6].map((d) => (p.guided.settings.restDays.includes(d) ? 0 : total)) } }));
    setMsg('Disponibilités mises à jour.');
  };
  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-2 font-bold">Durée des blocs (total plafonné à {MAX_DAY_MIN} min, pauses en plus)</div>
        <div className="grid gap-2 sm:grid-cols-5">
          {BLOCK_NAMES.map((n, i) => (
            <label key={n} className="text-sm">
              <span className="block text-xs text-ink-soft">{n}</span>
              <input className="input" inputMode="numeric" value={mins[i]} onChange={(e) => setMins(mins.map((m, j) => (j === i ? e.target.value.replace(/\D/g, '') : m)))} aria-label={`Minutes ${n}`} />
            </label>
          ))}
        </div>
        <p className="muted mt-2 text-xs">Total saisi : {raw} min{raw > MAX_DAY_MIN ? ` · ramené à ${norm.join(' + ')} = ${norm.reduce((a, b) => a + b, 0)} min` : ''}.</p>
        <div className="mt-2 flex gap-2">
          <Button onClick={() => { setG((x) => setMinutes(x, mins.map(Number))); setMins(norm.map(String)); setMsg('Durées enregistrées.'); }}>Enregistrer</Button>
          <Button variant="soft" onClick={() => { setG((x) => setMinutes(x, [90, 60, 45, 30, 15])); setMins(['90', '60', '45', '30', '15']); }}>Revenir à 90 + 60 + 45 + 30 + 15</Button>
        </div>
      </Card>
      <Card>
        <div className="mb-2 font-bold">Jours de travail (7 sur 7 par défaut)</div>
        <div className="flex flex-wrap gap-2">
          {DAY_NAMES.map((n, i) => {
            const rest = g.settings.restDays.includes(i);
            return (
              <button key={n} aria-pressed={!rest} className={cx('min-h-[44px] rounded-xl border-2 px-3 text-sm font-semibold', rest ? 'border-line text-ink-soft line-through' : 'border-brand bg-brand-soft')} onClick={() => setG((x) => ({ ...x, settings: { ...x.settings, restDays: rest ? x.settings.restDays.filter((d) => d !== i) : [...x.settings.restDays, i].sort() } }))}>{n}</button>
            );
          })}
        </div>
      </Card>
      <Card>
        <div className="mb-2 font-bold">Date de début</div>
        <p className="muted text-sm">Par défaut : le lendemain de la fin de ta semaine 1, ou aujourd’hui si elle n’est pas finie.</p>
        <input type="date" className="input mt-2 max-w-[220px]" value={g.settings.startOverride || ''} onChange={(e) => setG((x) => ({ ...x, settings: { ...x.settings, startOverride: e.target.value || null } }))} aria-label="Date de début" />
      </Card>
      <Card>
        <div className="mb-2 font-bold">Planning horaire</div>
        <p className="muted text-sm">Ton planning par objectifs utilise tes disponibilités actuelles ({progress.availability.weekly.map((m) => Math.round(m / 60 * 10) / 10 + ' h').join(' · ')}). Tu peux les aligner sur tes journées guidées.</p>
        <Button variant="soft" className="mt-2" onClick={align}>Aligner mes disponibilités sur 4 h par jour</Button>
      </Card>
      {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
    </div>
  );
}

/* ---------------- Bloc pour l'accueil ---------------- */

export function JourneeDashboardBlock() {
  const { g, today, w1 } = useGuided();
  const t = todayOf(PROGRAMME, g, today, w1);
  const due = recallQueue(PROGRAMME, g, today, null).items.length;
  let title = '';
  let sub = '';
  if (t.mode === 'jour') {
    const b = blocksOf(t.day, g, PROGRAMME)[Math.min(t.block, 4)];
    title = `${t.day.code} · ${t.day.title}`;
    sub = `${t.resumed ? 'Reprise' : 'À faire'} : bloc ${Math.min(t.block, 4) + 1}/5 · ${b.minutes} min · ${b.label}`;
  } else if (t.mode === 'termine-aujourdhui') {
    title = `Journée ${t.day.code} terminée`;
    sub = t.next ? `Demain : ${t.next.code} · ${t.next.title}` : 'Dernière journée du module faite.';
  } else if (t.mode === 'pas-encore') {
    title = `Début le ${formatDateFr(t.start, { day: 'numeric', month: 'long' })}`;
    sub = `${t.next.code} · ${t.next.title}`;
  } else if (t.mode === 'repos') {
    title = 'Jour de repos';
    sub = `Prochaine journée : ${t.next.code}`;
  } else {
    title = 'Module S02–S05 terminé';
    sub = 'Les rappels continuent jusqu’à J+14.';
  }
  return (
    <Link to="/journee" className="block">
      <Card accent={COLOR}>
        <div className="text-xs font-bold uppercase text-brand">Ma journée guidée · 4 h</div>
        <div className="text-lg font-bold">{title}</div>
        <div className="muted text-sm">{sub}{due ? ` · ${due} rappel${due > 1 ? 's' : ''} dû${due > 1 ? 's' : ''}` : ''}</div>
        <div className="mt-2 text-sm font-semibold text-brand">Continuer →</div>
      </Card>
    </Link>
  );
}

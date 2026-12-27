/**
 * « Ma journée » : programme guidé S02–S05. L'application choisit la journée et le bloc ;
 * l'utilisateur n'a qu'à travailler, valider le bloc et faire ses rappels.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../state/store';
import { PROGRAMME, CALENDRIER, CHAT_PROMPTS } from '../content';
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
import { ChatDiscuss } from '../components/ChatDiscuss';
import {
  activityOf,
  annaleUsed,
  basePlan,
  completeCalBlock,
  composeDay,
  contentGaps,
  dayDone,
  epreuveOf,
  firstDate,
  isSunday,
  lastDate,
  officialDates,
  overdueFormalites,
  remaining,
  remindersFor,
  repriseOf,
  startCalDay,
  voieOf,
  type DayPlan,
  type PlanBlock,
  type ScoreCtx,
} from '../core/calendar';
import { OPTIONAL_CODES } from '../core/ecrits';

const COLOR = '#2F5BEA';
type Vue = 'aujourdhui' | 'calendrier' | 'echeances' | 'programme' | 'cas' | 'reserve' | 'references' | 'reglages';
const VUES: { value: Vue; label: string }[] = [
  { value: 'aujourdhui', label: 'Aujourd’hui' },
  { value: 'calendrier', label: 'Calendrier' },
  { value: 'echeances', label: 'Échéances' },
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
  const { g, progress, today } = useGuided();
  const sum = moduleSummary(PROGRAMME, g, progress.attempts);
  const cal = g.settings.engine === 'calendrier';
  const rest = remaining(CALENDRIER, g, today < firstDate(CALENDRIER) ? firstDate(CALENDRIER) : today);
  const calDone = Object.values(g.cal).filter((d) => d.plan.length && d.plan.every((_, i) => d.done.includes(i) || d.skipped.includes(i))).length;
  return (
    <div className="space-y-5 pb-8 pt-2">
      <header>
        <div className="text-xs font-bold uppercase text-brand">{cal ? 'Calendrier des écrits · 28 décembre → 20 juin' : 'Programme guidé · semaines 2 à 5'}</div>
        <h1 className="h1">Ma journée</h1>
        {cal ? (
          <p className="muted mt-1 text-sm">L’application choisit tes blocs chaque jour (4 h effectives du lundi au samedi, dimanche libre). {calDone} journée{calDone > 1 ? 's' : ''} faite{calDone > 1 ? 's' : ''} · {rest.days} jours actifs restants ({rest.hours} h de capacité, pas autant de cours neufs) · {sum.consolidated} cours consolidés.</p>
        ) : (
          <p className="muted mt-1 text-sm">L’application choisit la journée et le bloc. {sum.done}/{sum.total} journées faites · {sum.consolidated} cours consolidés · {sum.toReview} à revoir{sum.reserve ? ` · ${sum.reserve} en réserve` : ''}.</p>
        )}
        {!cal && <ProgressBar className="mt-2" value={sum.done / sum.total} />}
      </header>
      <div className="overflow-x-auto">
        <Segmented value={vue} options={VUES} onChange={(v) => setParams(v === 'aujourdhui' ? {} : { vue: v })} />
      </div>
      {vue === 'aujourdhui' && (cal ? <CalAujourdhui /> : <Aujourdhui />)}
      {vue === 'calendrier' && <CalendrierVue />}
      {vue === 'echeances' && <EcheancesVue />}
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
    setG((x) => {
      let y = skipped ? postpone(x, day, block.index, today, Date.now(), progress.attempts) : completeBlock(x, day, block.index, today, progress.attempts);
      const orig = day.blocks[block.index].exerciseIds[0];
      if (block.filtered === 'oral' && !y.reserve.some((r) => r.exerciseId === orig && r.doneAt === null)) y = { ...y, reserve: [...y.reserve, { exerciseId: orig, dayId: day.id, reason: 'oral', at: Date.now(), doneAt: null }] };
      return y;
    });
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

function RecallBlock({ day, minutes, empty }: { day: ProgDay | null; minutes?: number; empty?: React.ReactNode }) {
  const { g, today } = useGuided();
  const { items, overflow } = recallQueue(PROGRAMME, g, today, day, minutes);
  if (!items.length) return <>{empty || <p className="text-sm font-semibold text-emerald-700">✓ Aucun rappel en attente pour aujourd’hui.</p>}</>;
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
  const tag = item.isNew ? 'Nouvelle carte' : `Rappel ${REVIEW_LABELS[Math.min(item.stage, REVIEW_LABELS.length - 1)]}`;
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
      <p className="muted text-sm">Deux examens blancs originaux (format réduit) et quatre cas de synthèse (trois pièces chacun). Ce ne sont ni des annales ni des épreuves en durée officielle : durées et barèmes sont pédagogiques.</p>
      {[...CALENDRIER.blancs, ...PROGRAMME.cases].map((c) => (
        <Card key={c.id}>
          <button className="flex w-full items-center justify-between gap-2 text-left" onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
            <span><span className="muted text-xs">{c.week === 0 ? 'Examen blanc' : `Semaine ${c.week}`} · {c.minutes} min</span><br /><b>{c.title}</b></span>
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
      <p className="rounded-lg bg-amber-50 p-2 text-xs dark:bg-white/5">{c.week === 0 ? `Examen blanc original, format réduit (${c.minutes} min, création pédagogique, pas une annale) : respecte le minutage indiqué dans le sujet. Corrigé fermé jusqu’à la remise.` : 'Cas d’entraînement (création pédagogique) : 10 min de lecture, 35 min de production, 15 min de correction. Le corrigé reste caché jusqu’à la remise.'}</p>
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
      <div className="muted text-xs">Sources : {c.sources.map((s) => (c.week === 0 ? CALENDRIER.sources : PROGRAMME.sources).find((x) => x.code === s)?.title || s).join(' · ')}</div>
      {st?.submittedAt && CHAT_PROMPTS[c.id] && <ChatDiscuss prompt={CHAT_PROMPTS[c.id]} />}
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
            <div className="muted text-xs">{r.reason === 'cas' ? 'Remplacé par le cas de la semaine' : r.reason === 'oral' ? 'Oral mis en réserve' : 'Reporté : document indisponible'} · {f.session.title}</div>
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
    <div className="space-y-4">
    <Card>
      <div className="mb-2 font-bold">Annales et rapports (liens externes)</div>
      <ul className="divide-y divide-line text-sm">
        {CALENDRIER.annales.map((a) => (
          <li key={a.code} className="flex flex-wrap items-baseline gap-x-3 py-2">
            <span className="w-12 shrink-0 font-mono text-xs">{a.code}</span>
            {a.url ? <a className="text-brand underline" href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a> : <span>{a.title}</span>}
            <span className="muted text-xs">{a.type}{a.year ? ` · ${a.year}` : ''}</span>
          </li>
        ))}
      </ul>
      <p className="muted mt-2 text-xs">Sujets et rapports officiels : internet requis, rien n’est téléchargé. Les sujets, corrigés et examens blancs du cahier sont originaux et restent disponibles hors ligne.</p>
    </Card>
    <Card>
      <div className="mb-2 font-bold">Sources du calendrier 2027 ({CALENDRIER.sources.length})</div>
      <ul className="divide-y divide-line text-sm">
        {CALENDRIER.sources.map((s) => (
          <li key={s.code} className="flex items-baseline gap-3 py-2">
            <span className="w-12 shrink-0 font-mono text-xs">{s.code}</span>
            <a className="text-brand underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
          </li>
        ))}
      </ul>
    </Card>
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
    </div>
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
        <div className="mb-2 font-bold">Organisation de « Aujourd’hui »</div>
        <Segmented value={g.settings.engine} options={[{ value: 'calendrier', label: 'Calendrier daté 2027' }, { value: 'sequence', label: '28 journées à la suite' }]} onChange={(v) => setG((x) => ({ ...x, settings: { ...x.settings, engine: v as 'calendrier' | 'sequence' } }))} />
        <p className="muted mt-2 text-xs">Le calendrier daté suit le planning des écrits (blocs de durées fixées par le cahier). Les 28 journées S02–S05 restent consultables et utilisables ; ta progression est conservée dans les deux cas.</p>
      </Card>
      <Card>
        <div className="mb-2 font-bold">Durée des blocs des 28 journées (total plafonné à {MAX_DAY_MIN} min, pauses en plus)</div>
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
  const { g } = useGuided();
  return g.settings.engine === 'calendrier' ? <CalDashboard /> : <SequenceDashboard />;
}

function CalDashboard() {
  const { g, today } = useGuided();
  const ctx = useCalCtx();
  const due = recallQueue(PROGRAMME, g, today, null).items.length;
  let title = '';
  let sub = '';
  const rem = remindersFor(CALENDRIER, g, today);
  if (today < firstDate(CALENDRIER)) {
    title = `Début le ${formatDateFr(firstDate(CALENDRIER), { weekday: 'long', day: 'numeric', month: 'long' })}`;
    sub = 'Calendrier des écrits : 4 h par jour du lundi au samedi.';
  } else if (today > lastDate(CALENDRIER)) {
    title = 'Calendrier du fichier terminé';
    sub = 'Ajoute tes convocations INET dans « Échéances ».';
  } else if (isSunday(today)) {
    title = 'Dimanche libre';
    sub = 'Aucun rattrapage. Les rappels passent à lundi.';
  } else {
    const plan = composeDay(ctx, today);
    if (plan.reserved) {
      title = 'Jour réservé';
      sub = plan.reserved;
    } else {
      const st = g.cal[today];
      const i = plan.blocks.findIndex((_, k) => !st?.done.includes(k) && !st?.skipped.includes(k));
      title = i < 0 ? 'Journée terminée' : `Bloc ${i + 1}/${plan.blocks.length} · ${blockTitle(plan.blocks[i])}`;
      sub = i < 0 ? 'Rappels programmés.' : `${plan.blocks[i].minutes} min · ${plan.blocks[i].text}`;
    }
  }
  return (
    <Link to="/journee" className="block">
      <Card accent={COLOR}>
        <div className="text-xs font-bold uppercase text-brand">Ma journée · calendrier des écrits</div>
        {rem.length > 0 && <div className="text-sm font-semibold text-amber-700">📌 {rem.map((r) => `${r.when ? `J−${r.when}` : 'Dernier jour'} ${r.label}`).join(' · ')}</div>}
        <div className="text-lg font-bold">{title}</div>
        <div className="muted text-sm">{sub}{due ? ` · ${due} rappel${due > 1 ? 's' : ''} dû${due > 1 ? 's' : ''}` : ''}</div>
        <div className="mt-2 text-sm font-semibold text-brand">Continuer →</div>
      </Card>
    </Link>
  );
}

function SequenceDashboard() {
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

/* ================= Calendrier daté des écrits 2027 ================= */

const PARCOURS: { code: string; label: string }[] = [
  { code: 'B', label: 'Banque de France · concours cadre' },
  { code: 'INET', label: 'INET · administrateur territorial' },
  { code: 'A', label: 'Sciences Po Aix · 4e année' },
  { code: 'LI', label: 'Sciences Po Lille · cycle master' },
  { code: 'L', label: 'Sciences Po Lyon · 4e année' },
  { code: 'ECR', label: 'ECRICOME Tremplin Bac+3 (facultatif)' },
  { code: 'TSM', label: 'Toulouse M2 MAE FI (facultatif, si retenu)' },
];
const parcoursLabel = (code: string) => PARCOURS.find((p) => p.code === code)?.label || code;

function useCalCtx(): ScoreCtx {
  const { g, progress } = useGuided();
  return { cal: CALENDRIER, prog: PROGRAMME, g, attempts: progress.attempts, visited: (id) => (progress.sessions[id]?.visitedPages.length ?? 0) > 0 };
}

const shortDate = (d: string) => formatDateFr(d, { weekday: 'long', day: 'numeric', month: 'long' });
const blockTitle = (b: PlanBlock) => {
  const m = CALENDRIER.modules[b.key];
  if (b.kind === 'rappel') return 'Rappels';
  if (m) return `${b.key} · ${m.title}`;
  if (b.kind === 'blanc') return CALENDRIER.blancs.find((x) => x.id === `CP27-${b.key}`)?.title || b.key;
  if (b.kind === 'lecture') return 'Lecture · Sciences Po Lyon';
  if (b.kind === 'simulation') return 'Simulation Banque de France';
  return CALENDRIER.sources.find((s) => s.code === b.key)?.title || b.key;
};

function CalAujourdhui() {
  const { g, today } = useGuided();
  const ctx = useCalCtx();
  const first = firstDate(CALENDRIER);
  const last = lastDate(CALENDRIER);
  if (today < first) {
    return (
      <div className="space-y-4">
        <Card accent={COLOR}>
          <div className="text-lg font-bold">Le calendrier commence le {shortDate(first)}</div>
          <p className="muted mt-1 text-sm">{isSunday(today) ? 'Aujourd’hui est un dimanche : journée libre, sans rattrapage.' : 'Rien n’est compté avant ton premier jour : pas de retard fictif.'} Voici la première journée.</p>
        </Card>
        <CalPreview date={first} />
        <DatedObligations date={today} />
      </div>
    );
  }
  if (today > last) {
    return (
      <div className="space-y-4">
        <Card accent="#059669">
          <div className="text-lg font-bold">🏁 Calendrier du fichier terminé (20 juin)</div>
          <p className="mt-2 text-sm">Écrits INET à partir du 21 juin : vérifie les jours où tu es effectivement convoqué et ajoute-les dans « Échéances ». Une fenêtre d’oraux ne rend pas tous ses jours indisponibles.</p>
          <p className="muted mt-2 text-xs">Les rappels continuent jusqu’à J+30. Cette préparation n’est pas complète : elle ne couvre pas tous les programmes.</p>
        </Card>
        <Card><SectionTitle>Rappels du jour</SectionTitle><RecallBlock day={null} minutes={20} /></Card>
      </div>
    );
  }
  if (isSunday(today)) {
    return (
      <div className="space-y-4">
        <Card accent="#059669">
          <div className="text-lg font-bold">☀️ Dimanche libre</div>
          <p className="muted mt-1 text-sm">Aucune séance, aucun rattrapage, aucune notification. Les rappels du dimanche passent à lundi.</p>
        </Card>
        <CalPreview date={addDayKey(today, 1)} />
      </div>
    );
  }
  const plan = composeDay(ctx, today);
  if (plan.reserved) {
    return (
      <div className="space-y-4">
        <Card accent="#B45309">
          <div className="text-xs font-bold uppercase text-amber-700">{shortDate(today)} · jour réservé</div>
          <div className="text-lg font-bold">{plan.reserved}</div>
          {today === '2027-03-20' && g.parcours.B !== 'oui' && (
            <div className="mt-3 text-sm">
              <p>Le 20 mars n’est réservé à la Banque que si tu es inscrit. Indique ta situation (rien n’est choisi à ta place) :</p>
              <ParcoursChoice code="B" />
            </div>
          )}
        </Card>
        <DatedObligations date={today} />
      </div>
    );
  }
  return <CalDayView plan={plan} />;
}

function addDayKey(d: string, n: number) {
  const x = new Date(d + 'T12:00:00Z');
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
}

function CalPreview({ date }: { date: string }) {
  const { g } = useGuided();
  const p = basePlan(CALENDRIER, g, date);
  if (p.reserved) return <Card><div className="font-bold capitalize">{shortDate(date)}</div><p className="text-sm">{p.reserved}</p></Card>;
  if (!p.blocks.length) return null;
  return (
    <Card>
      <div className="text-xs font-bold uppercase text-ink-soft">{p.phase}</div>
      <div className="font-bold capitalize">{shortDate(date)}</div>
      <ul className="mt-2 space-y-1 text-sm">
        {p.blocks.map((b, i) => <li key={i}><b>{b.minutes} min</b> · {blockTitle(b)} <span className="muted">· {b.text}</span></li>)}
      </ul>
    </Card>
  );
}

function ParcoursChoice({ code }: { code: string }) {
  const { g, setG } = useGuided();
  const v = g.parcours[code];
  const set = (val: 'oui' | 'non' | null) => setG((x) => {
    const parcours = { ...x.parcours };
    if (val) parcours[code] = val;
    else delete parcours[code];
    return { ...x, parcours };
  });
  return (
    <span className="mt-1 inline-flex flex-wrap gap-1" role="group" aria-label={parcoursLabel(code)}>
      <button aria-pressed={v === 'oui'} className={cx('min-h-[40px] rounded-lg border-2 px-3 text-xs font-semibold', v === 'oui' ? 'border-brand bg-brand-soft' : 'border-line')} onClick={() => set('oui')}>{code === 'B' ? 'Inscrit' : 'Concerné'}</button>
      <button aria-pressed={v === 'non'} className={cx('min-h-[40px] rounded-lg border-2 px-3 text-xs font-semibold', v === 'non' ? 'border-amber-600 bg-amber-50 dark:bg-white/5' : 'border-line')} onClick={() => set('non')}>{code === 'B' ? 'Pas inscrit' : 'Écarté / pas concerné'}</button>
      {v && <button className="min-h-[40px] px-2 text-xs underline" onClick={() => set(null)}>À confirmer</button>}
    </span>
  );
}

/** Obligations datées : rappels J−14/J−7/J−2, démarches du jour et démarches en retard, avant toute activité secondaire. */
function DatedObligations({ date, plan }: { date: string; plan?: DayPlan }) {
  const { g, today } = useGuided();
  const rem = remindersFor(CALENDRIER, g, date);
  const overdue = overdueFormalites(CALENDRIER, g, today);
  const todays = (plan?.blocks || []).map((b, i) => ({ b, i })).filter(({ b }) => b.formalite);
  if (!rem.length && !overdue.length && !todays.length) return null;
  return (
    <div data-testid="obligations">
    <Card accent="#B45309">
      <div className="mb-1 text-sm font-bold text-amber-800 dark:text-amber-200">📌 Démarches datées (prioritaires)</div>
      <ul className="space-y-2 text-sm">
        {rem.map((r) => (
          <li key={r.label + r.when}>
            <b>{r.when ? `J−${r.when}` : 'Dernier jour'} · {r.label}</b> : fin le {formatDateFr(r.fin, { weekday: 'long', day: 'numeric', month: 'long' })}{r.code === 'LI' ? ' (dimanche : fais-le au plus tard le vendredi 26 ; la date officielle ne change pas)' : ''}.
            {r.optional && g.parcours[r.code] !== 'oui' && <span className="muted"> Parcours facultatif : confirme d’abord s’il te concerne.</span>}
            {r.url && <> <a className="text-brand underline" href={r.url} target="_blank" rel="noopener noreferrer">source officielle</a></>}
            {r.optional && <div><ParcoursChoice code={r.code} /></div>}
          </li>
        ))}
        {todays.map(({ b, i }) => (
          <li key={'f' + i}><b>Bloc {i + 1} · {b.formalite!.text}</b> <span className="muted">(pris sur le temps du bloc)</span>{b.formalite!.codes.some((c) => OPTIONAL_CODES.includes(c) && g.parcours[c] !== 'oui') && <div className="muted text-xs">Parcours facultatif : la démarche n’est à faire que si tu confirmes être concerné. <ParcoursChoice code={b.formalite!.codes.find((c) => OPTIONAL_CODES.includes(c))!} /></div>}</li>
        ))}
        {overdue.map((m) => (
          <li key={m.date + m.index} className="text-amber-800 dark:text-amber-200"><b>En retard (prévu le {formatDateFr(m.date, { day: 'numeric', month: 'short' })}) · {m.block.formalite!.text}</b></li>
        ))}
      </ul>
      <p className="muted mt-2 text-xs">Aucune inscription n’est faite par l’application ; aucune option n’est choisie à ta place. Vérifie l’heure limite sur la notice officielle.</p>
    </Card>
    </div>
  );
}

function calBlockStatus(g: GuidedState, plan: DayPlan, i: number, open: number) {
  const st = g.cal[plan.date];
  if (st?.done.includes(i)) return <Badge color="#059669">fait</Badge>;
  if (st?.skipped.includes(i)) return <Badge color="#B45309">pas fait</Badge>;
  if (open === i) return <Badge color={COLOR}>ouvert</Badge>;
  return <span className="muted text-xs">à venir</span>;
}

function CalDayView({ plan }: { plan: DayPlan }) {
  const { g } = useGuided();
  const st = g.cal[plan.date];
  const firstOpen = plan.blocks.findIndex((_, i) => !st?.done.includes(i) && !st?.skipped.includes(i));
  const [open, setOpen] = useState(firstOpen < 0 ? 0 : firstOpen);
  useEffect(() => { if (firstOpen >= 0) setOpen(firstOpen); }, [firstOpen]);
  const total = plan.blocks.reduce((a, b) => a + b.minutes, 0);
  const finished = dayDone(g, plan) || (!!st && plan.blocks.every((_, i) => st.done.includes(i) || st.skipped.includes(i)));
  return (
    <div className="space-y-3">
      <DatedObligations date={plan.date} plan={plan} />
      <Card accent={COLOR}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase text-brand">{plan.phase}</div>
            <div className="text-lg font-bold capitalize">{shortDate(plan.date)}</div>
          </div>
          <Badge>{total} min de travail effectif · pauses en plus</Badge>
        </div>
        {finished && <p className="mt-2 text-sm font-semibold text-emerald-700">✅ Journée terminée. Les rappels sont programmés (J+1, J+3, J+7, J+14, J+30).</p>}
        <ol className="mt-3 space-y-1">
          {plan.blocks.map((b, i) => (
            <li key={i}>
              <button className={cx('flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 text-left text-sm', open === i ? 'bg-brand-soft font-semibold' : 'hover:bg-paper-soft')} onClick={() => setOpen(i)} aria-expanded={open === i}>
                <span><b>{b.minutes} min</b> · {blockTitle(b)}{b.formalite ? ' · 📌 démarche' : ''}{b.origin ? ' · ↺ rattrapage' : ''}</span>
                {calBlockStatus(g, plan, i, open)}
              </button>
            </li>
          ))}
        </ol>
        {plan.arbitrages.length > 0 && (
          <details className="mt-3 rounded-xl bg-paper-soft p-3 text-xs ring-1 ring-line" open>
            <summary className="cursor-pointer font-semibold">Arbitrages du jour ({plan.arbitrages.length})</summary>
            <ul className="mt-1 list-disc pl-5">{plan.arbitrages.map((a) => <li key={a}>{a}</li>)}</ul>
          </details>
        )}
      </Card>
      {plan.blocks[open] && <CalBlockView key={`${plan.date}-${open}`} plan={plan} index={open} />}
    </div>
  );
}

function CalBlockView({ plan, index }: { plan: DayPlan; index: number }) {
  const { g, setG, today, progress, sessions, timer, timerStop } = useGuided();
  const b = plan.blocks[index];
  const st = g.cal[plan.date];
  const done = !!st?.done.includes(index);
  const skipped = !!st?.skipped.includes(index);
  const m = CALENDRIER.modules[b.key];
  const session = m ? sessionOf(sessions, m.sessionId) : undefined;
  const act = activityOf(b.text);
  const sid = `CAL-${plan.date}`;
  const start = () => { if (!st) setG((x) => startCalDay(x, plan, today)); };
  const finish = (skip = false) => {
    if (timer.sessionId === sid) timerStop();
    setG((x) => completeCalBlock(x, { cal: CALENDRIER, prog: PROGRAMME, attempts: progress.attempts }, plan, index, today, skip));
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };
  const voie = voieOf(CALENDRIER, b.key);
  const goal = m ? (PROGRAMME.days.find((d) => d.id === m.sessionId)?.goal || 'autres-voies') : voie === 'bdf' ? (b.kind === 'simulation' ? 'bdf-consolidation' : 'bdf-dossier') : voie === 'inet' ? 'inet' : voie === 'autres' ? (/INET|Lille/.test(plan.phase) ? 'inet' : 'bdf-dossier') : 'iep';
  const subject = session?.subject || (b.kind === 'rappel' ? 'methodologie' : /Économie/.test(b.text) ? 'macroeconomie' : /Droit public/.test(b.text) ? 'droit-administratif' : /Finances publiques/.test(b.text) ? 'finances-publiques' : /Société|Lille|Lecture/.test(b.text) || b.kind === 'lecture' ? 'culture-generale' : voie === 'bdf' ? 'etude-dossier' : 'methodologie');
  const reprise = repriseOf(g, CALENDRIER, progress.attempts, b, today);
  const blanc = b.kind === 'blanc' ? CALENDRIER.blancs.find((x) => x.id === `CP27-${b.key}`) : undefined;
  const src = CALENDRIER.sources.find((s) => s.code === b.key);
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold">Bloc {index + 1} · {b.minutes} min · {blockTitle(b)}</div>
        {done && <Badge color="#059669">terminé</Badge>}
        {skipped && !done && <Badge color="#B45309">pas fait : il pourra revenir en rattrapage</Badge>}
      </div>
      <p className="text-sm">🧭 <b>Consigne :</b> {b.text}{m ? <span className="muted"> · {m.voie}</span> : null}</p>
      {b.note && <p className="rounded-lg bg-paper-soft p-2 text-xs ring-1 ring-line">↺ {b.note}</p>}
      {reprise && <p className="rounded-lg bg-amber-50 p-2 text-xs font-semibold text-amber-800 dark:bg-white/5 dark:text-amber-200">{reprise}</p>}
      {b.formalite && <p className="rounded-lg bg-amber-50 p-2 text-sm dark:bg-white/5">📌 <b>D’abord :</b> {b.formalite.text}. Le reste du bloc sert au travail prévu.</p>}
      <div onClick={start}>
        <BlockTimer sessionId={sid} pageId={`b${index}`} pageIds={[`b${index}`]} subject={subject} goal={goal} minutes={b.minutes} />
      </div>
      <div onClick={start} className="space-y-3">
        {b.kind === 'rappel' && (
          <RecallBlock day={null} minutes={b.minutes} empty={<p className="text-sm">{plan.date === firstDate(CALENDRIER) ? 'Aucun rappel dû : fais le diagnostic de calcul et de compréhension, sans cours, avec les tests du premier chapitre du jour (bloc suivant, page « Tests »).' : '✓ Aucun rappel dû aujourd’hui : reprends une erreur de ton carnet ou relis une carte du dernier chapitre.'}</p>} />
        )}
        {b.kind === 'module' && session && (
          <>
            {act.relance && m && <div className="rounded-xl border-l-4 border-brand bg-paper-soft p-3 text-sm"><b>Relance :</b> {m.relance}</div>}
            {act.carnet && <Carnet sessionId={session.id} />}
            {act.pages.map((pid) => {
              const page = pageOf(session, pid);
              if (!page) return null;
              return (
                <div key={pid}>
                  <h3 className="mb-1 mt-2 text-base font-bold">{page.title}</h3>
                  <PageBlocks session={session} page={page} />
                  {pid === 'sujet-v2' && <SelfGrid exerciseId={m!.sujetId} note="Sous 6/8 ou sans grille, une réécriture revient à J+1. Ce score ne prédit pas une note de jury." />}
                </div>
              );
            })}
            {act.pages.length === 0 && <p className="text-sm">Travail personnel selon les consignes publiées{g.settings.majeure ? ` (majeure : ${g.settings.majeure})` : ' (majeure non choisie : rien n’est présumé)'}. <a className="text-brand underline" href={CALENDRIER.sources.find((s) => s.code === 'LI')?.url} target="_blank" rel="noopener noreferrer">Consignes Sciences Po Lille</a></p>}
            {act.sujet && <ChatDiscuss session={session} prompt={m!.prompt} exerciseId={m!.sujetId} />}
            <Link className="text-xs text-brand underline" to={`/seance/${session.id}`}>Ouvrir tout le chapitre</Link>
          </>
        )}
        {blanc && <CaseView c={blanc} />}
        {(b.kind === 'web' || b.kind === 'simulation') && (
          <div className="space-y-2 text-sm">
            {src && <p><a className="font-semibold text-brand underline" href={src.url} target="_blank" rel="noopener noreferrer">{src.title} ↗</a> <span className="muted">(internet requis, ouverture sur ton action)</span></p>}
            {b.kind === 'simulation' && <p>Annales Banque disponibles en lien : {CALENDRIER.annales.filter((a) => /^B2\d$/.test(a.code)).map((a) => `${a.title}`).join(' · ')}.</p>}
            {/annale|sujet officiel|Annale/.test(b.text) && <AnnaleTracker block={b} />}
            <p className="muted text-xs">Langue des exercices : {g.settings.langue}. Respecte la durée inscrite sur le sujet si tu lances une simulation intégrale.</p>
          </div>
        )}
        {b.kind === 'lecture' && <p className="text-sm">Lis la partie prévue, puis écris une fiche : 5 idées, 3 citations exactes avec la page. Aucune citation inventée.</p>}
      </div>
      {!done && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          <Button onClick={() => finish(false)}>✓ Bloc terminé</Button>
          {!skipped && <Button variant="soft" onClick={() => finish(true)}>Pas fait aujourd’hui</Button>}
          <span className="muted self-center text-xs">Terminer un bloc ne vaut pas réussite : seuls tes résultats et tes rappels comptent.</span>
        </div>
      )}
    </Card>
  );
}

function Carnet({ sessionId }: { sessionId: string }) {
  const { progress, sessions } = useGuided();
  const failed = [...new Set(progress.attempts.filter((a) => a.exerciseId.startsWith(sessionId + '-') && a.correct === false).map((a) => a.exerciseId))];
  const notes = progress.errors.filter((e) => !e.resolved && e.exerciseId?.startsWith(sessionId)).slice(-3);
  if (!failed.length && !notes.length) return <p className="text-sm">Carnet vide pour ce chapitre : reprends sur feuille blanche le passage le plus faible de ta production (ci-dessous), sans modèle.</p>;
  return (
    <div className="rounded-xl bg-paper-soft p-3 text-sm ring-1 ring-line">
      <div className="mb-1 font-semibold">Carnet d’erreurs · à refaire sur feuille blanche</div>
      <ul className="list-disc pl-5">
        {failed.slice(0, 3).map((id) => { const f = findExercise(sessions, id); return <li key={id}>{f ? (f.ex.type === 'mcq' ? f.ex.question : f.ex.type === 'open' ? f.ex.prompt.slice(0, 160) : id) : id}</li>; })}
        {notes.map((n) => <li key={n.id}>{n.text}</li>)}
      </ul>
    </div>
  );
}

function AnnaleTracker({ block }: { block: PlanBlock }) {
  const { g, setG, today } = useGuided();
  const ep = epreuveOf(block);
  const [ref, setRef] = useState('');
  const used = g.annalesUsed.filter((a) => a.epreuve === ep);
  const dup = ref.trim() && annaleUsed(g, ep, ref);
  return (
    <div className="rounded-xl border border-line p-3">
      <div className="text-xs font-semibold">Sujet utilisé pour « {ep} » (millésime et intitulé)</div>
      <div className="mt-1 flex flex-wrap gap-2">
        <input className="input max-w-[260px]" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="ex. 2024 externe" aria-label="Sujet utilisé" />
        <Button variant="soft" disabled={!ref.trim()} onClick={() => { setG((x) => ({ ...x, annalesUsed: [...x.annalesUsed, { epreuve: ep, ref: ref.trim(), date: today }] })); setRef(''); }}>Noter</Button>
      </div>
      {dup && <p className="mt-1 text-xs font-semibold text-amber-700">Déjà traité : ce sera une reprise, pas un sujet inédit.</p>}
      {used.length > 0 && <p className="muted mt-1 text-xs">Déjà faits : {used.map((u) => `${u.ref} (${formatDateFr(u.date, { day: 'numeric', month: 'short' })})`).join(' · ')}. Prends le millésime suivant ; s’il n’en reste plus, signale une reprise.</p>}
    </div>
  );
}

/* ---------------- Vue calendrier ---------------- */

function CalendrierVue() {
  const { g, today } = useGuided();
  const weeks = new Map<string, typeof CALENDRIER.days>();
  for (const d of CALENDRIER.days) {
    const monday = addDayKey(d.date, -((new Date(d.date + 'T12:00:00Z').getUTCDay() + 6) % 7));
    if (!weeks.has(monday)) weeks.set(monday, []);
    weeks.get(monday)!.push(d);
  }
  const rest = remaining(CALENDRIER, g, today < firstDate(CALENDRIER) ? firstDate(CALENDRIER) : today);
  const gaps = contentGaps(CALENDRIER, g, today);
  const [all, setAll] = useState(false);
  const list = [...weeks.entries()].filter(([w]) => all || addDayKey(w, 6) >= today);
  return (
    <div className="space-y-4">
      <Card>
        <div className="font-bold">Capacité restante : {rest.days} jours actifs · {rest.hours} h</div>
        <p className="muted mt-1 text-xs">Capacité de travail, pas autant de cours neufs. Un démarrage tardif ne crée aucun retard : seuls les jours effectivement commencés comptent. Les dates internes sont des recommandations ; les dates officielles ne bougent jamais.</p>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold">Lacunes de contenu ({gaps.length})</summary>
          <ul className="mt-1 list-disc pl-5 text-xs">{gaps.map((x) => <li key={x}>{x}</li>)}</ul>
        </details>
      </Card>
      {list.map(([w, days]) => (
        <Card key={w}>
          <div className="mb-2 font-bold">Semaine du {formatDateFr(w, { day: 'numeric', month: 'long' })} · {[...new Set(days.map((d) => d.phase).filter((p) => p !== 'Repos'))].join(', ')}</div>
          <ul className="divide-y divide-line">
            {days.map((d) => {
              const st = g.cal[d.date];
              const p = basePlan(CALENDRIER, g, d.date);
              const n = (st?.plan || p.blocks).length;
              const doneN = st ? st.done.length : 0;
              return (
                <li key={d.date} className={cx('flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2 text-sm', d.date === today && 'rounded-lg bg-brand-soft px-2')}>
                  <span className="w-28 shrink-0 font-semibold capitalize">{formatDateFr(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  {p.reserved ? <span className="flex-1 font-semibold text-amber-700">{p.reserved}</span> : !p.blocks.length ? <span className="muted flex-1">Libre</span> : (
                    <span className="min-w-[180px] flex-1">{p.blocks.filter((b) => b.kind !== 'rappel').map((b) => `${b.key}${b.formalite ? '📌' : ''}`).join(' · ')}</span>
                  )}
                  {n > 0 && st && <Badge color={doneN === n ? '#059669' : COLOR}>{doneN}/{n}</Badge>}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      <Button variant="soft" onClick={() => setAll(!all)}>{all ? 'Masquer les semaines passées' : 'Afficher aussi les semaines passées'}</Button>
    </div>
  );
}

/* ---------------- Échéances, confirmations, convocations ---------------- */

function EcheancesVue() {
  const { g, setG, today } = useGuided();
  const dates = officialDates(CALENDRIER, g);
  const [conv, setConv] = useState({ date: '', label: '' });
  const [edit, setEdit] = useState<string | null>(null);
  const [ed, setEd] = useState({ debut: '', fin: '' });
  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-1 font-bold">Mes parcours</div>
        <p className="muted mb-2 text-xs">Rien n’est déduit : tant que tu n’as rien indiqué, le parcours reste « à confirmer ». Un parcours écarté libère ses démarches au profit des écrits prioritaires.</p>
        <ul className="divide-y divide-line text-sm">
          {PARCOURS.map((p) => (
            <li key={p.code} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>{p.label} <span className="muted text-xs">· {g.parcours[p.code] === 'oui' ? (p.code === 'B' ? 'inscrit' : 'concerné') : g.parcours[p.code] === 'non' ? 'écarté' : 'à confirmer'}</span></span>
              <ParcoursChoice code={p.code} />
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <div className="mb-1 font-bold">Dates officielles (instantané du {formatDateFr(CALENDRIER.snapshot)})</div>
        <p className="muted mb-2 text-xs">Vérifie les heures limites et ta convocation auprès de chaque organisateur. Tu peux mettre à jour une date d’après sa source ; aucune date n’est inventée.</p>
        <ul className="divide-y divide-line text-sm">
          {dates.map((d) => {
            const src = CALENDRIER.sources.find((s) => s.code === d.code);
            const past = (d.fin || d.debut || '9999') < today;
            return (
              <li key={d.label} className={cx('py-2', past && 'opacity-60')}>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <b>{d.label}</b>
                  <span className="muted">{d.debut ? (d.debut === d.fin ? formatDateFr(d.debut) : `du ${formatDateFr(d.debut, { day: 'numeric', month: 'short' })} au ${formatDateFr(d.fin!)}`) : 'à confirmer (non publié)'}</span>
                  {d.updated && <Badge color="#B45309">mise à jour manuelle</Badge>}
                  {d.optional && <span className="muted text-xs">· facultatif</span>}
                  {src && <a className="text-xs text-brand underline" href={src.url} target="_blank" rel="noopener noreferrer">source</a>}
                  <button className="text-xs underline" onClick={() => { setEdit(edit === d.label ? null : d.label); setEd({ debut: d.debut || '', fin: d.fin || '' }); }}>mettre à jour</button>
                </div>
                {edit === d.label && (
                  <div className="mt-2 flex flex-wrap items-end gap-2">
                    <label className="text-xs">Début<input type="date" className="input" value={ed.debut} onChange={(e) => setEd({ ...ed, debut: e.target.value })} /></label>
                    <label className="text-xs">Fin<input type="date" className="input" value={ed.fin} onChange={(e) => setEd({ ...ed, fin: e.target.value })} /></label>
                    <Button variant="soft" onClick={() => { setG((x) => ({ ...x, dateOverrides: { ...x.dateOverrides, [d.label]: { debut: ed.debut || null, fin: ed.fin || ed.debut || null, at: Date.now() } } })); setEdit(null); }}>Enregistrer d’après la source</Button>
                    {d.updated && <button className="text-xs underline" onClick={() => { setG((x) => { const o = { ...x.dateOverrides }; delete o[d.label]; return { ...x, dateOverrides: o }; }); setEdit(null); }}>Revenir au fichier</button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <Card>
        <div className="mb-1 font-bold">Mes convocations</div>
        <p className="muted mb-2 text-xs">Un jour de convocation est réservé : aucune séance n’y est ajoutée. À partir du 21 juin, ajoute seulement les jours où tu es réellement convoqué à l’INET.</p>
        <ul className="mb-2 space-y-1 text-sm">
          {g.convocations.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2"><span><b className="capitalize">{formatDateFr(c.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b> · {c.label}</span><button className="text-xs underline" onClick={() => setG((x) => ({ ...x, convocations: x.convocations.filter((y) => y.id !== c.id) }))}>retirer</button></li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end gap-2">
          <input type="date" className="input max-w-[180px]" value={conv.date} onChange={(e) => setConv({ ...conv, date: e.target.value })} aria-label="Date de convocation" />
          <input className="input max-w-[260px]" value={conv.label} onChange={(e) => setConv({ ...conv, label: e.target.value })} placeholder="ex. Écrit INET, épreuve 1" aria-label="Intitulé de la convocation" />
          <Button variant="soft" disabled={!conv.date || !conv.label.trim()} onClick={() => { setG((x) => ({ ...x, convocations: [...x.convocations, { id: `c${Date.now()}`, date: conv.date, label: conv.label.trim() }].sort((a, b) => a.date.localeCompare(b.date)) })); setConv({ date: '', label: '' }); }}>Ajouter</Button>
        </div>
      </Card>
      <Card>
        <div className="mb-1 font-bold">Sciences Po Lyon · ouvrage et date</div>
        <p className="muted mb-2 text-xs">Non publiés dans le fichier. Quand Lyon publie la date de l’épreuve et l’ouvrage, saisis-les : une lecture est répartie sur les jours actifs avant l’épreuve, à la place d’un bloc secondaire par jour (arbitrage affiché).</p>
        <div className="flex flex-wrap items-end gap-2">
          <input type="date" className="input max-w-[180px]" value={g.lyon.date || ''} onChange={(e) => setG((x) => ({ ...x, lyon: { ...x.lyon, date: e.target.value || null } }))} aria-label="Date de l’épreuve de Lyon" />
          <input className="input max-w-[320px]" value={g.lyon.livre} onChange={(e) => setG((x) => ({ ...x, lyon: { ...x.lyon, livre: e.target.value } }))} placeholder="Titre de l’ouvrage officiel" aria-label="Ouvrage de Lyon" />
        </div>
      </Card>
      <Card>
        <div className="mb-1 font-bold">Langue et majeure</div>
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label>Langue des exercices<select className="input" value={g.settings.langue} onChange={(e) => setG((x) => ({ ...x, settings: { ...x.settings, langue: e.target.value } }))}>{['anglais', 'espagnol', 'allemand', 'italien', 'autre'].map((l) => <option key={l}>{l}</option>)}</select></label>
          <label>Majeure (Lille, Aix)<input className="input" value={g.settings.majeure} onChange={(e) => setG((x) => ({ ...x, settings: { ...x.settings, majeure: e.target.value } }))} placeholder="non choisie" /></label>
        </div>
        <p className="muted mt-1 text-xs">Anglais par défaut pour les exercices. Rien n’est présumé sur ta majeure ni ta langue d’inscription.</p>
      </Card>
    </div>
  );
}

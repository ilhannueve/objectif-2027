import React, { useState } from 'react';
import type { Exercise } from '../core/schema';
import { grade, normalize, parseFill, seededShuffle, type GradeResult } from '../core/grading';
import { useStore } from '../state/store';
import { useExerciseHost } from './context';
import { AskTeacherButton } from '../components/AskTeacher';
import { Rich, inline } from '../components/Rich';
import { Button, cx } from '../components/ui';
import { uid } from '../core/uid';

const TYPE_LABEL: Record<Exercise['type'], string> = {
  mcq: 'QCM',
  truefalse: 'Vrai ou faux',
  fill: 'Texte à trous',
  match: 'À relier',
  order: 'Classement',
  numeric: 'Calcul',
  open: 'Réponse rédigée',
  flashcard: 'Carte de mémorisation',
};

const OPEN_LABEL: Record<string, string> = {
  question: 'Question ouverte',
  dissertation: 'Dissertation',
  'note-synthese': 'Note de synthèse',
  'note-operationnelle': 'Note opérationnelle',
  simulation: 'Simulation professionnelle',
  'analyse-document': 'Analyse de document',
  oral: 'Préparation orale',
};

export function ExerciseCard({ exercise, index }: { exercise: Exercise; index?: number }) {
  const host = useExerciseHost();
  const { progress, recordAttempt, update } = useStore();
  // Dernière tentative connue à l'ouverture (pour réafficher la correction à la reprise)
  const [previous] = useState(() => {
    if (host.fresh) return undefined;
    const list = progress.attempts.filter((a) => a.exerciseId === exercise.id && a.context === host.context);
    return list[list.length - 1];
  });

  const [answer, setAnswer] = useState<unknown>(previous?.answer ?? initialAnswer(exercise));
  const [result, setResult] = useState<GradeResult | null>(previous ? { correct: previous.correct, score: previous.score, details: grade(exercise, previous.answer).details } : null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const submitted = result !== null;
  const showCorrection = submitted && (!host.deferred || host.revealed);

  const submit = (ans = answer) => {
    const r = grade(exercise, ans);
    setResult(r);
    recordAttempt({
      exerciseId: exercise.id,
      sessionId: host.session?.id ?? null,
      pageId: host.page?.id ?? null,
      subject: host.session?.subject ?? null,
      notions: exercise.notions,
      type: exercise.type,
      answer: ans,
      correct: r.correct,
      score: r.score,
      context: host.context,
    });
  };

  const retry = () => {
    setResult(null);
    setAnswer(initialAnswer(exercise));
  };

  const label = exercise.type === 'open' ? OPEN_LABEL[exercise.kind] : TYPE_LABEL[exercise.type];
  const border = !showCorrection || result?.correct === null ? 'border-slate-200 dark:border-white/10' : result?.correct ? 'border-emerald-400' : result && (result.score ?? 0) > 0 ? 'border-amber-400' : 'border-rose-400';

  return (
    <div className={cx('my-5 rounded-2xl border-2 bg-white p-4 shadow-card dark:bg-white/[.04] sm:p-5', border)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
          <span className="rounded-md bg-slate-100 px-2 py-1 dark:bg-white/10">{label}</span>
          {index !== undefined && <span>Exercice {index}</span>}
          <span aria-label={`Difficulté ${exercise.difficulty} sur 3`}>{'●'.repeat(exercise.difficulty)}{'○'.repeat(3 - exercise.difficulty)}</span>
        </div>
        <span className="flex items-center gap-2 text-xs text-ink-soft dark:text-slate-400">
          {previous && !host.deferred && !submitted && <span>Déjà tenté</span>}
          {showCorrection && result?.score !== null && result?.score !== undefined ? (
            <span className={cx('rounded-md px-2 py-0.5 font-bold', result.correct ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200')}>
              {(Math.round(result.score * exercise.points * 100) / 100).toLocaleString('fr-FR')} / {exercise.points} pt
            </span>
          ) : exercise.type !== 'open' && exercise.type !== 'flashcard' ? <span>{exercise.points} pt</span> : null}
        </span>
      </div>

      <Body exercise={exercise} answer={answer} setAnswer={setAnswer} submitted={submitted} showCorrection={showCorrection} result={result} submit={submit} />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!submitted && exercise.type !== 'flashcard' && exercise.type !== 'truefalse' && (
          <Button onClick={() => submit()} disabled={!canSubmit(exercise, answer)}>
            {exercise.type === 'open' ? 'Enregistrer ma réponse' : 'Valider'}
          </Button>
        )}
        {submitted && host.deferred && !host.revealed && <span className="text-sm font-medium text-ink-soft">✓ Réponse enregistrée — correction à la fin de l’examen</span>}
        {showCorrection && (
          <Button variant="soft" onClick={retry}>
            ↺ Refaire
          </Button>
        )}
        <AskTeacherButton session={host.session} page={host.page} exercise={exercise} answer={submitted ? answer : undefined} correct={result?.correct} compact />
        {showCorrection && result?.correct === false && !noteSaved && (
          <button className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" onClick={() => setNoteOpen((v) => !v)}>
            ✎ Noter dans le carnet d’erreurs
          </button>
        )}
      </div>

      {noteOpen && !noteSaved && (
        <div className="mt-3 space-y-2">
          <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Pourquoi me suis-je trompé ? Que retenir ?" />
          <Button
            variant="soft"
            onClick={() => {
              update((p) => ({
                ...p,
                errors: [...p.errors, { id: uid('e'), at: Date.now(), exerciseId: exercise.id, subject: host.session?.subject ?? null, notions: exercise.notions, text: note || '(sans commentaire)', resolved: false }],
              }));
              setNoteSaved(true);
              setNoteOpen(false);
            }}
          >
            Enregistrer la note
          </Button>
        </div>
      )}
      {noteSaved && <p className="mt-2 text-xs text-emerald-600">Note ajoutée au carnet d’erreurs.</p>}
    </div>
  );
}

function initialAnswer(ex: Exercise): unknown {
  switch (ex.type) {
    case 'mcq': return [];
    case 'fill': return parseFill(ex.text).blanks.map(() => '');
    case 'match': return ex.pairs.map(() => null);
    case 'order': return seededShuffle(ex.items, ex.id);
    case 'open': {
      try {
        return localStorage.getItem(`o27:draft:${ex.id}`) || '';
      } catch {
        return '';
      }
    }
    default: return null;
  }
}

function canSubmit(ex: Exercise, a: unknown): boolean {
  switch (ex.type) {
    case 'mcq': return (a as number[]).length > 0;
    case 'fill': return (a as string[]).some((x) => x.trim());
    case 'match': return (a as (number | null)[]).every((x) => x !== null);
    case 'numeric': return a !== null && String(a).trim() !== '';
    case 'open': return String(a || '').trim().length > 0;
    default: return true;
  }
}

interface BodyProps {
  exercise: Exercise;
  answer: unknown;
  setAnswer: (a: unknown) => void;
  submitted: boolean;
  showCorrection: boolean;
  result: GradeResult | null;
  submit: (a?: unknown) => void;
}

function Explanation({ children, ok }: { children: React.ReactNode; ok: boolean | null | undefined }) {
  return (
    <div className={cx('mt-4 rounded-xl p-3.5 text-sm leading-relaxed', ok ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-500/10 dark:text-emerald-100' : ok === false ? 'bg-rose-50 text-rose-950 dark:bg-rose-500/10 dark:text-rose-100' : 'bg-slate-100 dark:bg-white/5')}>
      {children}
    </div>
  );
}

function Verdict({ r }: { r: GradeResult | null }) {
  if (!r || r.correct === null) return null;
  if (r.correct) return <div className="mb-1 font-bold">✅ Bonne réponse</div>;
  if ((r.score ?? 0) > 0) return <div className="mb-1 font-bold">🟡 Partiellement juste ({Math.round((r.score ?? 0) * 100)} %)</div>;
  return <div className="mb-1 font-bold">❌ Pas tout à fait</div>;
}

function Body({ exercise: ex, answer, setAnswer, submitted, showCorrection, result, submit }: BodyProps) {
  switch (ex.type) {
    case 'mcq': {
      const chosen = answer as number[];
      return (
        <div>
          <div className="mb-3 font-semibold leading-snug"><Rich text={ex.question} /></div>
          {ex.multiple && <div className="mb-2 text-xs text-ink-soft">Plusieurs réponses possibles.</div>}
          <div className="grid gap-2">
            {ex.options.map((o, i) => {
              const sel = chosen.includes(i);
              const good = ex.correct.includes(i);
              return (
                <button
                  key={i}
                  disabled={submitted}
                  onClick={() => setAnswer(ex.multiple ? (sel ? chosen.filter((x) => x !== i) : [...chosen, i]) : [i])}
                  className={cx(
                    'flex min-h-[48px] items-start gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-[0.95em] transition',
                    !showCorrection && sel && 'border-eco bg-eco/10',
                    !showCorrection && !sel && 'border-slate-200 hover:border-slate-300 dark:border-white/10',
                    showCorrection && good && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
                    showCorrection && sel && !good && 'border-rose-500 bg-rose-50 dark:bg-rose-500/10',
                    showCorrection && !sel && !good && 'border-slate-200 opacity-60 dark:border-white/10',
                  )}
                >
                  <span className={cx('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 text-xs font-bold', ex.multiple ? 'rounded-md' : 'rounded-full', sel ? 'border-eco bg-eco text-white' : 'border-slate-300 dark:border-white/30')}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{inline(o)}</span>
                </button>
              );
            })}
          </div>
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    }
    case 'truefalse': {
      return (
        <div>
          <div className="mb-3 font-semibold leading-snug"><Rich text={ex.statement} /></div>
          <div className="flex gap-2">
            {[true, false].map((v) => (
              <button
                key={String(v)}
                disabled={submitted}
                onClick={() => {
                  setAnswer(v);
                  submit(v);
                }}
                className={cx(
                  'min-h-[48px] flex-1 rounded-xl border-2 px-4 font-semibold transition',
                  !submitted && 'border-slate-200 hover:border-eco dark:border-white/10',
                  submitted && answer === v && (!showCorrection ? 'border-eco bg-eco/10' : ex.answer === v ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' : 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'),
                  submitted && answer !== v && (showCorrection && ex.answer === v ? 'border-emerald-500' : 'border-slate-200 opacity-50 dark:border-white/10'),
                )}
              >
                {v ? 'Vrai' : 'Faux'}
              </button>
            ))}
          </div>
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              <div className="mb-1">Réponse : <strong>{ex.answer ? 'Vrai' : 'Faux'}</strong></div>
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    }
    case 'fill': {
      const { parts, blanks } = parseFill(ex.text);
      const vals = answer as string[];
      return (
        <div>
          {ex.instructions && <div className="mb-2 font-semibold">{ex.instructions}</div>}
          <div className="leading-[2.6]">
            {parts.map((p, i) => (
              <React.Fragment key={i}>
                {inline(p)}
                {i < blanks.length && (
                  <span className="inline-flex flex-col align-middle">
                    <input
                      aria-label={`Trou ${i + 1}`}
                      value={vals[i] || ''}
                      disabled={submitted}
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      onChange={(e) => setAnswer(vals.map((v, j) => (j === i ? e.target.value : v)))}
                      className={cx(
                        'mx-1 w-36 rounded-lg border-2 bg-transparent px-2 py-1 text-center text-[0.95em] leading-normal outline-none focus:border-brand',
                        showCorrection ? (result?.details?.[i] ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-300 dark:border-white/20',
                      )}
                    />
                    {showCorrection && !result?.details?.[i] && <span className="text-center text-xs font-semibold leading-tight text-emerald-700 dark:text-emerald-300">{blanks[i][0]}</span>}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
          {!submitted && blanks.length > 1 && (
            <div className="mt-3 rounded-xl bg-paper-soft p-3 ring-1 ring-line dark:bg-white/5 dark:ring-white/10">
              <div className="muted mb-2 text-xs">Banque de mots : touchez un mot pour remplir le premier trou vide (ou tapez directement).</div>
              <div className="flex flex-wrap gap-2">
                {seededShuffle(blanks.map((b, k) => ({ w: b[0], k })), ex.id + 'w').map(({ w, k }) => {
                  const used = vals.some((v) => normalize(v) === normalize(w));
                  return (
                    <button key={k} type="button" disabled={used}
                      onClick={() => { const e = vals.findIndex((v) => !v.trim()); if (e >= 0) setAnswer(vals.map((v, x) => (x === e ? w : v))); }}
                      className={cx('rounded-full border px-3 py-1.5 text-sm font-medium transition', used ? 'border-line text-slate-300 line-through' : 'border-brand/30 bg-white text-brand-deep hover:bg-brand-soft')}>
                      {w}
                    </button>
                  );
                })}
                {vals.some((v) => v.trim()) && <button type="button" className="muted px-2 text-xs underline" onClick={() => setAnswer(vals.map(() => ''))}>Tout effacer</button>}
              </div>
            </div>
          )}
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    }
    case 'match':
      return (
        <div>
          <MatchBoard ex={ex} vals={answer as (number | null)[]} setAnswer={setAnswer} submitted={submitted} showCorrection={showCorrection} details={result?.details} />
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    case 'order': {
      const list = answer as string[];
      const move = (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= list.length) return;
        const n = list.slice();
        [n[i], n[j]] = [n[j], n[i]];
        setAnswer(n);
      };
      return (
        <div>
          <div className="mb-3 font-semibold">{ex.instructions}</div>
          <ol className="space-y-2">
            {list.map((it, i) => (
              <li key={it} className={cx('flex items-center gap-2 rounded-xl border-2 p-2', showCorrection ? (result?.details?.[i] ? 'border-emerald-400' : 'border-rose-400') : 'border-slate-200 dark:border-white/10')}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold dark:bg-white/10">{i + 1}</span>
                <span className="flex-1">{inline(it)}</span>
                {!submitted && (
                  <span className="flex gap-1">
                    <button aria-label="Monter" className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-white/10" onClick={() => move(i, -1)}>↑</button>
                    <button aria-label="Descendre" className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-white/10" onClick={() => move(i, 1)}>↓</button>
                  </span>
                )}
              </li>
            ))}
          </ol>
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              {!result?.correct && (
                <div className="mb-2">
                  Ordre attendu : {ex.items.map((x, i) => <span key={i}>{i > 0 && ' → '}{inline(x)}</span>)}
                </div>
              )}
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    }
    case 'numeric': {
      return (
        <div>
          <div className="mb-3 font-semibold leading-snug"><Rich text={ex.question} /></div>
          <div className="flex items-center gap-2">
            <input
              inputMode="decimal"
              disabled={submitted}
              value={(answer as string) ?? ''}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && canSubmit(ex, answer) && submit()}
              placeholder="Votre réponse"
              className="input !w-44 text-lg"
            />
            {ex.unit && <span className="font-semibold text-ink-soft">{ex.unit}</span>}
          </div>
          {showCorrection && (
            <Explanation ok={result?.correct}>
              <Verdict r={result} />
              <div className="mb-1">Réponse attendue : <strong>{ex.answer.toLocaleString('fr-FR')}{ex.unit ? ' ' + ex.unit : ''}</strong>{ex.tolerance > 0 && ` (à ±${ex.tolerance.toLocaleString('fr-FR')} près)`}</div>
              <Rich text={ex.explanation} />
            </Explanation>
          )}
        </div>
      );
    }
    case 'open': {
      const val = String(answer ?? '');
      const words = val.trim() ? val.trim().split(/\s+/).length : 0;
      return (
        <div>
          <div className="mb-2 font-semibold leading-snug"><Rich text={ex.prompt} /></div>
          {ex.document && (
            <div className="mb-3 rounded-xl border-l-4 border-cg bg-amber-50/60 p-3 text-sm dark:bg-white/5">
              <div className="mb-1 text-xs font-bold uppercase tracking-wide text-ink-soft">Document</div>
              <Rich text={ex.document} />
            </div>
          )}
          {ex.guidance && !submitted && (
            <details className="mb-3 rounded-xl bg-slate-100 p-3 text-sm dark:bg-white/5">
              <summary className="cursor-pointer font-semibold">💡 Conseils de méthode</summary>
              <div className="mt-2"><Rich text={ex.guidance} /></div>
            </details>
          )}
          <textarea
            className="input min-h-[160px] font-serif text-[1.02em] leading-relaxed"
            value={val}
            disabled={submitted}
            onChange={(e) => {
              setAnswer(e.target.value);
              try {
                localStorage.setItem(`o27:draft:${ex.id}`, e.target.value);
              } catch {
                /* ignore */
              }
            }}
            placeholder="Rédigez votre réponse ici (le texte exact est enregistré sur l’iPad)…"
          />
          <div className="mt-1 text-xs text-ink-soft">{words} mot{words > 1 ? 's' : ''}{ex.expectedMinutes ? ` · temps conseillé : ${ex.expectedMinutes} min` : ''}</div>
          {submitted && (
            <Explanation ok={null}>
              <div className="mb-2 font-bold">📝 Réponse enregistrée</div>
              <p className="mb-2">L’application ne note pas automatiquement les réponses rédigées : faites-la corriger par votre professeur (bouton « Demander à mon professeur » ou « Faire analyser ma séance »).</p>
              {ex.modelAnswer && (
                <details open>
                  <summary className="cursor-pointer font-semibold">Éléments de corrigé (à comparer avec votre réponse)</summary>
                  <div className="mt-2"><Rich text={ex.modelAnswer} /></div>
                </details>
              )}
            </Explanation>
          )}
        </div>
      );
    }
    case 'flashcard': {
      return <Flashcard ex={ex} submitted={submitted} answer={answer} onRate={(v) => { setAnswer(v); submit(v); }} />;
    }
  }
}

function Flashcard({ ex, submitted, answer, onRate }: { ex: Extract<Exercise, { type: 'flashcard' }>; submitted: boolean; answer: unknown; onRate: (v: string) => void }) {
  const [flipped, setFlipped] = useState(submitted);
  return (
    <div>
      <button onClick={() => setFlipped((f) => !f)} className="flip-card block w-full text-left" aria-label="Retourner la carte">
        <div className={cx('flip-inner min-h-[150px]', flipped && 'is-flipped')}>
          <div className="flip-face flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-5 text-center text-lg font-semibold dark:from-white/5 dark:to-white/10">
            <div><Rich text={ex.front} /><div className="mt-3 text-xs font-normal text-ink-soft">Touchez pour retourner</div></div>
          </div>
          <div className="flip-face flip-back flex items-center justify-center rounded-xl bg-gradient-to-br from-eco/10 to-coll/10 p-5 text-center">
            <div><Rich text={ex.back} /></div>
          </div>
        </div>
      </button>
      {flipped && !submitted && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="soft" onClick={() => onRate('pas-su')}>😕 Pas su</Button>
          <Button variant="soft" onClick={() => onRate('hesitant')}>🤔 Hésitant</Button>
          <Button variant="soft" onClick={() => onRate('su')}>😀 Su</Button>
        </div>
      )}
      {submitted && <div className="mt-2 text-sm text-ink-soft">Auto-évaluation : {answer === 'su' ? 'su' : answer === 'hesitant' ? 'hésitant' : 'pas su'}</div>}
    </div>
  );
}

const LINK_COLORS = ['#2F5BEA', '#0E9F8E', '#D9822B', '#C2417A', '#7C4DDB', '#3B8C3B', '#B5462F', '#1D7FB8'];

/** Associations « à relier » : touchez un élément à gauche, puis sa correspondance à droite. */
function MatchBoard({ ex, vals, setAnswer, submitted, showCorrection, details }: { ex: Extract<Exercise, { type: 'match' }>; vals: (number | null)[]; setAnswer: (a: unknown) => void; submitted: boolean; showCorrection: boolean; details?: boolean[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const rights = seededShuffle(ex.pairs.map((_, i) => i), ex.id + 'r');
  const leftOf = (r: number) => vals.findIndex((v) => v === r);
  const colorOf = (left: number) => LINK_COLORS[left % LINK_COLORS.length];
  const tapLeft = (i: number) => {
    if (submitted) return;
    if (vals[i] !== null && sel !== i) { setAnswer(vals.map((v, j) => (j === i ? null : v))); setSel(i); return; }
    setSel(sel === i ? null : i);
  };
  const tapRight = (r: number) => {
    if (submitted) return;
    const owner = leftOf(r);
    if (sel === null) { if (owner >= 0) setAnswer(vals.map((v, j) => (j === owner ? null : v))); return; }
    setAnswer(vals.map((v, j) => (j === sel ? r : j === owner ? null : v)));
    setSel(null);
  };
  const linked = vals.filter((v) => v !== null).length;
  return (
    <div>
      <div className="mb-1 font-semibold">{ex.instructions || 'Reliez chaque élément à sa correspondance.'}</div>
      <div className="muted mb-3 text-xs">Touchez un élément à gauche, puis sa réponse à droite · {linked}/{ex.pairs.length} reliés{!submitted && linked > 0 ? ' · touchez un lien pour le défaire' : ''}</div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {ex.pairs.map((p, i) => {
            const on = vals[i] !== null;
            const ok = details?.[i];
            return (
              <button key={i} type="button" onClick={() => tapLeft(i)} disabled={submitted}
                className={cx('flex min-h-[52px] w-full items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-left text-sm font-medium transition dark:bg-white/5',
                  showCorrection ? (ok ? 'border-emerald-400 bg-emerald-50' : 'border-rose-400 bg-rose-50') : sel === i ? 'border-brand ring-4 ring-brand/15' : on ? 'border-transparent' : 'border-line hover:border-brand/50')}
                style={!showCorrection && on ? { borderColor: colorOf(i), background: colorOf(i) + '12' } : undefined}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: on || sel === i ? colorOf(i) : '#CBD5E1' }}>{i + 1}</span>
                <span>{inline(p.left)}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {rights.map((r) => {
            const owner = leftOf(r);
            return (
              <button key={r} type="button" onClick={() => tapRight(r)} disabled={submitted}
                className={cx('flex min-h-[52px] w-full items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-left text-sm transition dark:bg-white/5', owner >= 0 ? 'border-transparent' : sel !== null ? 'border-dashed border-brand/60' : 'border-line')}
                style={owner >= 0 ? { borderColor: colorOf(owner), background: colorOf(owner) + '12' } : undefined}>
                {owner >= 0 && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: colorOf(owner) }}>{owner + 1}</span>}
                <span>{inline(ex.pairs[r].right)}</span>
              </button>
            );
          })}
        </div>
      </div>
      {showCorrection && details?.some((d) => !d) && (
        <div className="mt-3 space-y-1 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-400/10 dark:text-emerald-100">
          <div className="font-semibold">Bonnes associations :</div>
          {ex.pairs.map((p, i) => !details[i] && <div key={i}>{i + 1}. {inline(p.left)} → {inline(p.right)}</div>)}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { Button, Card, Empty, SectionTitle, Badge } from '../components/ui';
import { ExerciseCard } from '../exercises/Exercise';
import { ExerciseHostCtx } from '../exercises/context';
import type { Exercise, Session } from '../core/schema';
import { afterReview, emptyNotion, isDue, LEVEL_LABELS, INTERVALS } from '../core/srs';
import { notionName } from '../content';
import { formatDateFr, startOfDay } from '../core/dates';
import { seededShuffle } from '../core/grading';

interface Item { exercise: Exercise; session: Session }

export function Revisions() {
  const { progress, sessions, now, update } = useStore();
  const [active, setActive] = useState<string | null>(null);
  const [startAt, setStartAt] = useState(0);

  const bank = useMemo(() => {
    const m = new Map<string, Item[]>();
    for (const s of sessions)
      for (const p of s.pages)
        for (const b of p.blocks)
          if (b.type === 'exercise' && b.exercise.type !== 'open')
            for (const n of b.exercise.notions) m.set(n, [...(m.get(n) || []), { exercise: b.exercise, session: s }]);
    return m;
  }, [sessions]);

  const notions = Object.values(progress.notions).filter((n) => n.consulted);
  const due = notions.filter((n) => isDue(n, now)).sort((a, b) => (a.nextReview || 0) - (b.nextReview || 0));
  const upcoming = notions.filter((n) => !isDue(n, now) && n.nextReview).sort((a, b) => (a.nextReview || 0) - (b.nextReview || 0));
  const flashcards = useMemo(() => {
    const out: Item[] = [];
    for (const s of sessions) if (progress.sessions[s.id]?.status === 'terminee' || progress.sessions[s.id]?.status === 'en-cours')
      for (const p of s.pages) for (const b of p.blocks) if (b.type === 'exercise' && b.exercise.type === 'flashcard') out.push({ exercise: b.exercise, session: s });
    return seededShuffle(out, startOfDay(now).toString()).slice(0, 12);
  }, [sessions, progress.sessions, now]);

  if (active) {
    const items = seededShuffle(bank.get(active) || [], active + startAt).slice(0, 6);
    const done = progress.attempts.filter((a) => a.context === 'revision' && a.at >= startAt && items.some((i) => i.exercise.id === a.exerciseId));
    const latest = new Map(done.map((a) => [a.exerciseId, a]));
    const graded = [...latest.values()].filter((a) => a.score !== null);
    const score = graded.length ? graded.reduce((s, a) => s + (a.score || 0), 0) / graded.length : null;
    return (
      <div className="space-y-4 pb-8 pt-2">
        <button className="text-sm font-semibold text-eco" onClick={() => setActive(null)}>← Toutes les révisions</button>
        <h1 className="h1">Révision : {notionName(active)}</h1>
        <p className="muted text-sm">Répondez sans regarder le cours. Le résultat ajuste la prochaine révision (J+1 → J+30).</p>
        {items.length === 0 && <Empty>Aucun exercice disponible pour cette notion. Auto-évaluez-vous ci-dessous ou demandez des exercices à ChatGPT.</Empty>}
        <ExerciseHostCtx.Provider value={{ context: 'revision', deferred: false, revealed: true, fresh: true }}>
          {items.map((it) => (
            <ExerciseCard key={it.exercise.id + startAt} exercise={it.exercise} />
          ))}
        </ExerciseHostCtx.Provider>
        <Card>
          <div className="mb-2 font-bold">Valider la révision</div>
          <p className="muted mb-3 text-sm">{score === null ? 'Aucun exercice corrigé pour l’instant : indiquez votre niveau.' : `Score : ${Math.round(score * 100)} % sur ${graded.length} exercice(s).`}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[0, 1, 2, 3].map((l) => (
              <Button
                key={l}
                variant="soft"
                onClick={() => {
                  update((p) => ({ ...p, notions: { ...p.notions, [active]: afterReview(p.notions[active] || emptyNotion(active), score ?? l / 3, Date.now(), l) } }));
                  setActive(null);
                }}
              >
                {l} · {LEVEL_LABELS[l]}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Révisions espacées</h1>
        <p className="muted mt-1">Rythme : {INTERVALS.map((i) => `J+${i}`).join(', ')}, adapté à vos résultats. Une révision ratée revient à J+1, sans pénalité.</p>
      </header>

      <section>
        <SectionTitle>À réviser aujourd’hui ({due.length})</SectionTitle>
        {due.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {due.map((n) => (
              <Card key={n.notionId} className="!p-4">
                <div className="font-semibold">{notionName(n.notionId)}</div>
                <div className="muted mb-3 text-xs">Niveau {n.level} · étape J+{INTERVALS[Math.min(n.reviewStage, INTERVALS.length - 1)]} · {(bank.get(n.notionId) || []).length} exercice(s)</div>
                <Button onClick={() => { setActive(n.notionId); setStartAt(Date.now()); }}>Réviser</Button>
              </Card>
            ))}
          </div>
        ) : (
          <Empty>Rien à réviser aujourd’hui. Les notions apparaissent ici après chaque séance terminée.</Empty>
        )}
      </section>

      <section>
        <SectionTitle>Cartes de mémorisation</SectionTitle>
        {flashcards.length ? (
          <ExerciseHostCtx.Provider value={{ context: 'revision', deferred: false, revealed: true }}>
            <div className="grid gap-x-4 md:grid-cols-2">
              {flashcards.map((f) => (
                <ExerciseCard key={f.exercise.id} exercise={f.exercise} />
              ))}
            </div>
          </ExerciseHostCtx.Provider>
        ) : (
          <Empty>Les cartes des séances commencées apparaîtront ici.</Empty>
        )}
      </section>

      <section>
        <SectionTitle>Prochaines révisions</SectionTitle>
        {upcoming.length ? (
          <Card className="!p-2">
            {upcoming.slice(0, 20).map((n) => (
              <div key={n.notionId} className="flex items-center justify-between gap-3 border-b border-slate-100 p-3 last:border-0 dark:border-white/5">
                <span className="text-sm font-medium">{notionName(n.notionId)}</span>
                <span className="flex items-center gap-2">
                  <Badge color="#8E7CC3">niv. {n.level}</Badge>
                  <span className="muted text-xs">{formatDateFr(n.nextReview!, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <button className="text-xs font-semibold text-eco" onClick={() => { setActive(n.notionId); setStartAt(Date.now()); }}>Réviser maintenant</button>
                </span>
              </div>
            ))}
          </Card>
        ) : (
          <Empty>Aucune révision programmée pour l’instant.</Empty>
        )}
      </section>
    </div>
  );
}

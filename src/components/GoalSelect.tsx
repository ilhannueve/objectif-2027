import { useStore } from '../state/store';
import { TRACK_LABELS } from '../core/goals';
import type { Goal } from '../core/schema';

export function GoalSelect({ value, onChange, className, includeNone = true }: { value: string | null | undefined; onChange: (v: string | null) => void; className?: string; includeNone?: boolean }) {
  const { progress } = useStore();
  const groups = new Map<Goal['track'], Goal[]>();
  for (const g of progress.goals) groups.set(g.track, [...(groups.get(g.track) || []), g]);
  return (
    <select className={className ?? 'input !py-2 !text-sm'} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} aria-label="Objectif imputé">
      {includeNone && <option value="">— Sans objectif —</option>}
      {[...groups.entries()].map(([t, gs]) => (
        <optgroup key={t} label={TRACK_LABELS[t]}>
          {gs.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

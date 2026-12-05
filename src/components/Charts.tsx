
const PALETTE = ['#5189D5', '#D77878', '#4CAAA8', '#E6A14E', '#9673CE', '#50A88A'];

export function SimpleChart({ chart, labels, series, unit, height = 220 }: { chart: 'bar' | 'line'; labels: string[]; series: { name: string; data: number[] }[]; unit?: string; height?: number }) {
  const W = 640;
  const H = height;
  const pad = { l: 44, r: 12, t: 14, b: 34 };
  const all = series.flatMap((s) => s.data);
  const max = Math.max(0, ...all);
  const min = Math.min(0, ...all);
  const span = max - min || 1;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - (v - min) / span);
  const n = labels.length;
  const bw = (W - pad.l - pad.r) / n;
  const ticks = 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img">
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const v = min + (span * i) / ticks;
        return (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.1} />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity={0.6}>
              {fmt(v)}
            </text>
          </g>
        );
      })}
      {min < 0 && <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="currentColor" strokeOpacity={0.4} />}
      {labels.map((l, i) => (
        <text key={i} x={pad.l + bw * i + bw / 2} y={H - 12} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity={0.7}>
          {l}
        </text>
      ))}
      {chart === 'bar' &&
        series.map((s, si) =>
          s.data.map((v, i) => {
            const w = (bw * 0.7) / series.length;
            const x = pad.l + bw * i + bw * 0.15 + w * si;
            const y0 = y(Math.max(0, v));
            const h = Math.abs(y(v) - y(0));
            return (
              <g key={`${si}-${i}`}>
                <rect x={x} y={y0} width={w - 2} height={Math.max(1, h)} rx={4} fill={PALETTE[si % PALETTE.length]} />
                {series.length === 1 && n <= 12 && (
                  <text x={x + w / 2 - 1} y={v >= 0 ? y0 - 4 : y0 + h + 12} textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity={0.8}>
                    {fmt(v)}
                  </text>
                )}
              </g>
            );
          }),
        )}
      {chart === 'line' &&
        series.map((s, si) => (
          <g key={si}>
            <polyline fill="none" stroke={PALETTE[si % PALETTE.length]} strokeWidth={2.5} points={s.data.map((v, i) => `${pad.l + bw * i + bw / 2},${y(v)}`).join(' ')} />
            {s.data.map((v, i) => (
              <circle key={i} cx={pad.l + bw * i + bw / 2} cy={y(v)} r={3.5} fill={PALETTE[si % PALETTE.length]} />
            ))}
          </g>
        ))}
      {unit && (
        <text x={pad.l} y={10} fontSize="10" fill="currentColor" fillOpacity={0.6}>
          {unit}
        </text>
      )}
    </svg>
  );
}

function fmt(v: number) {
  if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString('fr-FR');
  return (Math.round(v * 10) / 10).toLocaleString('fr-FR');
}

export function Legend({ series }: { series: { name: string }[] }) {
  if (series.length < 2) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-3 text-xs">
      {series.map((s, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} /> {s.name}
        </span>
      ))}
    </div>
  );
}

/** Barres horizontales simples (statistiques). */
export function HBars({ rows, max, unit = '' }: { rows: { label: string; value: number; color: string; sub?: string }[]; max?: number; unit?: string }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-2.5">
      {rows.map((r, i) => (
        <div key={i}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium">{r.label}</span>
            <span className="text-ink-soft dark:text-slate-400">{r.sub ?? `${r.value}${unit}`}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (r.value / m) * 100)}%`, background: r.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DayBars({ days }: { days: { label: string; minutes: number; planned: number; today?: boolean }[] }) {
  const max = Math.max(30, ...days.map((d) => Math.max(d.minutes, d.planned)));
  return (
    <div className="flex h-40 items-end gap-2">
      {days.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div className="text-[10px] text-ink-soft dark:text-slate-400">{d.minutes ? Math.round(d.minutes) : ''}</div>
          <div className="relative w-full flex-1">
            {d.planned > 0 && <div className="absolute bottom-0 w-full rounded-lg border-2 border-dashed border-slate-300 dark:border-white/20" style={{ height: `${(d.planned / max) * 100}%` }} />}
            <div className="absolute bottom-0 w-full rounded-lg bg-gradient-to-t from-eco to-[#7fb0ee]" style={{ height: `${(d.minutes / max) * 100}%` }} />
          </div>
          <div className={`text-xs ${d.today ? 'font-bold text-eco' : 'text-ink-soft dark:text-slate-400'}`}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({ values, color = '#2F5BEA' }: { values: number[]; color?: string }) {
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${30 - (v / max) * 28}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" className="h-8 w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}


import React, { useEffect } from 'react';
import { groupOf } from '../core/subjects';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

export function Card({ children, className, accent, onClick }: { children: React.ReactNode; className?: string; accent?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cx('card relative overflow-hidden', onClick && 'cursor-pointer transition hover:-translate-y-0.5 hover:shadow-lg', className)}
      style={accent ? { borderTop: `4px solid ${accent}` } : undefined}
    >
      {children}
    </div>
  );
}

type BtnVariant = 'primary' | 'soft' | 'ghost' | 'danger' | 'outline';
export function Button({ variant = 'primary', className, color, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; color?: string }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none min-h-[44px]';
  const v: Record<BtnVariant, string> = {
    primary: 'text-white shadow-sm hover:brightness-110',
    soft: 'bg-brand-soft text-brand-deep hover:bg-[#E2EAFF] dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15',
    ghost: 'text-ink-soft hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    outline: 'border border-line text-ink hover:bg-paper-soft dark:border-white/20 dark:text-slate-100 dark:hover:bg-white/5',
  };
  return <button {...rest} className={cx(base, v[variant], className)} style={variant === 'primary' ? { background: color || '#2F5BEA', ...rest.style } : rest.style} />;
}

export function ProgressBar({ value, color = '#2F5BEA', className, height = 8, allowOver = false }: { value: number; color?: string; className?: string; height?: number; allowOver?: boolean }) {
  const pct = Math.max(0, allowOver ? value : Math.min(1, value)) * 100;
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10', className)} style={{ height }}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
    </div>
  );
}

export function Ring({ value, size = 88, stroke = 9, color = '#2F5BEA', label, sub }: { value: number; size?: number; stroke?: number; color?: string; label?: React.ReactNode; sub?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, value);
  const main = Math.min(1, v);
  const over = Math.max(0, Math.min(1, v - 1));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" className="text-slate-200 dark:text-white/10" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - main)} style={{ transition: 'stroke-dashoffset .6s' }} />
        {over > 0 && <circle cx={size / 2} cy={size / 2} r={r - stroke - 2} stroke={color} strokeOpacity={0.5} strokeWidth={stroke / 2} fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * (r - stroke - 2)} strokeDashoffset={2 * Math.PI * (r - stroke - 2) * (1 - over)} />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <div className="text-lg font-bold">{label ?? `${Math.round(v * 100)} %`}</div>
        {sub && <div className="text-[10px] uppercase tracking-wide text-ink-soft dark:text-slate-400">{sub}</div>}
      </div>
    </div>
  );
}

export function Badge({ children, color, className }: { children: React.ReactNode; color?: string; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', className)} style={color ? { background: color + '22', color } : undefined}>
      {children}
    </span>
  );
}

export function SubjectChip({ subject, className }: { subject: string | null; className?: string }) {
  const g = groupOf(subject);
  return (
    <Badge color={g.color} className={className}>
      <span aria-hidden>{g.emoji}</span> {g.name}
    </Badge>
  );
}

export function Stat({ label, value, sub, color }: { label: string; value: React.ReactNode; sub?: React.ReactNode; color?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper-soft p-4 dark:border-transparent dark:bg-white/5">
      <div className="text-xs font-medium uppercase tracking-wide text-ink-soft dark:text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold" style={color ? { color } : undefined}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-soft dark:text-slate-400">{sub}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx('max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl animate-pop dark:bg-[#1b1e27] sm:rounded-3xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-xl')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 text-xl leading-none text-ink-soft hover:bg-slate-200 dark:hover:bg-white/10" aria-label="Fermer">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 mt-8 flex items-center justify-between gap-3 first:mt-0">
      <h2 className="text-lg font-bold tracking-tight">{children}</h2>
      {action}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-ink-soft dark:border-white/15 dark:text-slate-400">{children}</div>;
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const h = setTimeout(onDone, 2600);
    return () => clearTimeout(h);
  }, [message, onDone]);
  if (!message) return null;
  return <div className="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-xl animate-pop dark:bg-white dark:text-ink lg:bottom-8">{message}</div>;
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap rounded-xl bg-paper-soft p-1 ring-1 ring-line dark:bg-white/10 dark:ring-0">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={cx('min-h-[40px] rounded-lg px-3 text-sm font-semibold transition', value === o.value ? 'bg-white text-brand-deep shadow-sm dark:bg-white/20 dark:text-white' : 'text-ink-soft dark:text-slate-400')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

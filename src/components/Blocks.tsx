import type { Block } from '../core/schema';
import { Rich, inline } from './Rich';
import { SimpleChart, Legend } from './Charts';
import { ExerciseCard } from '../exercises/Exercise';
import { cx } from './ui';

const CALLOUT: Record<string, { icon: string; cls: string; title: string }> = {
  info: { icon: 'ℹ️', cls: 'border-eco bg-eco/[.07]', title: 'À savoir' },
  tip: { icon: '💡', cls: 'border-anglais bg-anglais/[.08]', title: 'Astuce' },
  warning: { icon: '⚠️', cls: 'border-fin bg-fin/[.08]', title: 'Attention' },
  exam: { icon: '🎯', cls: 'border-logique bg-logique/[.10]', title: 'Au concours' },
  pro: { icon: '🏢', cls: 'border-coll bg-coll/[.08]', title: 'En situation professionnelle' },
  method: { icon: '🧭', cls: 'border-metho bg-metho/[.10]', title: 'Méthode' },
};

export function Blocks({ blocks, color }: { blocks: Block[]; color: string }) {
  let exIndex = 0;
  return (
    <div className="lesson space-y-4">
      {blocks.map((b, i) => {
        if (b.type === 'exercise') exIndex++;
        return <BlockView key={i} block={b} color={color} exIndex={exIndex} />;
      })}
    </div>
  );
}

function BlockView({ block: b, color, exIndex }: { block: Block; color: string; exIndex: number }) {
  switch (b.type) {
    case 'heading':
      return (
        <h3 className="pt-3 text-[1.2em] font-bold tracking-tight" style={{ color }}>
          {b.text}
        </h3>
      );
    case 'paragraph':
      return <div className="space-y-3 font-serif text-[1.06em] leading-[1.75]"><Rich text={b.text} /></div>;
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag className={cx('space-y-1.5 pl-6 font-serif text-[1.04em] leading-relaxed', b.ordered ? 'list-decimal' : 'list-disc')}>
          {b.items.map((it, i) => (
            <li key={i}>{inline(it)}</li>
          ))}
        </Tag>
      );
    }
    case 'definition':
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-white/10 dark:bg-white/[.04]">
          <div className="mb-1 text-xs font-bold uppercase tracking-wider" style={{ color }}>Définition</div>
          <div className="text-[1.08em] font-bold">{b.term}</div>
          <div className="mt-1 leading-relaxed"><Rich text={b.text} /></div>
        </div>
      );
    case 'callout': {
      const c = CALLOUT[b.variant] || CALLOUT.info;
      return (
        <div className={cx('rounded-2xl border-l-4 p-4', c.cls)}>
          <div className="mb-1 font-bold">
            {c.icon} {b.title || c.title}
          </div>
          <div className="space-y-2 leading-relaxed"><Rich text={b.text} /></div>
        </div>
      );
    }
    case 'example':
      return (
        <div className="rounded-2xl bg-amber-50/70 p-4 dark:bg-amber-400/[.07]">
          <div className="mb-1 font-bold text-amber-800 dark:text-amber-300">📌 Exemple{b.title ? ` — ${b.title}` : ''}</div>
          <div className="space-y-2 leading-relaxed"><Rich text={b.text} /></div>
        </div>
      );
    case 'formula':
      return (
        <div className="rounded-2xl border border-dashed p-4 text-center" style={{ borderColor: color }}>
          <div className="font-mono text-[1.1em] font-semibold">{b.expr}</div>
          {b.explanation && <div className="mt-2 text-sm text-ink-soft dark:text-slate-400"><Rich text={b.explanation} /></div>}
        </div>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full min-w-[480px] text-left text-sm">
            {b.caption && <caption className="p-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">{b.caption}</caption>}
            <thead>
              <tr style={{ background: color + '1f' }}>
                {b.headers.map((h, i) => (
                  <th key={i} className="p-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-slate-200 align-top dark:border-white/10">
                  {r.map((c, j) => (
                    <td key={j} className={cx('p-3 leading-snug', j === 0 && 'font-semibold')}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'timeline':
      return (
        <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          {b.title && <div className="mb-3 font-bold">🗓️ {b.title}</div>}
          <ol className="relative ml-3 border-l-2" style={{ borderColor: color + '66' }}>
            {b.events.map((e, i) => (
              <li key={i} className="mb-4 ml-5 last:mb-0">
                <span className="absolute -left-[9px] mt-1 h-4 w-4 rounded-full border-2 border-white dark:border-[#1b1e27]" style={{ background: color }} />
                <div className="text-sm font-bold" style={{ color }}>{e.date}</div>
                <div className="font-semibold">{e.label}</div>
                {e.text && <div className="text-sm text-ink-soft dark:text-slate-400">{inline(e.text)}</div>}
              </li>
            ))}
          </ol>
        </div>
      );
    case 'mindmap':
      return (
        <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          <div className="mb-4 flex justify-center">
            <div className="rounded-2xl px-5 py-3 text-center font-bold text-white shadow" style={{ background: color }}>{b.center}</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {b.branches.map((br, i) => (
              <div key={i} className="rounded-xl border-2 p-3" style={{ borderColor: color + '55' }}>
                <div className="mb-1 font-bold" style={{ color }}>{br.label}</div>
                <ul className="space-y-0.5 text-sm">
                  {br.children.map((c, j) => (
                    <li key={j}>• {inline(c)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );
    case 'flow':
      return (
        <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          {b.title && <div className="mb-3 font-bold">🔀 {b.title}</div>}
          <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
            {b.steps.map((s, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
                <div className="w-full flex-1 rounded-xl p-3 text-center" style={{ background: color + '18' }}>
                  <div className="font-bold">{s.label}</div>
                  {s.text && <div className="mt-1 text-xs leading-snug text-ink-soft dark:text-slate-400">{inline(s.text)}</div>}
                </div>
                {i < b.steps.length - 1 && <div className="text-xl font-bold md:rotate-0" style={{ color }}>
                  <span className="md:hidden">↓</span><span className="hidden md:inline">→</span>
                </div>}
              </div>
            ))}
          </div>
        </div>
      );
    case 'pyramid':
      return (
        <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          {b.title && <div className="mb-3 font-bold">🔺 {b.title}</div>}
          <div className="flex flex-col items-center gap-1.5">
            {b.levels.map((l, i) => (
              <div
                key={i}
                className="rounded-lg px-3 py-2 text-center text-white"
                style={{ width: `${40 + (60 * i) / Math.max(1, b.levels.length - 1)}%`, background: color, filter: `brightness(${1 - i * (0.25 / b.levels.length)})` }}
              >
                <div className="text-sm font-bold">{l.label}</div>
                {l.text && <div className="text-xs opacity-90">{inline(l.text)}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    case 'chart':
      return (
        <figure className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          <figcaption className="mb-2 font-bold">📊 {b.title}</figcaption>
          <SimpleChart chart={b.chart} labels={b.labels} series={b.series} unit={b.unit} />
          <Legend series={b.series} />
          {b.note && <div className="mt-2 text-xs italic text-ink-soft dark:text-slate-400">{b.note}</div>}
        </figure>
      );
    case 'author':
      return (
        <div className="flex gap-3 rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: color }}>
            {b.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
          </div>
          <div>
            <div className="font-bold">{b.name}{b.dates && <span className="font-normal text-ink-soft"> ({b.dates})</span>}</div>
            {b.work && <div className="text-sm italic text-ink-soft dark:text-slate-400">{b.work}</div>}
            <div className="mt-1 leading-relaxed"><Rich text={b.idea} /></div>
          </div>
        </div>
      );
    case 'case':
      return (
        <div className="rounded-2xl border-l-4 border-droit bg-droit/[.07] p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-droit">⚖️ Jurisprudence</div>
          <div className="font-bold">{b.name}</div>
          <div className="mt-1 leading-relaxed"><Rich text={b.principle} /></div>
        </div>
      );
    case 'keyfigure':
      return (
        <div className="rounded-2xl bg-gradient-to-br from-white to-slate-50 p-4 shadow-card dark:from-white/[.05] dark:to-white/[.02]">
          <div className="text-xs font-bold uppercase tracking-wide text-ink-soft">Chiffre clé{b.year ? ` · ${b.year}` : ''}</div>
          <div className="text-2xl font-extrabold" style={{ color }}>{b.value}</div>
          <div className="font-medium">{b.label}</div>
          <div className="mt-1 text-xs text-ink-soft dark:text-slate-400">
            Source : {b.source} {b.verified ? '· ✓ vérifié' : '· ⚠️ à vérifier sur la source avant usage'}
          </div>
        </div>
      );
    case 'argument':
      return (
        <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
          <div className="text-xs font-bold uppercase tracking-wide text-ink-soft">Banque d’arguments</div>
          <div className="mb-2 font-bold">{b.thesis}</div>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {b.arguments.map((a, i) => (
              <li key={i}>{inline(a)}</li>
            ))}
          </ul>
          {b.examples.length > 0 && <div className="mt-2 text-sm text-ink-soft dark:text-slate-400">Exemples : {b.examples.join(' ; ')}</div>}
        </div>
      );
    case 'dialogue':
      return <Dialogue title={b.title} lang={b.lang} lines={b.lines} color={color} />;
    case 'exercise':
      return <ExerciseCard key={b.exercise.id} exercise={b.exercise} index={exIndex} />;
    case 'chatgpt':
      return (
        <div className="rounded-2xl border-2 border-dashed border-eco/50 p-4">
          <div className="mb-1 font-bold text-[#3d6fb5] dark:text-[#8db5ec]">💬 À demander à ChatGPT</div>
          <div className="leading-relaxed"><Rich text={b.prompt} /></div>
        </div>
      );
  }
}

export function speak(text: string, lang = 'ar-MA') {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang.startsWith(lang.split('-')[0]));
    if (v) u.voice = v;
    u.lang = v?.lang || lang;
    u.rate = 0.8;
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}

function Dialogue({ title, lang, lines, color }: { title?: string; lang: string; lines: { speaker?: string; ar?: string; latin: string; fr: string }[]; color: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-card dark:bg-white/[.04]">
      {title && <div className="mb-3 font-bold">💬 {title}</div>}
      <div className="space-y-3">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-3">
            {l.speaker && <div className="w-16 shrink-0 pt-1 text-xs font-bold" style={{ color }}>{l.speaker}</div>}
            <div className="flex-1 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
              {l.ar && <div dir="rtl" lang="ar" className="text-right text-xl leading-loose">{l.ar}</div>}
              <div className="font-semibold">{l.latin}</div>
              <div className="muted text-sm">{l.fr}</div>
            </div>
            {l.ar && (
              <button className="h-10 w-10 shrink-0 self-center rounded-full bg-slate-100 dark:bg-white/10" aria-label="Écouter" onClick={() => speak(l.ar!, lang)}>🔊</button>
            )}
          </div>
        ))}
      </div>
      <div className="muted mt-3 text-xs">🔊 Lecture par la voix arabe de l’appareil : prononciation de l’arabe standard, approximative pour le darija. Écoutez surtout des locuteurs natifs.</div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, cx } from '../components/ui';
import { Rich } from '../components/Rich';
import { recurringErrors } from '../core/stats';
import { notionName } from '../content';
import { groupOf, subjectName } from '../core/subjects';
import { formatDateFr } from '../core/dates';
import { uid } from '../core/uid';
import type { Block, Session } from '../core/schema';

type Tab = 'erreurs' | 'auteurs' | 'jurisprudences' | 'chiffres' | 'arguments' | 'glossaire';
const TABS: { id: Tab; label: string }[] = [
  { id: 'erreurs', label: '❌ Carnet d’erreurs' },
  { id: 'auteurs', label: '👤 Auteurs' },
  { id: 'jurisprudences', label: '⚖️ Jurisprudences' },
  { id: 'chiffres', label: '🔢 Chiffres clés' },
  { id: 'arguments', label: '💬 Arguments' },
  { id: 'glossaire', label: '📖 Glossaire' },
];

type Found<T extends Block['type']> = { block: Extract<Block, { type: T }>; session: Session };

function collect<T extends Block['type']>(sessions: Session[], type: T): Found<T>[] {
  const out: Found<T>[] = [];
  const seen = new Set<string>();
  for (const s of sessions)
    for (const p of s.pages)
      for (const b of p.blocks)
        if (b.type === type) {
          const key = JSON.stringify(b);
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({ block: b as Extract<Block, { type: T }>, session: s });
        }
  return out;
}

export function Carnet() {
  const { sessions } = useStore();
  const [tab, setTab] = useState<Tab>('erreurs');
  const [q, setQ] = useState('');
  const match = (...t: (string | undefined)[]) => !q || t.join(' ').toLowerCase().includes(q.toLowerCase());

  const authors = useMemo(() => collect(sessions, 'author').sort((a, b) => a.block.name.localeCompare(b.block.name)), [sessions]);
  const cases = useMemo(() => collect(sessions, 'case'), [sessions]);
  const figures = useMemo(() => collect(sessions, 'keyfigure'), [sessions]);
  const args = useMemo(() => collect(sessions, 'argument'), [sessions]);
  const defs = useMemo(() => collect(sessions, 'definition').sort((a, b) => a.block.term.localeCompare(b.block.term, 'fr')), [sessions]);

  return (
    <div className="space-y-5 pb-8 pt-2">
      <header>
        <h1 className="h1">Carnets</h1>
        <p className="muted mt-1">Banques constituées automatiquement à partir des cours, enrichies à chaque import.</p>
      </header>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cx('min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold', tab === t.id ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-slate-100 dark:bg-white/10')}>
            {t.label}
          </button>
        ))}
      </div>
      {tab !== 'erreurs' && <input className="input" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />}

      {tab === 'erreurs' && <Errors />}
      {tab === 'auteurs' && (
        <List empty="Aucun auteur pour l’instant.">
          {authors.filter((a) => match(a.block.name, a.block.idea, a.block.work)).map(({ block: b, session }, i) => (
            <Card key={i} className="!p-4">
              <div className="font-bold">{b.name}{b.dates && <span className="muted font-normal"> ({b.dates})</span>}</div>
              {b.work && <div className="muted text-sm italic">{b.work}</div>}
              <div className="mt-1 text-sm leading-relaxed"><Rich text={b.idea} /></div>
              <Origin session={session} />
            </Card>
          ))}
        </List>
      )}
      {tab === 'jurisprudences' && (
        <List empty="Aucune jurisprudence pour l’instant.">
          {cases.filter((c) => match(c.block.name, c.block.principle)).map(({ block: b, session }, i) => (
            <Card key={i} className="!p-4">
              <div className="font-bold">{b.name}</div>
              <div className="mt-1 text-sm leading-relaxed"><Rich text={b.principle} /></div>
              <div className="mt-1 text-xs">{b.verified ? <Badge color="#16a34a">référence vérifiée</Badge> : <Badge color="#b7791f">à vérifier sur Légifrance</Badge>}</div>
              <Origin session={session} />
            </Card>
          ))}
        </List>
      )}
      {tab === 'chiffres' && (
        <List empty="Aucun chiffre clé pour l’instant.">
          {figures.filter((f) => match(f.block.label, f.block.value)).map(({ block: b, session }, i) => (
            <Card key={i} className="!p-4">
              <div className="text-xl font-extrabold" style={{ color: groupOf(session.subject).color }}>{b.value}</div>
              <div className="font-medium">{b.label}{b.year ? ` (${b.year})` : ''}</div>
              <div className="muted text-xs">Source : {b.source} · {b.verified ? 'vérifié' : 'à vérifier avant usage'}</div>
              <Origin session={session} />
            </Card>
          ))}
        </List>
      )}
      {tab === 'arguments' && (
        <List empty="Aucun argument pour l’instant.">
          {args.filter((a) => match(a.block.thesis, ...a.block.arguments)).map(({ block: b, session }, i) => (
            <Card key={i} className="!p-4">
              <div className="font-bold">{b.thesis}</div>
              <ul className="mt-1 list-disc pl-5 text-sm">{b.arguments.map((x, j) => <li key={j}>{x}</li>)}</ul>
              {b.examples.length > 0 && <div className="muted mt-1 text-xs">Exemples : {b.examples.join(' ; ')}</div>}
              <Origin session={session} />
            </Card>
          ))}
        </List>
      )}
      {tab === 'glossaire' && (
        <List empty="Aucune définition pour l’instant.">
          {defs.filter((d) => match(d.block.term, d.block.text)).map(({ block: b, session }, i) => (
            <Card key={i} className="!p-4">
              <div className="font-bold">{b.term}</div>
              <div className="mt-1 text-sm leading-relaxed"><Rich text={b.text} /></div>
              <Origin session={session} />
            </Card>
          ))}
        </List>
      )}
    </div>
  );
}

function List({ children, empty }: { children: React.ReactNode[]; empty: string }) {
  return children.length ? <div className="grid gap-3 md:grid-cols-2">{children}</div> : <Empty>{empty}</Empty>;
}

function Origin({ session }: { session: Session }) {
  return (
    <Link to={`/seance/${session.id}`} className="mt-2 inline-block text-xs font-semibold" style={{ color: groupOf(session.subject).color }}>
      {subjectName(session.subject)} · {session.title} →
    </Link>
  );
}

function Errors() {
  const { progress, sessions, update } = useStore();
  const [text, setText] = useState('');
  const errs = recurringErrors(progress);
  const exInfo = useMemo(() => {
    const m = new Map<string, { label: string; session: Session }>();
    for (const s of sessions) for (const p of s.pages) for (const b of p.blocks) if (b.type === 'exercise') {
      const e = b.exercise;
      const label = e.type === 'mcq' || e.type === 'numeric' ? e.question : e.type === 'truefalse' ? e.statement : e.type === 'open' ? e.prompt : e.type === 'flashcard' ? e.front : e.type === 'order' ? e.instructions : e.instructions || e.id;
      m.set(e.id, { label, session: s });
    }
    return m;
  }, [sessions]);
  const notes = progress.errors.slice().sort((a, b) => b.at - a.at);
  return (
    <div className="space-y-5">
      <Card>
        <div className="mb-2 font-bold">Ajouter une note libre</div>
        <textarea className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex. : je confonds déficit public et dette publique…" />
        <Button className="mt-2" variant="soft" disabled={!text.trim()} onClick={() => { update((p) => ({ ...p, errors: [...p.errors, { id: uid('e'), at: Date.now(), exerciseId: null, subject: null, notions: [], text, resolved: false }] })); setText(''); }}>Ajouter</Button>
      </Card>
      <div>
        <div className="mb-2 font-bold">Exercices actuellement ratés ({errs.failing.length})</div>
        {errs.failing.length ? (
          <div className="grid gap-2 md:grid-cols-2">
            {errs.failing.map((a) => {
              const info = exInfo.get(a.exerciseId);
              return (
                <Link key={a.id} to={`/seance/${info?.session.id || a.sessionId}`}>
                  <Card className="!p-3">
                    <div className="line-clamp-2 text-sm font-medium">{info?.label || a.exerciseId}</div>
                    <div className="muted mt-1 text-xs">{formatDateFr(a.at)} · {a.notions.map(notionName).join(', ')}</div>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : <Empty>Aucun exercice raté en attente. Les erreurs disparaissent d’ici dès que vous réussissez l’exercice.</Empty>}
      </div>
      <div>
        <div className="mb-2 font-bold">Mes notes ({notes.length})</div>
        {notes.length ? (
          <div className="space-y-2">
            {notes.map((n) => (
              <Card key={n.id} className={cx('!p-3', n.resolved && 'opacity-60')}>
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className={cx('text-sm', n.resolved && 'line-through')}>{n.text}</div>
                    <div className="muted text-xs">{formatDateFr(n.at)}{n.exerciseId && exInfo.get(n.exerciseId) ? ` · ${exInfo.get(n.exerciseId)!.label.slice(0, 80)}` : ''}</div>
                  </div>
                  <button className="text-xs font-semibold text-eco" onClick={() => update((p) => ({ ...p, errors: p.errors.map((e) => (e.id === n.id ? { ...e, resolved: !e.resolved } : e)) }))}>{n.resolved ? 'Rouvrir' : 'Compris ✓'}</button>
                  <button className="text-xs text-ink-soft" aria-label="Supprimer" onClick={() => update((p) => ({ ...p, errors: p.errors.filter((e) => e.id !== n.id) }))}>✕</button>
                </div>
              </Card>
            ))}
          </div>
        ) : <Empty>Aucune note.</Empty>}
      </div>
    </div>
  );
}

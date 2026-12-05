import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { Badge, Button, Card, Empty, Modal, SectionTitle } from '../components/ui';
import { GoalSelect } from '../components/GoalSelect';
import { formatDateFr, formatDuration, dayKey } from '../core/dates';
import { copyText, shareOrDownload, CHATGPT_URL } from '../core/io';
import { CorrectionPackSchema, type Writing } from '../core/schema';
import { stripCodeFence } from '../core/merge';
import { uid } from '../core/uid';

export const WRITING_TYPES: Record<Writing['type'], string> = {
  qrc: 'QRC (question à réponse courte)',
  dissertation: 'Dissertation',
  'note-synthese': 'Note de synthèse',
  'cas-pratique': 'Cas pratique',
  'synthese-dossier': 'Synthèse de dossier',
  'etude-dossier': 'Étude de dossier',
  autre: 'Autre',
};

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);
const lines = (t: string) => t.split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length / 85)), 0);

export function Redactions() {
  const { progress, update } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const list = progress.writings.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  const open = progress.writings.find((w) => w.id === openId);
  if (open) return <Editor w={open} onClose={() => setOpenId(null)} />;
  const graded = list.filter((w) => w.correction?.note !== null && w.correction?.note !== undefined);
  return (
    <div className="space-y-6 pb-8 pt-2">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">✍️ Rédactions</h1>
          <p className="muted mt-1">QRC, dissertations, notes de synthèse, cas pratiques et études de dossier. Les corrections approfondies se font avec ChatGPT : l’application les enregistre, elle ne simule aucune correction.</p>
        </div>
        <Button onClick={() => setCreating(true)}>+ Nouvelle rédaction</Button>
      </header>
      {graded.length > 0 && (
        <Card>
          <div className="font-bold">Moyenne des copies corrigées : {(graded.reduce((a, w) => a + (w.correction!.note || 0), 0) / graded.length).toFixed(1)} / 20 ({graded.length} copie{graded.length > 1 ? 's' : ''})</div>
        </Card>
      )}
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((w) => (
            <Card key={w.id} onClick={() => setOpenId(w.id)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-ink-soft">{WRITING_TYPES[w.type]}</div>
                  <div className="font-bold">{w.title}</div>
                </div>
                {w.correction?.note !== null && w.correction?.note !== undefined ? <Badge color="#16a34a">{w.correction.note}/20</Badge> : <Badge color="#64748b">Non corrigée</Badge>}
              </div>
              <div className="muted mt-1 text-xs">{formatDateFr(w.updatedAt)} · {words(w.text)} mots · {formatDuration(w.seconds)}</div>
            </Card>
          ))}
        </div>
      ) : <Empty>Aucune rédaction. Commencez par une QRC de 20 minutes pour vous entraîner.</Empty>}
      {creating && <NewWriting onClose={() => setCreating(false)} onCreate={(w) => { update((p) => ({ ...p, writings: [...p.writings, w] })); setCreating(false); setOpenId(w.id); }} />}
    </div>
  );
}

function NewWriting({ onClose, onCreate }: { onClose: () => void; onCreate: (w: Writing) => void }) {
  const [type, setType] = useState<Writing['type']>('qrc');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [goal, setGoal] = useState<string | null>(null);
  const [limit, setLimit] = useState(20);
  return (
    <Modal open onClose={onClose} title="Nouvelle rédaction">
      <div className="space-y-3">
        <label className="block text-sm font-semibold">Type<select className="input mt-1" value={type} onChange={(e) => setType(e.target.value as Writing['type'])}>{Object.entries(WRITING_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block text-sm font-semibold">Titre<input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. : QRC — Décentralisation et déconcentration" /></label>
        <label className="block text-sm font-semibold">Sujet / consigne<textarea className="input mt-1" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Collez ici le sujet, la commande ou la liste des documents" /></label>
        <label className="block text-sm font-semibold">Compté pour l’objectif<div className="mt-1"><GoalSelect value={goal} onChange={setGoal} /></div></label>
        <label className="block text-sm font-semibold">Temps imparti (minutes, 0 = libre)<input type="number" min={0} className="input mt-1 !w-32" value={limit} onChange={(e) => setLimit(Math.max(0, Number(e.target.value) || 0))} /></label>
        <Button disabled={!title.trim()} onClick={() => onCreate({ id: uid('w'), type, title, subject: null, goal, prompt, text: '', createdAt: Date.now(), updatedAt: Date.now(), seconds: 0, limitMin: limit || null, versions: [], correction: null })}>Créer et commencer</Button>
      </div>
    </Modal>
  );
}

function Editor({ w, onClose }: { w: Writing; onClose: () => void }) {
  const { update, timerStart, timerPause, timer, now } = useStore();
  const [text, setText] = useState(w.text);
  const [running, setRunning] = useState(false);
  const [corr, setCorr] = useState(false);
  const [msg, setMsg] = useState('');
  const startRef = useRef<number | null>(null);
  const save = (patch: Partial<Writing> = {}) => update((p) => ({ ...p, writings: p.writings.map((x) => (x.id === w.id ? { ...x, text, updatedAt: Date.now(), ...patch } : x)) }));

  // Sauvegarde automatique (texte exact)
  useEffect(() => {
    const h = setTimeout(() => text !== w.text && save(), 800);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const live = running && startRef.current ? (now - startRef.current) / 1000 : 0;
  const total = w.seconds + live;
  const left = w.limitMin ? w.limitMin * 60 - total : null;
  const toggle = () => {
    if (running) {
      save({ seconds: Math.round(total) });
      startRef.current = null;
      setRunning(false);
      if (timer.activity === 'redaction') timerPause();
    } else {
      startRef.current = Date.now();
      setRunning(true);
      timerStart(null, null, null, w.goal, 'redaction');
    }
  };
  const exportText = `${WRITING_TYPES[w.type]} — ${w.title}\n\nSujet :\n${w.prompt || '(non précisé)'}\n\nMa copie (${words(text)} mots, ${formatDuration(total)} de travail${w.limitMin ? `, temps imparti ${w.limitMin} min` : ''}) :\n\n${text}\n\nCorrige ma copie comme un correcteur de concours exigeant : note sur 20 avec barème détaillé, points forts, erreurs (fond et forme), points à améliorer, puis une correction modèle. Termine par un bloc JSON au format :\n{"type":"correction","schemaVersion":"1.1","writingId":"${w.id}","correction":{"note":0,"comments":"","errors":"","improvements":"","model":"","date":"${dayKey(Date.now())}"}}`;

  return (
    <div className="space-y-4 pb-8 pt-2">
      <button className="text-sm font-semibold text-eco" onClick={() => { save(running ? { seconds: Math.round(total) } : {}); onClose(); }}>← Toutes les rédactions</button>
      <div>
        <div className="text-xs font-semibold text-ink-soft">{WRITING_TYPES[w.type]}</div>
        <h1 className="text-2xl font-bold">{w.title}</h1>
      </div>
      {w.prompt && <Card className="!p-4 text-sm"><div className="mb-1 font-semibold">Sujet</div><div className="whitespace-pre-wrap">{w.prompt}</div></Card>}
      <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-card dark:bg-[#1f2330]">
        <Button color={running ? '#64748b' : '#16a34a'} onClick={toggle}>{running ? '⏸ Pause' : '▶ Chronomètre'}</Button>
        <span className="font-mono font-bold">{formatDuration(total, true)}</span>
        {left !== null && <span className={left < 0 ? 'font-semibold text-rose-600' : 'muted'}>{left < 0 ? `dépassé de ${formatDuration(-left, true)}` : `reste ${formatDuration(left, true)}`}</span>}
        <span className="muted text-sm">{words(text)} mots · ~{lines(text)} lignes</span>
        <span className="flex-1" />
        <span className="muted text-xs">Sauvegarde automatique</span>
      </div>
      <textarea className="input min-h-[55vh] font-serif text-[1.05em] leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} placeholder="Rédigez ici…" />
      <div className="flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => { update((p) => ({ ...p, writings: p.writings.map((x) => (x.id === w.id ? { ...x, text, versions: [...x.versions, { at: Date.now(), text }].slice(-20) } : x)) })); setMsg('Version enregistrée dans l’historique.'); }}>💾 Enregistrer une version</Button>
        <Button onClick={async () => setMsg((await copyText(exportText)) ? 'Copie et demande de correction copiées : collez-les dans ChatGPT.' : 'Copie impossible.')}>📋 Envoyer à ChatGPT pour correction</Button>
        <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">Ouvrir ChatGPT ↗</a>
        <Button variant="soft" onClick={() => shareOrDownload(`${w.title.replace(/[^\w-]+/g, '_')}.txt`, exportText.split('\n\nCorrige ma copie')[0], 'text/plain')}>⬇︎ Exporter</Button>
        <Button variant="soft" onClick={() => setCorr(true)}>📝 Saisir la correction</Button>
      </div>
      {msg && <p className="text-sm text-emerald-600">{msg}</p>}
      {w.correction && (
        <Card>
          <SectionTitle>Correction {w.correction.note !== null ? `— ${w.correction.note}/20` : ''}</SectionTitle>
          {[['Commentaires', w.correction.comments], ['Erreurs', w.correction.errors], ['Points à améliorer', w.correction.improvements], ['Correction modèle', w.correction.model]].filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="mb-3"><div className="text-sm font-semibold">{k}</div><div className="whitespace-pre-wrap text-sm">{v}</div></div>
          ))}
          <div className="muted text-xs">Date de la correction : {w.correction.date || '—'}</div>
        </Card>
      )}
      {w.versions.length > 0 && (
        <details className="rounded-2xl bg-slate-100 p-4 text-sm dark:bg-white/5">
          <summary className="cursor-pointer font-semibold">Historique des versions ({w.versions.length})</summary>
          <div className="mt-2 space-y-2">
            {w.versions.slice().reverse().map((v) => (
              <div key={v.at} className="flex items-center justify-between gap-2">
                <span>{formatDateFr(v.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {words(v.text)} mots</span>
                <button className="text-xs font-semibold text-eco" onClick={() => window.confirm('Restaurer cette version ? (la version actuelle reste dans l’historique)') && (update((p) => ({ ...p, writings: p.writings.map((x) => (x.id === w.id ? { ...x, versions: [...x.versions, { at: Date.now(), text }], text: v.text } : x)) })), setText(v.text))}>Restaurer</button>
              </div>
            ))}
          </div>
        </details>
      )}
      {corr && <CorrectionModal w={w} onClose={() => setCorr(false)} />}
    </div>
  );
}

function CorrectionModal({ w, onClose }: { w: Writing; onClose: () => void }) {
  const { update } = useStore();
  const c = w.correction ?? { note: null, comments: '', errors: '', improvements: '', model: '', date: dayKey(Date.now()) };
  const [form, setForm] = useState(c);
  const [json, setJson] = useState('');
  const [err, setErr] = useState('');
  const apply = (corr: typeof c) => {
    update((p) => ({ ...p, writings: p.writings.map((x) => (x.id === w.id ? { ...x, correction: corr } : x)) }));
    onClose();
  };
  return (
    <Modal open onClose={onClose} title="Enregistrer la correction" wide>
      <div className="space-y-3">
        <details className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-white/5">
          <summary className="cursor-pointer font-semibold">Coller le bloc JSON fourni par ChatGPT</summary>
          <textarea className="input mt-2 font-mono !text-xs" rows={4} value={json} onChange={(e) => setJson(e.target.value)} />
          <Button className="mt-2" variant="soft" onClick={() => {
            try {
              const r = CorrectionPackSchema.safeParse(JSON.parse(stripCodeFence(json)));
              if (!r.success) return setErr('JSON non conforme.');
              setForm(r.data.correction);
              setErr('');
            } catch { setErr('JSON invalide.'); }
          }}>Remplir le formulaire</Button>
          {err && <p className="mt-1 text-rose-600">{err}</p>}
        </details>
        <label className="block text-sm font-semibold">Note sur 20<input type="number" min={0} max={20} step={0.5} className="input mt-1 !w-32" value={form.note ?? ''} onChange={(e) => setForm({ ...form, note: e.target.value === '' ? null : Math.min(20, Math.max(0, Number(e.target.value))) })} /></label>
        {([['comments', 'Commentaires'], ['errors', 'Erreurs'], ['improvements', 'Points à améliorer'], ['model', 'Correction modèle']] as const).map(([k, l]) => (
          <label key={k} className="block text-sm font-semibold">{l}<textarea className="input mt-1" rows={k === 'model' ? 6 : 3} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
        ))}
        <label className="block text-sm font-semibold">Date de l’exercice / correction<input type="date" className="input mt-1 !w-auto" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <Button onClick={() => apply(form)}>Enregistrer</Button>
      </div>
    </Modal>
  );
}

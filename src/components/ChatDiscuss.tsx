/**
 * « Discuter du chapitre avec ChatGPT » : consigne prévisualisée, copiée seulement sur action explicite,
 * puis lien distinct vers https://chatgpt.com/ (aucune donnée dans l'adresse, aucun envoi ni lecture de conversation).
 * Au retour, saisie facultative des notions fragiles et erreurs ; le clic ne vaut jamais réussite.
 */
import { useMemo, useRef, useState } from 'react';
import type { Session } from '../core/schema';
import { chapterPrompt, withCopy } from '../core/chatPrompt';
import { CHATGPT_URL } from '../core/io';
import { useStore } from '../state/store';
import { Button } from './ui';

export function ChatDiscuss({ session, prompt, exerciseId, compact }: { session?: Session; prompt?: string; exerciseId?: string; compact?: boolean }) {
  const { progress, update } = useStore();
  const [state, setState] = useState<'ask' | 'later' | 'open'>(compact ? 'later' : 'ask');
  const [include, setInclude] = useState(false);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const base = useMemo(() => prompt || (session ? chapterPrompt(session) : ''), [prompt, session]);
  const lastAnswer = useMemo(() => {
    if (!exerciseId) return '';
    const a = progress.attempts.filter((x) => x.exerciseId === exerciseId).pop();
    return typeof a?.answer === 'string' ? a.answer : '';
  }, [progress.attempts, exerciseId]);
  const text = include && lastAnswer ? withCopy(base, lastAnswer) : base;
  if (!base) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copié. Ouvre ChatGPT puis colle le texte dans une nouvelle conversation.');
    } catch {
      ta.current?.focus();
      ta.current?.select();
      setStatus('Copie refusée par le navigateur : le texte est sélectionné, utilise « Copier » de ton appareil.');
    }
  };
  const saveNotes = () => {
    if (!notes.trim()) return;
    update((p) => ({ ...p, errors: [...p.errors, { id: `chat-${Date.now()}`, at: Date.now(), exerciseId: exerciseId || null, subject: session?.subject || null, notions: [], text: `Après discussion ChatGPT (${session?.title || 'chapitre'}) : ${notes.trim()}`, resolved: false }] }));
    setSaved(true);
    setNotes('');
  };

  if (state !== 'open') {
    return (
      <div className="rounded-xl bg-paper-soft p-3 text-sm ring-1 ring-line" data-testid="chat-discuss">
        <div className="font-semibold">💬 Discuter du chapitre avec ChatGPT</div>
        <p className="muted mt-1 text-xs">Une question à la fois, puis des relances sur ton raisonnement. Rien n’est envoyé automatiquement.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button onClick={() => setState('open')}>Discuter du chapitre avec ChatGPT</Button>
          {state === 'ask' && <Button variant="soft" onClick={() => setState('later')}>Plus tard</Button>}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2 rounded-xl bg-paper-soft p-3 text-sm ring-1 ring-line" data-testid="chat-discuss">
      <div className="font-semibold">💬 Discuter du chapitre avec ChatGPT</div>
      <p className="muted text-xs">Aperçu de la consigne. Évite d’y ajouter des informations personnelles ou fiscales.</p>
      <label className="flex items-start gap-2">
        <input type="checkbox" className="mt-1 h-5 w-5" checked={include} onChange={(e) => setInclude(e.target.checked)} disabled={!lastAnswer} />
        <span>Joindre une copie anonymisée de ma dernière réponse{lastAnswer ? ' (e-mails, téléphones et liens masqués : relis avant d’envoyer)' : ' (aucune réponse enregistrée pour ce sujet)'}</span>
      </label>
      <textarea ref={ta} readOnly className="input min-h-[160px] font-mono text-xs" value={text} aria-label="Consigne à copier" onFocus={(e) => e.currentTarget.select()} />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={copy}>1 · Copier la consigne</Button>
        <a className="inline-flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-brand underline" href={CHATGPT_URL} target="_blank" rel="noopener noreferrer">2 · Ouvrir ChatGPT ↗</a>
        <button className="text-xs underline" onClick={() => setState('later')}>Plus tard</button>
      </div>
      {status && <p className="text-xs font-semibold" role="status">{status}</p>}
      <details className="rounded-lg border border-line p-2">
        <summary className="cursor-pointer text-xs font-semibold">Au retour (facultatif) : notions fragiles et erreurs repérées</summary>
        <textarea className="input mt-2 min-h-[80px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex. confusion entre points et pourcentage ; limite oubliée…" aria-label="Notions fragiles" />
        <Button variant="soft" className="mt-2" disabled={!notes.trim()} onClick={saveNotes}>Ajouter au carnet d’erreurs</Button>
        {saved && <p className="mt-1 text-xs text-emerald-700">Ajouté au carnet d’erreurs (sur cet appareil). Ce n’est pas une réussite : le chapitre revient dans tes rappels.</p>}
      </details>
    </div>
  );
}

import { useState } from 'react';
import type { Exercise, Page, Session } from '../core/schema';
import { askTeacherPrompt } from '../core/prompts';
import { copyText, CHATGPT_URL } from '../core/io';
import { useStore } from '../state/store';
import { Button, Modal } from './ui';

export function AskTeacherButton(props: { session?: Session; page?: Page; exercise?: Exercise; answer?: unknown; correct?: boolean | null; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          props.compact
            ? 'inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#3d6fb5] hover:bg-eco/10 dark:text-[#8db5ec]'
            : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-eco/10 px-3.5 text-sm font-semibold text-[#3d6fb5] hover:bg-eco/20 dark:text-[#8db5ec]'
        }
      >
        🎓 Demander à mon professeur
      </button>
      {open && <AskTeacherModal {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function AskTeacherModal({ session, page, exercise, answer, correct, onClose }: { session?: Session; page?: Page; exercise?: Exercise; answer?: unknown; correct?: boolean | null; onClose: () => void }) {
  const { progress } = useStore();
  const [difficulty, setDifficulty] = useState('');
  const [copied, setCopied] = useState<null | boolean>(null);
  const text = askTeacherPrompt({ session, page, exercise, answer, correct, difficulty, progress });
  return (
    <Modal open onClose={onClose} title="Demander à mon professeur (ChatGPT)">
      <p className="mb-3 text-sm text-ink-soft dark:text-slate-400">
        Le message ci-dessous sera copié. Ouvrez ensuite ChatGPT et collez-le (appui long → Coller). L’application n’a pas accès à votre compte ChatGPT.
      </p>
      <label className="mb-1 block text-sm font-semibold">Ma difficulté</label>
      <textarea
        value={difficulty}
        onChange={(e) => setDifficulty(e.target.value)}
        rows={3}
        placeholder="Ex. : je ne comprends pas pourquoi on divise par le déflateur…"
        className="input mb-3"
      />
      <details className="mb-4 rounded-xl bg-slate-100 p-3 text-xs dark:bg-white/5">
        <summary className="cursor-pointer font-semibold">Aperçu du message</summary>
        <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap font-sans">{text}</pre>
      </details>
      <div className="flex flex-wrap gap-2">
        <Button onClick={async () => setCopied(await copyText(text))}>📋 Copier le message</Button>
        <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">
          Ouvrir ChatGPT ↗
        </a>
      </div>
      {copied === true && <p className="mt-3 text-sm font-medium text-emerald-600">Copié ! Collez-le dans ChatGPT.</p>}
      {copied === false && <p className="mt-3 text-sm text-rose-600">Copie impossible : sélectionnez le texte de l’aperçu manuellement.</p>}
    </Modal>
  );
}

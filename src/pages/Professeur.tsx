import { useMemo, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { Button, Card, SectionTitle, Badge, cx } from '../components/ui';
import { parseImport, mergePacks, mergeProgress, type ImportResult, type MergeReport } from '../core/merge';
import { copyText, readFileText, shareOrDownload, CHATGPT_URL } from '../core/io';
import { sessionAnalysisPrompt, weeklyReportText } from '../core/prompts';
import { addDays, dayKey, startOfWeek } from '../core/dates';
import { BackupSchema, CONTENT_SCHEMA_VERSION, PROGRESS_SCHEMA_VERSION, type Backup, type Progress } from '../core/schema';
import { sortSessions } from '../core/planning';
import { autoBackup } from '../core/backup';
import { importLibraryPack } from '../core/library';
import { load, save } from '../core/storage';

const FILES = import.meta.glob('../../chatgpt/*.{json,md}', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const ROOT_FILES = import.meta.glob('../../{README,ROADMAP}.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

const FILE_DESC: Record<string, string> = {
  'README.md': 'Présentation, installation et utilisation',
  'ROADMAP.md': 'Feuille de route et fonctionnalités à venir',
  'PEDAGOGICAL_FORMAT.md': 'Consignes pédagogiques pour générer les cours (à donner en premier)',
  'CONTENT_SCHEMA.json': 'Schéma JSON des cours importables',
  'CONTENT_EXAMPLE.json': 'Exemple minimal de pack de cours valide',
  'PROGRESS_SCHEMA.json': 'Schéma JSON de l’export de progression',
  'PROGRESS_EXAMPLE.json': 'Exemple de progression (fictive)',
  'CURRICULUM.json': 'Référentiel pédagogique évolutif (matières, notions, concours)',
  'WEEK_01.json': 'Les vrais cours de la semaine 1',
  'CALENDAR.json': 'Calendrier des concours (format importable)',
  'LIBRARY_SCHEMA.json': 'Schéma JSON de la bibliothèque (QCM, flashcards, cours, ressources, dossiers)',
  'LIBRARY_BASE.json': 'Bibliothèque intégrée (exemple complet : ressources, dossier, flashcards)',
};

export function Professeur() {
  const store = useStore();
  const { progress, sessions, packs, setPacks, update, userLibrary, setLibrary } = store;
  const [raw, setRaw] = useState('');
  const [parsed, setParsed] = useState<ImportResult | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [sessionId, setSessionId] = useState<string>(() => sortSessions(sessions).find((s) => progress.sessions[s.id]?.status === 'terminee')?.id || sessions[0]?.id);

  const analyze = (text: string) => {
    setRaw(text);
    setReport(null);
    setParsed(text.trim() ? parseImport(text) : null);
  };

  const confirm = async (mode?: 'fusion' | 'remplacement') => {
    if (!parsed) return;
    if (parsed.kind === 'content') {
      const { packs: next, report: r } = mergePacks(packs, parsed.packs);
      await setPacks(next);
      setReport(describe(r));
    } else if (parsed.kind === 'calendar') {
      update((p) => ({ ...p, calendarOverrides: [...p.calendarOverrides.filter((e) => !parsed.pack.events.some((u) => u.id === e.id)), ...parsed.pack.events] }));
      setReport(`Calendrier mis à jour : ${parsed.pack.events.length} entrée(s).`);
    } else if (parsed.kind === 'library') {
      await autoBackup('Avant import de bibliothèque', { progress, packs, library: userLibrary });
      let counts: Record<string, number> = {};
      await setLibrary((l) => { const r = importLibraryPack(l, parsed.pack); counts = r.counts; return r.lib; });
      setReport('✓ Bibliothèque mise à jour : ' + Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', '));
    } else if (parsed.kind === 'correction') {
      const exists = progress.writings.some((w) => w.id === parsed.writingId);
      if (exists) update((p) => ({ ...p, writings: p.writings.map((w) => (w.id === parsed.writingId ? { ...w, correction: parsed.correction } : w)) }));
      setReport(exists ? '✓ Correction enregistrée sur la rédaction.' : 'Rédaction introuvable (identifiant inconnu sur cet appareil).');
    } else if (parsed.kind === 'backup' || parsed.kind === 'progress') {
      await autoBackup('Avant restauration', { progress, packs, library: userLibrary });
      const incoming: Progress = parsed.kind === 'backup' ? parsed.backup.progress : parsed.progress;
      if (mode === 'remplacement') update(() => incoming);
      else update((p) => mergeProgress(p, incoming));
      if (parsed.kind === 'backup' && parsed.backup.packs.length) {
        const { packs: next } = mergePacks(packs, parsed.backup.packs);
        await setPacks(next);
      }
      if (parsed.kind === 'backup' && parsed.backup.library) {
        const lib = parsed.backup.library;
        await setLibrary((l) => (mode === 'remplacement' ? lib : importLibraryPack(l, { type: 'library', schemaVersion: '1.1', items: lib.items }).lib));
        for (const [id, dataUrl] of Object.entries(parsed.backup.files || {})) {
          if (!(await load(`file:${id}`))) await save(`file:${id}`, await (await fetch(dataUrl)).blob());
        }
      }
      setReport(mode === 'remplacement' ? 'Sauvegarde restaurée (remplacement).' : 'Sauvegarde fusionnée : aucune donnée existante n’a été supprimée.');
    }
    setParsed(null);
    setRaw('');
  };

  const backup = async (): Promise<Backup> => {
    const files: Record<string, string> = {};
    for (const f of userLibrary.items.files) {
      const blob = await load<Blob>(`file:${f.id}`);
      if (blob) files[f.id] = await blobToDataUrl(blob);
    }
    return BackupSchema.parse({ type: 'backup', schemaVersion: PROGRESS_SCHEMA_VERSION, exportedAt: new Date().toISOString(), app: 'objectif-2027', progress: { ...progress, exportedAt: new Date().toISOString() }, packs, library: userLibrary, files });
  };

  const exportFile = async (kind: 'progression' | 'sauvegarde') => {
    const data = kind === 'sauvegarde' ? await backup() : { ...progress, exportedAt: new Date().toISOString() };
    const name = `objectif2027-${kind}-${dayKey(Date.now())}.json`;
    const r = await shareOrDownload(name, JSON.stringify(data, null, 2));
    setMsg(r === 'partage' ? 'Choisissez « Enregistrer dans Fichiers » puis iCloud Drive.' : r === 'telechargement' ? `Fichier ${name} téléchargé (app Fichiers → Téléchargements).` : null);
  };

  const session = sessions.find((s) => s.id === sessionId);
  const ws = startOfWeek(Date.now());

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Mon professeur ChatGPT</h1>
        <p className="muted mt-1">L’application ne se connecte pas à ChatGPT : vous copiez-collez les messages et les fichiers JSON. Vos données restent sur cet iPad.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card accent="#5189D5">
          <div className="mb-1 font-bold">📤 Faire analyser une séance</div>
          <p className="muted mb-3 text-sm">Exporte vos réponses exactes, vos temps et votre auto-évaluation.</p>
          <select className="input mb-2" value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
            {sortSessions(sessions).map((s) => <option key={s.id} value={s.id}>S{s.week} · {s.title}{progress.sessions[s.id]?.status === 'terminee' ? ' ✓' : ''}</option>)}
          </select>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!session} onClick={async () => setMsg((await copyText(sessionAnalysisPrompt(session!, progress))) ? 'Analyse copiée : collez-la dans ChatGPT.' : 'Copie impossible.')}>📋 Copier</Button>
            <a href={CHATGPT_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">Ouvrir ChatGPT ↗</a>
          </div>
        </Card>
        <Card accent="#4CAAA8">
          <div className="mb-1 font-bold">🧾 Bilan lisible</div>
          <p className="muted mb-3 text-sm">Résumé de la semaine en texte clair, à coller directement dans ChatGPT.</p>
          <div className="flex flex-wrap gap-2">
            <Button color="#4CAAA8" onClick={async () => setMsg((await copyText(weeklyReportText(progress, sessions, ws, addDays(ws, 7), 'hebdomadaire'))) ? 'Bilan copié.' : 'Copie impossible.')}>📋 Bilan de la semaine</Button>
            <Button variant="soft" onClick={async () => setMsg((await copyText(nextWeekPrompt(progress, sessions.length))) ? 'Demande copiée.' : 'Copie impossible.')}>📋 Demander la semaine suivante</Button>
          </div>
        </Card>
      </div>
      {msg && <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">{msg}</div>}

      <section>
        <SectionTitle>📥 Importer des cours, un calendrier ou une sauvegarde</SectionTitle>
        <Card>
          <p className="muted mb-3 text-sm">Collez le JSON fourni par ChatGPT (un pack, ou une liste de packs pour plusieurs séances ou semaines), ou choisissez un fichier. Les nouveaux cours n’effacent jamais vos résultats.</p>
          <textarea className="input min-h-[140px] font-mono !text-xs" placeholder='{"type": "content", ...}' value={raw} onChange={(e) => analyze(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="soft" onClick={async () => { try { analyze(await navigator.clipboard.readText()); } catch { setMsg('Collez manuellement dans la zone (appui long → Coller).'); } }}>Coller</Button>
            <Button variant="soft" onClick={() => fileRef.current?.click()}>Choisir un fichier…</Button>
            <input ref={fileRef} type="file" accept="application/json,.json,text/plain" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) analyze(await readFileText(f)); e.target.value = ''; }} />
          </div>
          {parsed && <ImportPreview parsed={parsed} onConfirm={confirm} />}
          {report && <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100">{report}</pre>}
        </Card>
        {packs.length > 0 && (
          <Card className="mt-3">
            <div className="mb-2 font-bold">Cours importés</div>
            {packs.map((p) => (
              <div key={p.packId} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0 dark:border-white/5">
                <span><b>{p.title}</b> <span className="muted">· v{p.version} · {p.sessions.length} séance(s) · {p.createdAt.slice(0, 10)}</span></span>
                <button className="text-xs text-rose-600" onClick={async () => { if (confirmDelete(p.title)) await setPacks(packs.filter((x) => x.packId !== p.packId)); }}>Retirer</button>
              </div>
            ))}
            <p className="muted mt-2 text-xs">Retirer un pack masque ses séances mais conserve vos résultats : ils réapparaissent si vous le réimportez.</p>
          </Card>
        )}
      </section>

      <section>
        <SectionTitle>💾 Exporter mes données</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <div className="font-bold">Progression (JSON)</div>
            <p className="muted mb-3 text-sm">Pour une analyse approfondie par ChatGPT (format PROGRESS_SCHEMA.json).</p>
            <Button variant="soft" onClick={() => exportFile('progression')}>Exporter la progression</Button>
          </Card>
          <Card>
            <div className="font-bold">Sauvegarde complète</div>
            <p className="muted mb-3 text-sm">Progression, planning, rédactions et corrections, flashcards, bibliothèque (cours, QCM, ressources, PDF) et cours importés. À enregistrer dans Fichiers / iCloud Drive chaque semaine.</p>
            <Button onClick={() => exportFile('sauvegarde')}>Exporter une sauvegarde</Button>
          </Card>
        </div>
        <p className="muted mt-2 text-xs">Ne publiez jamais ces fichiers dans le dépôt GitHub : ils contiennent vos réponses personnelles.</p>
      </section>

      <section>
        <SectionTitle>📁 Fichiers à fournir à ChatGPT</SectionTitle>
        <p className="muted -mt-1 mb-3 text-sm">Joignez-les dans une conversation (trombone → Fichiers) ou copiez leur contenu. Commencez par PEDAGOGICAL_FORMAT.md, CONTENT_SCHEMA.json et CURRICULUM.json.</p>
        <FileList />
      </section>
    </div>
  );
}

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
}

function confirmDelete(title: string) {
  return window.confirm(`Retirer le pack « ${title} » ? Vos résultats sont conservés.`);
}

function describe(r: MergeReport) {
  return [
    `✓ Import terminé.`,
    r.added.length ? `Nouvelles séances (${r.added.length}) : ${r.added.join(', ')}` : '',
    r.updated.length ? `Séances mises à jour (${r.updated.length}) : ${r.updated.join(', ')} — vos résultats sont conservés.` : '',
    r.ignored.length ? `Ignorées (version plus ancienne que celle installée) : ${r.ignored.join(', ')}` : '',
  ].filter(Boolean).join('\n');
}

function ImportPreview({ parsed, onConfirm }: { parsed: ImportResult; onConfirm: (m?: 'fusion' | 'remplacement') => void }) {
  if (parsed.kind === 'error') return <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-rose-50 p-3 text-sm text-rose-900 dark:bg-rose-500/10 dark:text-rose-100">{parsed.message}</pre>;
  return (
    <div className="mt-3 rounded-xl bg-slate-100 p-3 text-sm dark:bg-white/5">
      {parsed.kind === 'content' && (
        <>
          <div className="mb-2 font-semibold">✓ {parsed.packs.length} pack(s) de cours valide(s)</div>
          <ul className="mb-3 space-y-1">
            {parsed.packs.flatMap((p) => p.sessions.map((s) => (
              <li key={p.packId + s.id}>• S{s.week} J{s.day} — {s.title} <span className="muted">({s.durationMin} min, {s.pages.length} pages, {s.status})</span></li>
            )))}
          </ul>
          <Button onClick={() => onConfirm()}>Importer</Button>
        </>
      )}
      {parsed.kind === 'library' && (
        <>
          <div className="mb-2 font-semibold">✓ Bibliothèque valide : {Object.entries(parsed.pack.items).map(([k, v]) => `${(v as unknown[]).length} ${k}`).join(', ')}</div>
          <Button onClick={() => onConfirm()}>Importer</Button>
        </>
      )}
      {parsed.kind === 'correction' && (
        <>
          <div className="mb-2 font-semibold">✓ Correction de rédaction ({parsed.correction.note ?? '—'}/20)</div>
          <Button onClick={() => onConfirm()}>Enregistrer la correction</Button>
        </>
      )}
      {parsed.kind === 'calendar' && (
        <>
          <div className="mb-2 font-semibold">✓ Mise à jour du calendrier : {parsed.pack.events.length} entrée(s)</div>
          <Button onClick={() => onConfirm()}>Importer</Button>
        </>
      )}
      {(parsed.kind === 'backup' || parsed.kind === 'progress') && (
        <>
          <div className="mb-2 font-semibold">✓ {parsed.kind === 'backup' ? 'Sauvegarde complète' : 'Progression'} valide</div>
          <p className="muted mb-3">« Fusionner » ajoute ce qui manque sans rien supprimer. « Remplacer » restaure exactement le fichier.</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onConfirm('fusion')}>Fusionner</Button>
            <Button variant="danger" onClick={() => window.confirm('Remplacer toute la progression actuelle par ce fichier ?') && onConfirm('remplacement')}>Remplacer</Button>
          </div>
        </>
      )}
    </div>
  );
}

function FileList() {
  const entries = useMemo(() => {
    const all = { ...ROOT_FILES, ...FILES };
    return Object.entries(all)
      .map(([path, loader]) => ({ name: path.split('/').pop()!, loader }))
      .sort((a, b) => order(a.name) - order(b.name));
  }, []);
  const [state, setState] = useState<Record<string, string>>({});
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {entries.map(({ name, loader }) => (
        <Card key={name} className="!p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-mono text-sm font-bold">{name}</div>
              <div className="muted text-xs">{FILE_DESC[name] || ''}</div>
            </div>
            <Badge color={name.endsWith('.md') ? '#8395AC' : '#5189D5'}>{name.endsWith('.md') ? 'MD' : 'JSON'}</Badge>
          </div>
          <div className="mt-3 flex gap-2">
            <button className="min-h-[40px] rounded-lg bg-slate-100 px-3 text-xs font-semibold dark:bg-white/10" onClick={async () => { const t = await loader(); const ok = await copyText(t); setState((s) => ({ ...s, [name]: ok ? 'copié' : 'échec' })); }}>📋 Copier</button>
            <button className="min-h-[40px] rounded-lg bg-slate-100 px-3 text-xs font-semibold dark:bg-white/10" onClick={async () => { const t = await loader(); await shareOrDownload(name, t, name.endsWith('.md') ? 'text/markdown' : 'application/json'); }}>⬇︎ Enregistrer / partager</button>
            {state[name] && <span className={cx('self-center text-xs', state[name] === 'copié' ? 'text-emerald-600' : 'text-rose-600')}>{state[name]}</span>}
          </div>
        </Card>
      ))}
    </div>
  );
}

function order(n: string) {
  const o = ['PEDAGOGICAL_FORMAT.md', 'CONTENT_SCHEMA.json', 'LIBRARY_SCHEMA.json', 'CURRICULUM.json', 'CONTENT_EXAMPLE.json', 'LIBRARY_BASE.json', 'WEEK_01.json', 'PROGRESS_SCHEMA.json', 'PROGRESS_EXAMPLE.json', 'CALENDAR.json', 'README.md', 'ROADMAP.md'];
  const i = o.indexOf(n);
  return i < 0 ? 99 : i;
}

function nextWeekPrompt(p: Progress, nbSessions: number) {
  return [
    'Tu es mon professeur particulier. Mes deux objectifs principaux, au même niveau : le concours d’administrateur territorial (INET) et le recrutement de cadre de la Banque de France (tests d’aptitude, étude de dossier, anglais, économie et culture financière ; écrit prévu le 20 mars 2027, date à vérifier). Méthode exigeante de classe préparatoire ECG pour l’économie et la géopolitique.',
    '',
    `J’utilise l’application « Objectif 2027 » (schéma de contenu v${CONTENT_SCHEMA_VERSION}). J’ai actuellement ${nbSessions} séances installées.`,
    'Je te joins : PEDAGOGICAL_FORMAT.md, CONTENT_SCHEMA.json, CURRICULUM.json, CONTENT_EXAMPLE.json et mon bilan / export de progression.',
    '',
    'Génère la semaine suivante sous forme d’UN SEUL objet JSON de type "content" (ou une liste de packs) strictement conforme au schéma :',
    '- disponibilités : ' + p.availability.weekly.map((m, i) => `${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'][i]} ${m} min`).join(' ; ') + ' (objectif : 2 h par jour, 5 jours par semaine) ;',
    '- objectifs en heures : ' + p.goals.filter((g) => g.active && g.track !== 'partiels').map((g) => `${g.name} ${g.hours} h avant le ${g.deadline}`).join(' ; ') + ' ;',
    '- renseigne le champ "goal" de chaque séance (bdf-aptitude, bdf-dossier, bdf-anglais, bdf-eco, inet, darija) ;',
    '- adapte les séances à mes résultats et à mes notions fragiles ;',
    '- respecte la structure pédagogique obligatoire (introduction → … → échange avec ChatGPT), la somme des durées de pages = durée de séance ;',
    '- identifiants uniques (ex. s02-lun-eco), week = 2, prérequis cohérents ;',
    '- n’invente aucune référence : marque "verified": false ce que tu n’as pas vérifié, "status": "provisoire" ;',
    '- réponds uniquement avec le JSON dans un bloc de code, sans commentaire.',
  ].join('\n');
}

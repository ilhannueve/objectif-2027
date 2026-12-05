import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Button, Card, SectionTitle, Segmented } from '../components/ui';
import type { Settings } from '../core/schema';
import { emptyProgress } from '../core/defaults';
import { requestPersistence, save } from '../core/storage';
import { emptyLibrary } from '../core/library';
import { listAutoBackups, readAutoBackup, autoBackup, type AutoBackup } from '../core/backup';
import { shareOrDownload } from '../core/io';
import { formatDateFr } from '../core/dates';

export function Reglages() {
  const { progress, setSettings, update, setPacks, packs, userLibrary, timerStop, setLibrary } = useStore();
  const [backups, setBackups] = useState<AutoBackup[]>([]);
  useEffect(() => { listAutoBackups().then(setBackups); }, []);
  const s = progress.settings;
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [usage, setUsage] = useState<string>('');
  const [confirm, setConfirm] = useState('');

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
    navigator.storage?.estimate?.().then((e) => setUsage(e.usage ? `${(e.usage / 1024 / 1024).toFixed(1)} Mo utilisés` : '')).catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6 pb-8 pt-2">
      <header>
        <h1 className="h1">Réglages</h1>
      </header>

      <Card>
        <SectionTitle>Affichage</SectionTitle>
        <div className="space-y-4">
          <div>
            <div className="mb-1 text-sm font-semibold">Thème</div>
            <Segmented<Settings['theme']> value={s.theme} onChange={(theme) => setSettings({ theme })} options={[{ value: 'clair', label: '☀️ Clair' }, { value: 'sombre', label: '🌙 Sombre' }, { value: 'systeme', label: 'Automatique' }]} />
          </div>
          <div>
            <div className="mb-1 text-sm font-semibold">Taille du texte : {Math.round(s.fontScale * 100)} %</div>
            <input type="range" min={0.8} max={1.6} step={0.05} value={s.fontScale} onChange={(e) => setSettings({ fontScale: Number(e.target.value) })} className="w-full max-w-md" />
            <p className="muted mt-1 font-serif">Aperçu : la croissance économique mesure l’augmentation durable de la production.</p>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Chronomètre</SectionTitle>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5" checked={s.autoStartTimer} onChange={(e) => setSettings({ autoStartTimer: e.target.checked })} />
          Démarrer automatiquement le chronomètre à l’ouverture d’une séance
        </label>
        <label className="mt-3 block text-sm font-semibold">
          Suggérer une pause après (minutes, 0 = jamais)
          <input type="number" min={0} inputMode="numeric" className="input mt-1 !w-32" value={s.pauseReminderMin} onChange={(e) => setSettings({ pauseReminderMin: Math.max(0, Number(e.target.value) || 0) })} />
        </label>
      </Card>

      <Card>
        <SectionTitle>Données et sauvegardes</SectionTitle>
        <p className="mb-2 text-sm">Vos données sont enregistrées automatiquement sur cet iPad (IndexedDB) et ne sont envoyées nulle part. {usage}</p>
        <p className="mb-3 text-sm">
          Stockage protégé contre l’effacement automatique : <b>{persisted === null ? 'inconnu' : persisted ? 'oui' : 'non'}</b>
          {!persisted && <button className="ml-2 font-semibold text-eco" onClick={async () => setPersisted(await requestPersistence())}>Demander</button>}
        </p>
        <div className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-400/10 dark:text-amber-100">
          Safari peut effacer les données d’un site non utilisé pendant plusieurs semaines. Installez l’application sur l’écran d’accueil (cela protège mieux les données) et exportez une sauvegarde vers iCloud Drive chaque semaine.
        </div>
        <Link to="/professeur"><Button variant="soft">Exporter ou restaurer une sauvegarde →</Button></Link>
      </Card>

      <Card>
        <SectionTitle>Sauvegardes automatiques</SectionTitle>
        <p className="muted -mt-2 mb-3 text-sm">Créées sur l’iPad avant chaque mise à jour des données, import ou restauration (les 8 dernières sont conservées).</p>
        {backups.length ? backups.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0 dark:border-white/5">
            <span>{formatDateFr(b.at, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} · {b.reason}</span>
            <button className="text-xs font-semibold text-eco" onClick={async () => { const j = await readAutoBackup(b.id); if (j) await shareOrDownload(`objectif2027-autosauvegarde-${b.at}.json`, j); }}>Télécharger</button>
          </div>
        )) : <div className="muted text-sm">Aucune pour l’instant.</div>}
        <Button variant="soft" className="mt-3" onClick={async () => { await autoBackup('Sauvegarde manuelle', { progress, packs, library: userLibrary }); setBackups(await listAutoBackups()); }}>Créer une sauvegarde locale maintenant</Button>
      </Card>

      <Card>
        <SectionTitle>Réinitialisation</SectionTitle>
        <p className="muted mb-2 text-sm">Efface toute la progression et vos contenus ajoutés sur cet appareil (les cours intégrés restent). Une sauvegarde locale est créée automatiquement juste avant ; exportez aussi une sauvegarde. Tapez EFFACER pour confirmer.</p>
        <div className="flex flex-wrap gap-2">
          <input className="input !w-40" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="EFFACER" />
          <Button variant="danger" disabled={confirm !== 'EFFACER'} onClick={async () => { await autoBackup('Avant réinitialisation', { progress, packs, library: userLibrary }); timerStop(); const fresh = emptyProgress(); update(() => fresh); await save('progress', fresh); await setPacks([]); await setLibrary(() => emptyLibrary()); setConfirm(''); window.location.reload(); }}>Tout effacer</Button>
        </div>
      </Card>

      <Card>
        <SectionTitle>À propos</SectionTitle>
        <p className="text-sm">Objectif 2027 · version {__APP_VERSION__} · cahier interactif hors connexion. Aucune API payante, aucun compte, aucune donnée transmise.</p>
        <p className="muted mt-1 text-xs">Les contenus « provisoires » doivent être vérifiés ; les références juridiques et statistiques sont à confirmer sur Légifrance, l’INSEE et les sites officiels.</p>
      </Card>
    </div>
  );
}

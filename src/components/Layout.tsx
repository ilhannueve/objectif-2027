import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../state/store';
import { cx } from './ui';
import { TimerPill, FreeTimerButton } from './TimerPill';
import { useRegisterSW } from 'virtual:pwa-register/react';

const NAV: { to: string; label: string; icon: string; main?: boolean; section?: string }[] = [
  { to: '/', label: 'Accueil', icon: '🏠', main: true, section: 'Pilotage' },
  { to: '/journee', label: 'Ma journée', icon: '☀️', main: true },
  { to: '/partiels', label: 'Partiels', icon: '🎓' },
  { to: '/planning', label: 'Planning', icon: '🗓️', main: true },
  { to: '/prepa/inet', label: 'INET', icon: '🏛️', section: 'Préparations' },
  { to: '/prepa/bdf', label: 'Banque de France', icon: '🏦' },
  { to: '/matieres', label: 'Matières', icon: '📖' },
  { to: '/masters', label: 'Masters et IAE', icon: '🎯', section: 'Candidatures' },
  { to: '/entrainement', label: 'Entraînement', icon: '✅', main: true, section: 'S’entraîner' },
  { to: '/aptitude', label: 'Tests d’aptitude', icon: '🧠' },
  { to: '/redactions', label: 'Rédactions', icon: '✍️' },
  { to: '/dossiers', label: 'Dossiers d’actualité', icon: '🗞️' },
  { to: '/revisions', label: 'Révisions espacées', icon: '🔁' },
  { to: '/progression', label: 'Progression', icon: '📊', section: 'Suivi' },
  { to: '/chronos', label: 'Chronos', icon: '⏱️' },
  { to: '/calendrier', label: 'Calendrier', icon: '📅' },
  { to: '/ressources', label: 'Ressources', icon: '🔗', section: 'Contenus' },
  { to: '/bibliotheque', label: 'Bibliothèque', icon: '📚' },
  { to: '/carnet', label: 'Carnets', icon: '📒' },
  { to: '/parcours', label: 'Toutes les séances', icon: '🧾' },
  { to: '/professeur', label: 'ChatGPT', icon: '🎓' },
  { to: '/reglages', label: 'Réglages', icon: '⚙️' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { progress } = useStore();
  const [more, setMore] = useState(false);
  const loc = useLocation();
  const inReader = loc.pathname.startsWith('/seance/');

  useEffect(() => setMore(false), [loc.pathname]);

  // Thème et taille du texte
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = progress.settings.theme === 'sombre' || (progress.settings.theme === 'systeme' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#14161d' : '#ffffff');
    };
    apply();
    root.style.setProperty('--font-scale', String(progress.settings.fontScale));
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [progress.settings.theme, progress.settings.fontScale]);

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-paper-dark dark:text-slate-100">
      {/* Barre latérale (iPad paysage / grand écran) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white px-3 pb-4 pt-[max(env(safe-area-inset-top),1rem)] backdrop-blur dark:border-white/5 dark:bg-white/[.02] lg:flex">
        <div className="mb-6 flex items-center gap-2.5 px-3">
          <Logo />
          <div>
            <div className="text-[15px] font-extrabold leading-tight">Objectif 2027</div>
            <div className="text-[11px] text-ink-soft dark:text-slate-400">Cahier interactif</div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
          {NAV.map((n) => (
            <div key={n.to}>
            {n.section && <div className="mb-1 mt-3 px-3 text-[10px] font-bold uppercase tracking-wider text-ink-soft first:mt-0 dark:text-slate-500">{n.section}</div>}
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) => cx('flex min-h-[38px] items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition', isActive ? 'bg-brand-soft font-semibold text-brand-deep dark:bg-eco/20 dark:text-[#9cc0f0]' : 'text-ink-soft hover:bg-paper-soft dark:text-slate-300 dark:hover:bg-white/5')}
            >
              <span className="text-base" aria-hidden>{n.icon}</span>
              {n.label}
            </NavLink>
            </div>
          ))}
        </nav>
        <FreeTimerButton />
        <TimerPill />
      </aside>

      <main className={cx('lg:pl-60', !inReader && 'pb-28 lg:pb-10')}>
        <div className={cx('mx-auto px-4 pt-[max(env(safe-area-inset-top),1rem)] sm:px-6', inReader ? 'max-w-4xl' : 'max-w-6xl')}>{children}</div>
      </main>

      {/* Barre d'onglets (iPad portrait / téléphone) */}
      {!inReader && (
        <>
          <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+4.6rem)] right-3 z-30 lg:hidden">
            <TimerPill floating />
          </div>
          <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-white/10 dark:bg-[#171a22]/90 lg:hidden">
            <div className="mx-auto flex max-w-2xl justify-around">
              {NAV.filter((n) => n.main).map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cx('flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold', isActive ? 'text-brand dark:text-[#9cc0f0]' : 'text-ink-soft dark:text-slate-400')}>
                  <span className="text-xl" aria-hidden>{n.icon}</span>
                  {n.label}
                </NavLink>
              ))}
              <button onClick={() => setMore((m) => !m)} className="flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink-soft dark:text-slate-400">
                <span className="text-xl" aria-hidden>☰</span>Plus
              </button>
            </div>
          </nav>
          {more && (
            <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setMore(false)}>
              <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+4.4rem)] right-3 grid max-h-[70vh] w-72 grid-cols-2 gap-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-2xl animate-pop dark:bg-[#1f2330]" onClick={(e) => e.stopPropagation()}>
                {NAV.filter((n) => !n.main).map((n) => (
                  <NavLink key={n.to} to={n.to} className="flex min-h-[46px] items-center gap-2 rounded-xl px-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-white/5">
                    <span className="text-lg">{n.icon}</span>
                    {n.label}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      <UpdateBanner />
    </div>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#2F5BEA" />
      <rect x="10" y="40" width="9" height="14" rx="3" fill="#E6A14E" />
      <rect x="22" y="32" width="9" height="22" rx="3" fill="#4CAAA8" />
      <rect x="34" y="24" width="9" height="30" rx="3" fill="#D77878" />
      <rect x="46" y="12" width="9" height="42" rx="3" fill="#fff" />
    </svg>
  );
}

function UpdateBanner() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();
  useEffect(() => {
    if (!offlineReady) return;
    const h = setTimeout(() => setOfflineReady(false), 4000);
    return () => clearTimeout(h);
  }, [offlineReady, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div className="fixed left-1/2 top-[max(env(safe-area-inset-top),0.75rem)] z-[70] flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-xl dark:bg-white dark:text-ink">
      {needRefresh ? (
        <>
          <span>Nouvelle version disponible.</span>
          <button className="rounded-lg bg-eco px-3 py-1.5 font-semibold text-white" onClick={() => updateServiceWorker(true)}>Mettre à jour</button>
          <button onClick={() => setNeedRefresh(false)} aria-label="Plus tard">✕</button>
        </>
      ) : (
        <>
          <span>✓ Prêt à fonctionner hors connexion.</span>
          <button onClick={() => setOfflineReady(false)} aria-label="Fermer">✕</button>
        </>
      )}
    </div>
  );
}

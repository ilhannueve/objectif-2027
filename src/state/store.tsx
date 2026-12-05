import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Attempt, CalendarEvent, ContentPack, Progress, Session, Settings, Activity, LibraryState, LibraryItems } from '../core/schema';
import { ProgressSchema, LibraryStateSchema } from '../core/schema';
import { migrateProgress } from '../core/goals';
import { autoBackup } from '../core/backup';
import { mergeLibrary, emptyLibrary } from '../core/library';
import { emptyProgress } from '../core/defaults';
import { closeSegment, idleTimer, type TimerState } from '../core/time';
import { load, save, requestPersistence } from '../core/storage';
import { BUILTIN_CALENDAR, BUILTIN_PACKS, BUILTIN_LIBRARY } from '../content';
import { mergeCalendar, resolveSessions } from '../core/merge';

interface State {
  progress: Progress;
  timer: TimerState;
  packs: ContentPack[];
  library: LibraryState;
  loaded: boolean;
}

type Action =
  | { type: 'LOADED'; progress: Progress; packs: ContentPack[]; library: LibraryState }
  | { type: 'SET_LIBRARY'; library: LibraryState }
  | { type: 'TIMER'; op: 'meta'; goal: string | null; activity: Activity; now: number }
  | { type: 'UPDATE'; fn: (p: Progress) => Progress }
  | { type: 'SET_PACKS'; packs: ContentPack[] }
  | { type: 'TIMER'; op: 'start'; sessionId: string | null; pageId: string | null; subject: string | null; goal: string | null; activity: Activity; now: number }
  | { type: 'TIMER'; op: 'page'; pageId: string | null; activity?: Activity; now: number }
  | { type: 'TIMER'; op: 'pause' | 'resume' | 'stop' | 'checkpoint'; now: number };

function commit(p: Progress, t: TimerState, now: number): Progress {
  const entries = closeSegment(t, now);
  return entries.length ? { ...p, timeEntries: [...p.timeEntries, ...entries] } : p;
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'LOADED':
      return { ...s, progress: a.progress, packs: a.packs, library: a.library, loaded: true };
    case 'SET_LIBRARY':
      return { ...s, library: a.library };
    case 'UPDATE':
      return { ...s, progress: a.fn(s.progress) };
    case 'SET_PACKS':
      return { ...s, packs: a.packs };
    case 'TIMER': {
      const t = s.timer;
      switch (a.op) {
        case 'start': {
          const progress = commit(s.progress, t, a.now);
          return { ...s, progress, timer: { sessionId: a.sessionId, pageId: a.pageId, subject: a.subject, goal: a.goal, activity: a.activity, segmentStart: a.now, status: 'en-cours' } };
        }
        case 'meta': {
          if (t.status === 'en-cours') return { ...s, progress: commit(s.progress, t, a.now), timer: { ...t, goal: a.goal, activity: a.activity, segmentStart: a.now } };
          return { ...s, timer: { ...t, goal: a.goal, activity: a.activity } };
        }
        case 'page': {
          if (t.status === 'en-cours') {
            return { ...s, progress: commit(s.progress, t, a.now), timer: { ...t, pageId: a.pageId, activity: a.activity ?? t.activity, segmentStart: a.now } };
          }
          return { ...s, timer: { ...t, pageId: a.pageId, activity: a.activity ?? t.activity } };
        }
        case 'checkpoint':
          if (t.status !== 'en-cours') return s;
          return { ...s, progress: commit(s.progress, t, a.now), timer: { ...t, segmentStart: a.now } };
        case 'pause':
          if (t.status !== 'en-cours') return s;
          return { ...s, progress: commit(s.progress, t, a.now), timer: { ...t, segmentStart: null, status: 'pause' } };
        case 'resume':
          if (t.status === 'en-cours' || t.status === 'arrete') return s;
          return { ...s, timer: { ...t, segmentStart: a.now, status: 'en-cours' } };
        case 'stop':
          return { ...s, progress: commit(s.progress, t, a.now), timer: idleTimer };
      }
    }
  }
  return s;
}

export interface Store {
  loaded: boolean;
  progress: Progress;
  timer: TimerState;
  packs: ContentPack[];
  sessions: Session[];
  calendar: CalendarEvent[];
  now: number;
  autoPaused: boolean;
  update: (fn: (p: Progress) => Progress) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setPacks: (packs: ContentPack[]) => Promise<void>;
  timerStart: (sessionId: string | null, pageId: string | null, subject: string | null, goal?: string | null, activity?: Activity) => void;
  timerPage: (pageId: string | null, activity?: Activity) => void;
  timerMeta: (goal: string | null, activity: Activity) => void;
  library: LibraryItems;
  userLibrary: LibraryState;
  setLibrary: (fn: (l: LibraryState) => LibraryState) => Promise<void>;
  migrationNotes: string[];
  dismissMigrationNotes: () => void;
  timerPause: () => void;
  timerResume: () => void;
  timerStop: () => void;
  recordAttempt: (a: Omit<Attempt, 'id' | 'at'>) => Attempt;
  dismissAutoPause: () => void;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider manquant');
  return s;
}

const CHECKPOINT_MS = 20_000;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { progress: emptyProgress(), timer: idleTimer, packs: [], library: emptyLibrary(), loaded: false });
  const [migrationNotes, setMigrationNotes] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now());
  const [autoPaused, setAutoPaused] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Chargement initial
  useEffect(() => {
    (async () => {
      const raw = await load<unknown>('progress');
      const packs = ((await load<ContentPack[]>('packs')) || []) as ContentPack[];
      let progress = emptyProgress();
      if (raw) {
        const r = ProgressSchema.safeParse(raw);
        if (r.success) progress = r.data;
        else {
          console.warn('Progression invalide, tentative de récupération', r.error);
          progress = { ...emptyProgress(), ...(raw as object) } as Progress;
        }
      }
      // Migration sans perte, précédée d'une sauvegarde automatique
      const mig = migrateProgress(progress);
      if (mig.changed) {
        if (raw) await autoBackup('Avant mise à jour des données (v' + (progress.dataVersion ?? 1) + ' → v' + mig.progress.dataVersion + ')', { progress: raw, packs });
        progress = mig.progress;
        await save('progress', progress);
        if (raw) setMigrationNotes(mig.notes);
      }
      const rawLib = await load<unknown>('library');
      const libParsed = rawLib ? LibraryStateSchema.safeParse(rawLib) : null;
      const library = libParsed?.success ? libParsed.data : emptyLibrary();
      dispatch({ type: 'LOADED', progress, packs, library });
      requestPersistence();
    })();
  }, []);

  // Sauvegarde automatique (anti-rebond)
  useEffect(() => {
    if (!state.loaded) return;
    const h = setTimeout(() => save('progress', state.progress), 300);
    return () => clearTimeout(h);
  }, [state.progress, state.loaded]);

  // Horloge d'affichage + points de sauvegarde du chronomètre
  useEffect(() => {
    const running = state.timer.status === 'en-cours';
    const tick = setInterval(() => setNow(Date.now()), running ? 1000 : 15000);
    const cp = running ? setInterval(() => dispatch({ type: 'TIMER', op: 'checkpoint', now: Date.now() }), CHECKPOINT_MS) : undefined;
    return () => {
      clearInterval(tick);
      if (cp) clearInterval(cp);
    };
  }, [state.timer.status]);

  // Pause automatique quand l'application passe en arrière-plan
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && stateRef.current.timer.status === 'en-cours') {
        dispatch({ type: 'TIMER', op: 'pause', now: Date.now() });
        setAutoPaused(true);
        // sauvegarde immédiate (l'app peut être tuée)
        setTimeout(() => save('progress', stateRef.current.progress), 0);
      }
    };
    const onPageHide = () => {
      if (stateRef.current.timer.status === 'en-cours') dispatch({ type: 'TIMER', op: 'pause', now: Date.now() });
      setTimeout(() => save('progress', stateRef.current.progress), 0);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => dispatch({ type: 'UPDATE', fn }), []);
  const setSettings = useCallback((patch: Partial<Settings>) => update((p) => ({ ...p, settings: { ...p.settings, ...patch } })), [update]);
  const setPacks = useCallback(async (packs: ContentPack[]) => {
    dispatch({ type: 'SET_PACKS', packs });
    await save('packs', packs);
  }, []);

  const sessions = useMemo(() => resolveSessions(BUILTIN_PACKS, state.packs), [state.packs]);
  const library = useMemo(() => mergeLibrary(BUILTIN_LIBRARY, state.library), [state.library]);
  const stateRefLib = useRef(state.library);
  stateRefLib.current = state.library;
  const setLibrary = useCallback(async (fn: (l: LibraryState) => LibraryState) => {
    const next = fn(stateRefLib.current);
    stateRefLib.current = next;
    dispatch({ type: 'SET_LIBRARY', library: next });
    await save('library', next);
  }, []);
  const calendar = useMemo(() => mergeCalendar(BUILTIN_CALENDAR, state.progress.calendarOverrides), [state.progress.calendarOverrides]);

  const store: Store = {
    loaded: state.loaded,
    progress: state.progress,
    timer: state.timer,
    packs: state.packs,
    sessions,
    calendar,
    now,
    autoPaused,
    update,
    setSettings,
    setPacks,
    timerStart: (sessionId, pageId, subject, goal = null, activity = 'autre') => {
      setAutoPaused(false);
      dispatch({ type: 'TIMER', op: 'start', sessionId, pageId, subject, goal, activity, now: Date.now() });
    },
    timerPage: (pageId, activity) => dispatch({ type: 'TIMER', op: 'page', pageId, activity, now: Date.now() }),
    timerMeta: (goal, activity) => dispatch({ type: 'TIMER', op: 'meta', goal, activity, now: Date.now() }),
    library,
    userLibrary: state.library,
    setLibrary,
    migrationNotes,
    dismissMigrationNotes: () => setMigrationNotes([]),
    timerPause: () => dispatch({ type: 'TIMER', op: 'pause', now: Date.now() }),
    timerResume: () => {
      setAutoPaused(false);
      dispatch({ type: 'TIMER', op: 'resume', now: Date.now() });
    },
    timerStop: () => {
      setAutoPaused(false);
      dispatch({ type: 'TIMER', op: 'stop', now: Date.now() });
    },
    recordAttempt: (a) => {
      const attempt: Attempt = { ...a, id: `a_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now() };
      update((p) => ({ ...p, attempts: [...p.attempts, attempt] }));
      return attempt;
    },
    dismissAutoPause: () => setAutoPaused(false),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Attempt, CalendarEvent, ContentPack, Progress, Session, Settings } from '../core/schema';
import { ProgressSchema } from '../core/schema';
import { emptyProgress } from '../core/defaults';
import { closeSegment, idleTimer, type TimerState } from '../core/time';
import { load, save, requestPersistence } from '../core/storage';
import { BUILTIN_CALENDAR, BUILTIN_PACKS } from '../content';
import { mergeCalendar, resolveSessions } from '../core/merge';

interface State {
  progress: Progress;
  timer: TimerState;
  packs: ContentPack[];
  loaded: boolean;
}

type Action =
  | { type: 'LOADED'; progress: Progress; packs: ContentPack[] }
  | { type: 'UPDATE'; fn: (p: Progress) => Progress }
  | { type: 'SET_PACKS'; packs: ContentPack[] }
  | { type: 'TIMER'; op: 'start'; sessionId: string | null; pageId: string | null; subject: string | null; now: number }
  | { type: 'TIMER'; op: 'page'; pageId: string | null; now: number }
  | { type: 'TIMER'; op: 'pause' | 'resume' | 'stop' | 'checkpoint'; now: number };

function commit(p: Progress, t: TimerState, now: number): Progress {
  const entries = closeSegment(t, now);
  return entries.length ? { ...p, timeEntries: [...p.timeEntries, ...entries] } : p;
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'LOADED':
      return { ...s, progress: a.progress, packs: a.packs, loaded: true };
    case 'UPDATE':
      return { ...s, progress: a.fn(s.progress) };
    case 'SET_PACKS':
      return { ...s, packs: a.packs };
    case 'TIMER': {
      const t = s.timer;
      switch (a.op) {
        case 'start': {
          const progress = commit(s.progress, t, a.now);
          return { ...s, progress, timer: { sessionId: a.sessionId, pageId: a.pageId, subject: a.subject, segmentStart: a.now, status: 'en-cours' } };
        }
        case 'page': {
          if (t.status === 'en-cours') {
            return { ...s, progress: commit(s.progress, t, a.now), timer: { ...t, pageId: a.pageId, segmentStart: a.now } };
          }
          return { ...s, timer: { ...t, pageId: a.pageId } };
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
  timerStart: (sessionId: string | null, pageId: string | null, subject: string | null) => void;
  timerPage: (pageId: string | null) => void;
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
  const [state, dispatch] = useReducer(reducer, { progress: emptyProgress(), timer: idleTimer, packs: [], loaded: false });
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
      dispatch({ type: 'LOADED', progress, packs });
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
    timerStart: (sessionId, pageId, subject) => {
      setAutoPaused(false);
      dispatch({ type: 'TIMER', op: 'start', sessionId, pageId, subject, now: Date.now() });
    },
    timerPage: (pageId) => dispatch({ type: 'TIMER', op: 'page', pageId, now: Date.now() }),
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

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { load, save } from '../core/storage';
import { autoBackup } from '../core/backup';
import { BUILTIN_MASTERS } from '../content/masters';
import { PersoSchema, emptyPerso, effectiveCatalogue, parisDay, type Formation, type Perso, type SuiviStatut } from '../core/masters';
import { useStore } from './store';

const KEY = 'masters:perso';

interface MastersStore {
  loaded: boolean;
  perso: Perso;
  formations: Formation[];
  today: string;
  setPerso: (fn: (p: Perso) => Perso) => void;
  replacePerso: (p: Perso, reason: string) => Promise<void>;
  toggleFavori: (id: string) => void;
  setSuivi: (id: string, patch: Partial<{ statut: SuiviStatut; note: string; pieces: { id: string; libelle: string; fait: boolean }[] }>) => void;
}

const Ctx = createContext<MastersStore | null>(null);

export function useMasters(): MastersStore {
  const s = useContext(Ctx);
  if (!s) throw new Error('MastersProvider manquant');
  return s;
}

export function MastersProvider({ children }: { children: React.ReactNode }) {
  const { now } = useStore();
  const [perso, setPersoState] = useState<Perso>(emptyPerso);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(perso);
  ref.current = perso;

  useEffect(() => {
    (async () => {
      const raw = await load<unknown>(KEY);
      if (raw) {
        const r = PersoSchema.safeParse(raw);
        if (r.success) setPersoState(r.data);
        else {
          // Données illisibles : on les garde de côté au lieu de les écraser.
          await autoBackup('Données Masters illisibles conservées', { masters: raw });
          console.warn('Données Masters invalides', r.error);
        }
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const h = setTimeout(() => save(KEY, perso), 200);
    return () => clearTimeout(h);
  }, [perso, loaded]);

  const setPerso = useCallback((fn: (p: Perso) => Perso) => setPersoState((p) => fn(p)), []);
  const replacePerso = useCallback(async (p: Perso, reason: string) => {
    await autoBackup(reason, { masters: ref.current });
    setPersoState(p);
    await save(KEY, p);
  }, []);

  const formations = useMemo(() => effectiveCatalogue(BUILTIN_MASTERS.formations, perso.catalogueImporte), [perso.catalogueImporte]);
  const today = parisDay(now);

  const value: MastersStore = {
    loaded,
    perso,
    formations,
    today,
    setPerso,
    replacePerso,
    toggleFavori: (id) =>
      setPerso((p) => {
        const favoris = { ...p.favoris };
        if (favoris[id]) delete favoris[id];
        else favoris[id] = { ajouteLe: Date.now() };
        return { ...p, favoris };
      }),
    setSuivi: (id, patch) =>
      setPerso((p) => {
        const cur = p.suivi[id] ?? { statut: 'a-etudier' as SuiviStatut, note: '', pieces: [], majLe: 0 };
        return { ...p, suivi: { ...p.suivi, [id]: { ...cur, ...patch, majLe: Date.now() } } };
      }),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

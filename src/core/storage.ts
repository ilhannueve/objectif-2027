/** Persistance locale : IndexedDB (repli localStorage). Les données restent sur l'appareil. */
import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'objectif-2027';
const STORE = 'kv';
let dbPromise: Promise<IDBPDatabase> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(d) {
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
      },
    });
  }
  return dbPromise;
}

export async function load<T>(key: string): Promise<T | undefined> {
  try {
    return (await (await db()).get(STORE, key)) as T | undefined;
  } catch {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(`o27:${key}`) : null;
    return raw ? (JSON.parse(raw) as T) : undefined;
  }
}

export async function save<T>(key: string, value: T): Promise<void> {
  try {
    await (await db()).put(STORE, value, key);
  } catch {
    if (typeof localStorage !== 'undefined') localStorage.setItem(`o27:${key}`, JSON.stringify(value));
  }
}

export async function remove(key: string): Promise<void> {
  try {
    await (await db()).delete(STORE, key);
  } catch {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(`o27:${key}`);
  }
}

/** Demande au navigateur de ne pas effacer les données (Safari peut purger après inactivité). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* ignore */
  }
  return false;
}

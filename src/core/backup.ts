/** Sauvegardes automatiques locales avant les opérations importantes (migration, import, restauration). */
import { load, save, remove } from './storage';

export interface AutoBackup { id: string; at: number; reason: string; size: number }
const INDEX = 'autobackups';
const MAX = 8;

export async function autoBackup(reason: string, data: unknown): Promise<void> {
  try {
    const json = JSON.stringify(data);
    const id = `autobackup:${Date.now()}`;
    await save(id, json);
    const list = ((await load<AutoBackup[]>(INDEX)) || []).concat({ id, at: Date.now(), reason, size: json.length });
    const keep = list.slice(-MAX);
    for (const old of list.slice(0, Math.max(0, list.length - MAX))) await remove(old.id);
    await save(INDEX, keep);
  } catch (e) {
    console.warn('Sauvegarde automatique impossible', e);
  }
}

export async function listAutoBackups(): Promise<AutoBackup[]> {
  return ((await load<AutoBackup[]>(INDEX)) || []).slice().reverse();
}

export async function readAutoBackup(id: string): Promise<string | undefined> {
  return load<string>(id);
}

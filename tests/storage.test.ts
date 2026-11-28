import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { load, save, remove } from '../src/core/storage';
import { emptyProgress } from '../src/core/defaults';

describe('Stockage local (IndexedDB)', () => {
  it('enregistre, relit et supprime la progression', async () => {
    const p = emptyProgress();
    p.errors.push({ id: 'e1', at: 1, exerciseId: null, subject: null, notions: [], text: 'test', resolved: false });
    await save('progress', p);
    const back = await load<typeof p>('progress');
    expect(back?.errors[0].text).toBe('test');
    await remove('progress');
    expect(await load('progress')).toBeUndefined();
  });
});

// @ts-ignore bun:test types are not installed
import { describe, expect, test } from 'bun:test';
import { REALTIME_SYNC_TABLES, backoffDelay, listenerSpecsFor, prefixesForTables } from './realtimeSyncMap';

describe('realtimeSyncMap', () => {
  test('chaque table rafraîchit au moins une donnée', () => {
    for (const t of REALTIME_SYNC_TABLES) {
      expect(t.invalidate.length + t.listeners.length).toBeGreaterThan(0);
    }
  });
  test('les tables sans shop_id ne sont pas filtrées par magasin', () => {
    const unscoped = REALTIME_SYNC_TABLES.filter((t) => t.filterBy === null).map((t) => t.table).sort();
    expect(unscoped).toEqual(['sav_parts', 'sav_share_messages', 'sav_shares', 'sav_status_history', 'support_messages']);
  });
  test('préférences filtrées par utilisateur', () => {
    expect(REALTIME_SYNC_TABLES.find((t) => t.table === 'user_preferences')?.filterBy).toBe('user_id');
    expect(prefixesForTables(['user_preferences'])).toEqual(['user-preferences']);
  });
  test('suppressions reçues même sur les tables filtrées (DELETE sans filtre)', () => {
    const sav = REALTIME_SYNC_TABLES.find((t) => t.table === 'sav_cases')!;
    expect(listenerSpecsFor(sav, 'S', 'U')).toEqual([
      { event: 'INSERT', filter: 'shop_id=eq.S' },
      { event: 'UPDATE', filter: 'shop_id=eq.S' },
      { event: 'DELETE' },
    ]);
    const prefs = REALTIME_SYNC_TABLES.find((t) => t.table === 'user_preferences')!;
    expect(listenerSpecsFor(prefs, 'S', 'U')[0].filter).toBe('user_id=eq.U');
    const parts = REALTIME_SYNC_TABLES.find((t) => t.table === 'sav_parts')!;
    expect(listenerSpecsFor(parts, 'S', 'U')).toEqual([{ event: '*' }]);
  });
  test('un changement de SAV rafraîchit la liste SAV', () => {
    expect(prefixesForTables(['sav_cases'])).toContain('sav-cases');
  });
  test('réabonnement : 1 s, 2 s, 5 s, 10 s puis 30 s maximum', () => {
    expect([0, 1, 2, 3, 4, 9].map(backoffDelay)).toEqual([1000, 2000, 5000, 10000, 30000, 30000]);
  });
});

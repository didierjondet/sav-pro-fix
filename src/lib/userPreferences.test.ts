// @ts-ignore bun:test types are not installed
import { describe, expect, test } from 'bun:test';
import {
  DEFAULT_USER_PREFERENCES, collectLegacyLocalPrefs, mergePreferences, normalizePreferences,
  removeLegacyKeys, todaySavListFilters,
} from './userPreferences';

function memStorage(init: Record<string, string>) {
  const m = new Map(Object.entries(init));
  return {
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    removeItem: (k: string) => { m.delete(k); },
    _map: m,
  };
}

describe('collectLegacyLocalPrefs', () => {
  test('reprend toutes les anciennes clés du poste', () => {
    const s = memStorage({
      fixway_simplified_view: 'true',
      fixway_simplified_view_role_technician: 'true',
      statisticsConfig: JSON.stringify([{ id: 'late-rate', name: 'x', enabled: false, order: 3 }, { id: 'custom-1', isCustom: true, enabled: true, order: 1 }]),
      fixway_dashboard_layout_unlocked: 'true',
      fixway_sav_filters: JSON.stringify({ filterType: 'client', statusFilter: 'all', colorFilter: 'all', gradeFilter: 'all', sortOrder: 'newest', itemsPerPage: 50, savedDate: '2026-12-03' }),
      fixway_sav_view_mode: 'compact',
      fixway_sav_detail_tab: 'documents',
      chatSoundEnabled: 'false',
      fixway_inventory_open_tabs: '["a","b"]',
      widgetsDefaultsInitialized_shop1: 'true',
      fixway_label_printer_settings: '{}',
    });
    const p = collectLegacyLocalPrefs(s);
    expect(p.simplifiedView).toBe(true);
    expect(p.simplifiedViewRoleApplied).toEqual({ technician: true });
    expect(p.statisticsModules).toEqual([{ id: 'late-rate', enabled: false, order: 3 }]);
    expect(p.dashboardLayoutUnlocked).toBe(true);
    expect(p.savListFilters?.itemsPerPage).toBe(50);
    expect(p.savListFilters?.familyIds).toEqual([]);
    expect(p.savViewMode).toBe('compact');
    expect(p.savDetailTab).toBe('documents');
    expect(p.chatSoundEnabled).toBe(false);
    expect(p.inventoryOpenTabs).toEqual(['a', 'b']);
    expect(p.widgetsDefaultsInitialized).toEqual({ shop1: true });
  });

  test('poste vierge : rien de repris, donc les défauts s’appliquent', () => {
    expect(collectLegacyLocalPrefs(memStorage({}))).toEqual({});
    expect(normalizePreferences(collectLegacyLocalPrefs(memStorage({})))).toEqual(DEFAULT_USER_PREFERENCES);
  });

  test('JSON corrompu ignoré', () => {
    expect(collectLegacyLocalPrefs(memStorage({ statisticsConfig: '{oops', fixway_sav_filters: 'x' }))).toEqual({});
  });

  test('suppression : clés migrées retirées, imprimante conservée', () => {
    const s = memStorage({ chatSoundEnabled: 'false', widgetsDefaultsInitialized_x: 'true', fixway_simplified_view_role_admin: 'true', fixway_label_printer_settings: '{}' });
    removeLegacyKeys(s);
    expect([...s._map.keys()]).toEqual(['fixway_label_printer_settings']);
  });
});

describe('mergePreferences', () => {
  test('remplace les valeurs simples', () => {
    expect(mergePreferences(DEFAULT_USER_PREFERENCES, { chatSoundEnabled: false }).chatSoundEnabled).toBe(false);
  });
  test('fusionne les dictionnaires par rôle et par magasin', () => {
    const base = mergePreferences(DEFAULT_USER_PREFERENCES, { widgetsDefaultsInitialized: { a: true }, simplifiedViewRoleApplied: { admin: true } });
    const next = mergePreferences(base, { widgetsDefaultsInitialized: { b: true }, simplifiedViewRoleApplied: { technician: true } });
    expect(next.widgetsDefaultsInitialized).toEqual({ a: true, b: true });
    expect(next.simplifiedViewRoleApplied).toEqual({ admin: true, technician: true });
  });
  test('normalize ignore les champs mal typés', () => {
    expect(normalizePreferences({ chatSoundEnabled: 'no', inventoryOpenTabs: 'x', simplifiedView: true }))
      .toEqual({ ...DEFAULT_USER_PREFERENCES, simplifiedView: true });
  });
  test('filtres SAV oubliés le lendemain', () => {
    const f = { savedDate: '2026-12-02' } as any;
    expect(todaySavListFilters(f, '2026-12-02')).toBe(f);
    expect(todaySavListFilters(f, '2026-12-03')).toBeNull();
  });
});

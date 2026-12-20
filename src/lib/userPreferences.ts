/**
 * Préférences de « bureau » rattachées au COMPTE (table user_preferences, une ligne par utilisateur).
 * Remplace les anciennes clés localStorage propres à chaque poste.
 * Types locaux : src/integrations/supabase/types.ts n'est pas modifié ici.
 */

export interface StatisticModulePref {
  id: string;
  enabled: boolean;
  order: number;
}

export interface SavListFiltersPref {
  filterType: string;
  statusFilter: string;
  colorFilter: string;
  gradeFilter: string;
  sortOrder: string;
  itemsPerPage: number;
  familyIds: string[];
  /** AAAA-MM-JJ : les filtres sont oubliés chaque jour (reset quotidien). */
  savedDate: string;
}

export interface UserPreferences {
  simplifiedView: boolean;
  /** Rôle → défaut « vue simplifiée » du rôle déjà appliqué une fois. */
  simplifiedViewRoleApplied: Record<string, boolean>;
  /** Modules standard seulement ; les widgets personnalisés restent dans custom_widgets. Vide = défauts. */
  statisticsModules: StatisticModulePref[];
  /** Remplacement des statistiques annuelles appliqué une fois au compte. */
  statisticsMonthlyComparisonApplied: boolean;
  dashboardLayoutUnlocked: boolean;
  savListFilters: SavListFiltersPref | null;
  savViewMode: 'standard' | 'compact' | null;
  savDetailTab: string;
  chatSoundEnabled: boolean;
  inventoryOpenTabs: string[];
  /** shopId → widgets par défaut déjà initialisés. */
  widgetsDefaultsInitialized: Record<string, boolean>;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  simplifiedView: false,
  simplifiedViewRoleApplied: {},
  statisticsModules: [],
  statisticsMonthlyComparisonApplied: false,
  dashboardLayoutUnlocked: false,
  savListFilters: null,
  savViewMode: null,
  savDetailTab: 'apercu',
  chatSoundEnabled: true,
  inventoryOpenTabs: [],
  widgetsDefaultsInitialized: {},
};

/** Anciennes clés localStorage (valeurs relevées dans le code avant migration). */
export const LEGACY_KEY = {
  simplifiedView: 'fixway_simplified_view',
  simplifiedViewRolePrefix: 'fixway_simplified_view_role_',
  statisticsModules: 'statisticsConfig',
  dashboardLayoutUnlocked: 'fixway_dashboard_layout_unlocked',
  savListFilters: 'fixway_sav_filters',
  savViewMode: 'fixway_sav_view_mode',
  savDetailTab: 'fixway_sav_detail_tab',
  chatSoundEnabled: 'chatSoundEnabled',
  inventoryOpenTabs: 'fixway_inventory_open_tabs',
  widgetsDefaultsPrefix: 'widgetsDefaultsInitialized_',
} as const;

const LEGACY_PREFIXES = [LEGACY_KEY.simplifiedViewRolePrefix, LEGACY_KEY.widgetsDefaultsPrefix];

/** Clés fixes à supprimer après migration (+ toutes celles commençant par un préfixe ci-dessus). */
export const LEGACY_KEYS: string[] = [
  LEGACY_KEY.simplifiedView,
  LEGACY_KEY.statisticsModules,
  LEGACY_KEY.dashboardLayoutUnlocked,
  LEGACY_KEY.savListFilters,
  LEGACY_KEY.savViewMode,
  LEGACY_KEY.savDetailTab,
  LEGACY_KEY.chatSoundEnabled,
  LEGACY_KEY.inventoryOpenTabs,
];

type StorageLike = Pick<Storage, 'getItem' | 'removeItem' | 'key' | 'length'>;

function storageKeys(storage: StorageLike): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k) keys.push(k);
  }
  return keys;
}

function parseJson(raw: string | null): any {
  if (!raw) return undefined;
  try { return JSON.parse(raw); } catch { return undefined; }
}

/** Lit les anciennes préférences du poste (seules les clés présentes sont renvoyées). */
export function collectLegacyLocalPrefs(storage: StorageLike | null | undefined): Partial<UserPreferences> {
  const out: Partial<UserPreferences> = {};
  if (!storage) return out;
  try {
    const get = (k: string) => storage.getItem(k);
    const simplified = get(LEGACY_KEY.simplifiedView);
    if (simplified !== null) out.simplifiedView = simplified === 'true';

    const keys = storageKeys(storage);
    const roles: Record<string, boolean> = {};
    const widgets: Record<string, boolean> = {};
    for (const k of keys) {
      if (k.startsWith(LEGACY_KEY.simplifiedViewRolePrefix) && get(k)) {
        roles[k.slice(LEGACY_KEY.simplifiedViewRolePrefix.length)] = true;
      } else if (k.startsWith(LEGACY_KEY.widgetsDefaultsPrefix) && get(k)) {
        widgets[k.slice(LEGACY_KEY.widgetsDefaultsPrefix.length)] = true;
      }
    }
    if (Object.keys(roles).length) out.simplifiedViewRoleApplied = roles;
    if (Object.keys(widgets).length) out.widgetsDefaultsInitialized = widgets;

    const stats = parseJson(get(LEGACY_KEY.statisticsModules));
    if (Array.isArray(stats)) {
      out.statisticsModules = stats
        .filter((m: any) => m && typeof m.id === 'string' && !m.isCustom)
        .map((m: any) => ({ id: m.id, enabled: m.enabled !== false, order: Number(m.order) || 0 }));
    }

    const layout = get(LEGACY_KEY.dashboardLayoutUnlocked);
    if (layout !== null) out.dashboardLayoutUnlocked = layout === 'true';

    const filters = parseJson(get(LEGACY_KEY.savListFilters));
    if (filters && typeof filters === 'object' && typeof filters.savedDate === 'string') {
      out.savListFilters = { ...filters, familyIds: Array.isArray(filters.familyIds) ? filters.familyIds : [] };
    }

    const viewMode = get(LEGACY_KEY.savViewMode);
    if (viewMode === 'standard' || viewMode === 'compact') out.savViewMode = viewMode;

    const tab = get(LEGACY_KEY.savDetailTab);
    if (tab) out.savDetailTab = tab;

    const sound = get(LEGACY_KEY.chatSoundEnabled);
    if (sound !== null) out.chatSoundEnabled = sound !== 'false';

    const tabs = parseJson(get(LEGACY_KEY.inventoryOpenTabs));
    if (Array.isArray(tabs)) out.inventoryOpenTabs = tabs.filter((t: any) => typeof t === 'string');
  } catch {
    /* stockage inaccessible : on garde ce qui a été lu */
  }
  return out;
}

export function removeLegacyKeys(storage: StorageLike | null | undefined) {
  if (!storage) return;
  try {
    const all = storageKeys(storage);
    for (const k of all) {
      if (LEGACY_KEYS.includes(k) || LEGACY_PREFIXES.some((p) => k.startsWith(p))) storage.removeItem(k);
    }
  } catch { /* noop */ }
}

const RECORD_KEYS = ['simplifiedViewRoleApplied', 'widgetsDefaultsInitialized'] as const;

/** Fusion : les dictionnaires (rôles, magasins) sont fusionnés, le reste est remplacé. */
export function mergePreferences(base: UserPreferences, patch: Partial<UserPreferences>): UserPreferences {
  const out = { ...base, ...patch } as UserPreferences;
  for (const k of RECORD_KEYS) {
    if (patch[k]) out[k] = { ...(base[k] || {}), ...patch[k] };
  }
  return out;
}

/** Complète une valeur lue en base avec les défauts (champs absents ou mal typés ignorés). */
export function normalizePreferences(raw: unknown): UserPreferences {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out: UserPreferences = { ...DEFAULT_USER_PREFERENCES };
  for (const key of Object.keys(DEFAULT_USER_PREFERENCES) as (keyof UserPreferences)[]) {
    const v = src[key];
    if (v === undefined) continue;
    const def = DEFAULT_USER_PREFERENCES[key];
    const ok =
      def === null ? true :
      Array.isArray(def) ? Array.isArray(v) :
      typeof def === typeof v && (typeof def !== 'object' || !Array.isArray(v));
    if (ok) (out as any)[key] = v;
  }
  return out;
}

/** Filtres SAV enregistrés aujourd'hui, sinon null (reset quotidien). */
export function todaySavListFilters(f: SavListFiltersPref | null, today = new Date().toISOString().slice(0, 10)) {
  return f && f.savedDate === today ? f : null;
}

// ---- Dernière valeur connue, lisible hors React (sons, fonctions utilitaires) ----
let snapshot: UserPreferences = DEFAULT_USER_PREFERENCES;
export function getPreferencesSnapshot(): UserPreferences {
  return snapshot;
}
export function setPreferencesSnapshot(p: UserPreferences) {
  snapshot = p;
}

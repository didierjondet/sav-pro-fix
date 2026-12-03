import { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import {
  collectLegacyLocalPrefs, getPreferencesSnapshot, mergePreferences, normalizePreferences,
  removeLegacyKeys, setPreferencesSnapshot, DEFAULT_USER_PREFERENCES, type UserPreferences,
} from '@/lib/userPreferences';

/**
 * Préférences de bureau du COMPTE connecté (utilisateur réel : en prise en main super-admin,
 * ce sont celles du super-admin, jamais la ligne d'un autre utilisateur).
 */
const table = () => supabase.from('user_preferences' as any);
const WRITE_DEBOUNCE_MS = 400;
const NOT_READY_RETRY_MS = 1000;

export const userPreferencesKey = (userId: string | null) => ['user-preferences', userId] as const;

const localStore = () => (typeof window === 'undefined' ? null : window.localStorage);
const fallbackPreferences = () => normalizePreferences(collectLegacyLocalPrefs(localStore()));

// Écritures en attente (partagées par toutes les instances du hook)
const pending = new Map<string, { patch: Partial<UserPreferences>; timer: ReturnType<typeof setTimeout> | null }>();
let queryClientRef: QueryClient | null = null;

async function loadOrMigrate(userId: string): Promise<UserPreferences> {
  const { data, error } = await table().select('preferences').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  let prefs: UserPreferences;
  if (data) {
    prefs = normalizePreferences((data as any).preferences);
  } else {
    // Première connexion après mise à jour : on reprend la configuration de ce poste.
    const legacy = fallbackPreferences();
    const { data: profile } = await supabase.from('profiles').select('shop_id').eq('user_id', userId).maybeSingle();
    // ignoreDuplicates : si un autre onglet/poste a créé la ligne entre-temps, on ne l'écrase pas.
    const { error: insErr } = await table().upsert(
      { user_id: userId, shop_id: profile?.shop_id ?? null, preferences: legacy } as any,
      { onConflict: 'user_id', ignoreDuplicates: true },
    );
    if (insErr) throw insErr;
    const again = await table().select('preferences').eq('user_id', userId).maybeSingle();
    if (again.error) throw again.error;
    prefs = again.data ? normalizePreferences((again.data as any).preferences) : legacy;
  }
  // Le compte fait foi : les anciennes clés du poste ne servent plus.
  removeLegacyKeys(localStore());
  const p = pending.get(userId);
  if (p) prefs = mergePreferences(prefs, p.patch);
  setPreferencesSnapshot(prefs);
  return prefs;
}

async function flush(userId: string) {
  const entry = pending.get(userId);
  if (!entry) return;
  entry.timer = null;
  const current = queryClientRef?.getQueryData<UserPreferences>(userPreferencesKey(userId));
  if (!current) {
    // Ligne pas encore chargée/créée : on réessaie (la fusion se fera au chargement).
    entry.timer = setTimeout(() => flush(userId), NOT_READY_RETRY_MS);
    return;
  }
  pending.delete(userId);
  const merged = mergePreferences(current, entry.patch);
  const { error } = await table()
    .update({ preferences: merged, updated_at: new Date().toISOString() } as any)
    .eq('user_id', userId);
  if (error) {
    console.error('Enregistrement des préférences impossible:', error);
    queryClientRef?.invalidateQueries({ queryKey: ['user-preferences'] });
  }
}

/** Écriture fusionnée, utilisable hors composant (appliquée dès que la ligne est chargée). */
export function queueUserPreferencesPatch(userId: string, patch: Partial<UserPreferences>, delay = WRITE_DEBOUNCE_MS) {
  const entry = pending.get(userId) ?? { patch: {}, timer: null };
  // patch partiel : seuls les champs modifiés (dictionnaires fusionnés)
  entry.patch = mergePreferences(entry.patch as UserPreferences, patch);
  if (entry.timer) clearTimeout(entry.timer);
  entry.timer = setTimeout(() => flush(userId), delay);
  pending.set(userId, entry);
  queryClientRef?.setQueryData<UserPreferences>(userPreferencesKey(userId), (old) => (old ? mergePreferences(old, patch) : old));
  setPreferencesSnapshot(mergePreferences(getPreferencesSnapshot(), patch));
}

export function useUserPreferences() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const queryClient = useQueryClient();
  queryClientRef = queryClient;

  const query = useQuery({
    queryKey: userPreferencesKey(userId),
    queryFn: () => loadOrMigrate(userId!),
    enabled: !!userId,
    staleTime: 30_000,
  });

  // Pendant le chargement initial : valeurs du poste (si pas encore migrées) ou défauts.
  const preferences = useMemo(() => query.data ?? fallbackPreferences(), [query.data]);

  useEffect(() => {
    setPreferencesSnapshot(userId ? preferences : DEFAULT_USER_PREFERENCES);
  }, [preferences, userId]);

  const setPreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      if (!userId) return;
      queueUserPreferencesPatch(userId, patch);
    },
    [userId],
  );

  const setPreference = useCallback(
    <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => setPreferences({ [key]: value } as Partial<UserPreferences>),
    [setPreferences],
  );

  return { preferences, setPreference, setPreferences, isLoaded: query.isSuccess };
}

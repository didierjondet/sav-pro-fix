# Refonte de la synchronisation : le compte devient la seule source de vérité

## Diagnostic vérifié
- `src/App.tsx` : `PersistQueryClientProvider` + IndexedDB `FIXWAY_REACT_QUERY_CACHE` (confirmé), staleTime global 5 min ; `useSAVCases` 2 min.
- Realtime : 32 fichiers ouvrent leurs propres canaux (`.channel(`), dont NotificationBell (4), useSharedSAVs, useSAVProviders, useRolePermissions (2 chacun).
- Publication realtime réelle (base live) : sav_cases, sav_messages, quotes, parts, order_items, loaner_loans, buyback_messages, support_tickets, mobile_sav_sessions ont `shop_id`. **Sans `shop_id`** : sav_parts, sav_status_history, sav_shares, sav_share_messages, support_messages. Non publiées : appointments, customers, shop_sav_statuses, shop_sav_types, notifications.
- `AuthContext.tsx` l.163 et l.182 : `scope: 'global'` (confirmé). `Header.tsx` : `handleSync`, `handleClearCache` (confirmé).
- Clés localStorage confirmées : fixway_simplified_view(+_role_*), fixway_dashboard_layout_unlocked, fixway_sav_view_mode, fixway_sav_detail_tab, chatSoundEnabled, fixway_impersonated_shop_id ; statisticsConfig, filtres SAVList, OPEN_TABS_KEY inventaire, widgetsDefaultsInitialized_* via constantes (à relever précisément à l'étape 5).

## Contrainte du brouillon
Ce brouillon ne peut pas modifier la base. Les migrations (étapes 4 et 6) doivent être appliquées depuis le projet principal, ou une fois le brouillon accepté. Les étapes 1, 2, 3, 7, 8 n'en dépendent pas.

## Étapes (chacune testable seule)

### 1. Fin du cache par poste + déconnexion locale
- `src/App.tsx` : `QueryClientProvider` simple ; au démarrage `del('FIXWAY_REACT_QUERY_CACHE')` une fois (idb-keyval) ; staleTime global 30 s.
- `src/contexts/AuthContext.tsx` : `scope: 'local'` + `queryClient.clear()` à la déconnexion.
- Mémoire Core « Impersonation : clear FIXWAY_REACT_QUERY_CACHE » : remplacer par `queryClient.clear()` (`src/hooks/useProfile.ts`, `ShopsManagement.tsx`).
- Test : F5 → données serveur ; déconnexion poste A ne déconnecte pas poste B.

### 2. Clés de requête par magasin, staleTime court
- `src/hooks/useSAVCases.ts` (+ hooks listes opérationnelles : useQuotes, useParts, useOrders, useLoanerLoans, useSAVMessages) : queryKey `['sav-cases', shopId, impersonatedId]`, staleTime 0–15 s.
- Test : deux utilisateurs du même magasin voient la même liste.

### 3. RealtimeSyncProvider global
- Nouveau `src/contexts/RealtimeSyncProvider.tsx`, monté dans `App.tsx` sous ShopProvider, actif si user + shopId.
- Un canal `shop-sync-<shopId>-<rand>` ; filtre `shop_id=eq.<shop>` pour les 8 tables avec shop_id ; table → queryKeys invalidées (tableau dans `src/lib/realtimeSyncMap.ts` + test).
- Tables sans shop_id : abonnement non filtré (la RLS ne livre que les lignes autorisées) puis invalidation ; voir étape 6 pour la version plus sûre.
- Reconnexion : `focus`, `online`, `visibilitychange` → invalider SAV/devis/commandes et ré-abonner si statut `CHANNEL_ERROR`/`TIMED_OUT`/`CLOSED`. Expose `status` (connected/reconnecting).
- Suppression des canaux redondants : SAVList, SAVDetail, ClientChats, useSAVCases-commentaire, useQuotes, useParts, useOrders, useLoanerLoans, useSAVMessages, useSAVUnreadMessages, useMessaging, SAVPartsEditor, SAVPartsRequirements, useSharedSAVs, BuybackMessageThread, useSupport(Messages).
- Conservés : TrackSAV, SimpleTrack, NewSAVModeDialog, PhoneUploadButton, (pages publiques) ; NotificationBell/useNotifications/useAppointmentNotifications (tables non publiées / filtre user) ; SupportTicketsOverview, Subscription (super admin / paiement) ; useRolePermissions, useShopSAVStatuses/Types, useSAVStatuses, useSAVProviders, useStatistics (à fusionner dans une étape ultérieure si souhaité).
- Test : modifier un statut sur poste A → poste B à jour < 2 s ; couper le wifi 1 min puis rétablir → données rattrapées.

### 4. Table user_preferences (migration additive, projet principal)
```sql
CREATE TABLE public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id uuid REFERENCES public.shops(id) ON DELETE SET NULL,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.user_preferences TO authenticated;
GRANT ALL ON public.user_preferences TO service_role;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own prefs read"   ON public.user_preferences FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own prefs insert" ON public.user_preferences FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own prefs update" ON public.user_preferences FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TRIGGER trg_user_prefs_updated BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column(); -- vérifier le nom exact
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_preferences;
```

### 5. Hook useUserPreferences + migration douce
- `src/hooks/useUserPreferences.ts` : lecture React Query `['user-preferences', userId]`, `setPreference(key, value)` upsert optimiste (fusion jsonb côté client), abonnement realtime `user_id=eq.<uid>`.
- `src/lib/userPreferences.ts` : schéma typé + `collectLegacyLocalPrefs()` + test. Si ligne absente : création depuis localStorage, puis suppression des clés.
- Fichiers : Header, Sidebar, Index, AuthCallback, SAVList, SAVDetail, SAVDashboard, useStatisticsConfig, Settings, ClientChats, useNotificationSound, useNotifications, InventoryManager. Suppression de l'événement `simplifiedViewChanged`.
- En vue impersonation super admin : préférences du super admin, pas du magasin (inchangé).

### 6. (Optionnel, projet principal) shop_id sur les 5 tables
Ajout additif `shop_id` + trigger de remplissage depuis sav_cases/support_tickets + backfill (UPDATE de remplissage seulement, aucune suppression) pour filtrer aussi ces tables. Sans cette étape, l'étape 3 reste correcte grâce à la RLS, juste un peu plus de trafic.

### 7. Header : indicateur
- `src/components/layout/Header.tsx` : retrait « Synchroniser » et « Vider le cache » ; pastille verte/orange lue depuis le provider, clic = `invalidateQueries()`.

### 8. Nettoyage
- console.log de synchro, commentaire « RealtimeProvider global », code mort de persistance ; mise à jour AGENTS.md et mémoire Core (cache/impersonation).

## Clés localStorage
- **Migrées vers le compte** : fixway_simplified_view, fixway_simplified_view_role_*, statisticsConfig, fixway_dashboard_layout_unlocked, filtres SAVList (et leur reset quotidien), fixway_sav_view_mode, fixway_sav_detail_tab, chatSoundEnabled, onglets inventaire.
- **Supprimée sans migration** : widgetsDefaultsInitialized_* (remplacée par un drapeau dans user_preferences), IndexedDB FIXWAY_REACT_QUERY_CACHE.
- **Conservées localement** : imprimante étiquettes (SAVBarcodePrinterSettings, printerSetupState, rappel), brouillons mobiles par token (MobileSAVWizard, BuybackForm), fixway_impersonated_shop_id, useMarketPrices, cache IA useStatistics, DiagStationDownloads, conseils Fixy, snooze ActivationFeedbackDialog, session analytics, session Supabase. Ajout : identifiants de session HelpBot (par onglet, voulu).

## Risques
- Plus de requêtes au chargement (cache supprimé) : compensé par realtime + staleTime court ; surveiller les pages lourdes (Statistiques).
- Limite de 1000 lignes : inchangée, à ne pas confondre avec un défaut de synchro.
- Tables sans shop_id non filtrées : trafic plus élevé, sécurité assurée par la RLS (à vérifier sur sav_parts/sav_status_history avant étape 3).
- Impersonation : clés par shopId → bien vider le cache au changement de magasin.
- Ordre des hooks (règle Core) : le provider et useUserPreferences s'appuient sur `enabled`, sans retour anticipé.
- Migrations impossibles dans ce brouillon : étapes 4–6 à lancer depuis le projet principal.

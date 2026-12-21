/**
 * Synchronisation temps réel : source de vérité unique « table → données à rafraîchir ».
 *
 * Le RealtimeSyncProvider ouvre UN seul canal par magasin et, pour chaque changement
 * reçu sur une table ci-dessous :
 *  - invalide les familles de queryKey React Query listées dans `invalidate`
 *    (préfixe : ['sav-cases'] couvre ['sav-cases', shopId], etc.) ;
 *  - émet l'événement interne `fixway:realtime` écouté par les hooks/composants
 *    hors React Query listés dans `listeners` (via useRealtimeEvent).
 *
 * `filterBy` : colonne de filtre — 'shop_id' → `shop_id=eq.<magasin>`, 'user_id' → `user_id=eq.<utilisateur connecté>`.
 * null = pas de filtre : la RLS ne livre déjà que les lignes autorisées.
 */
export interface RealtimeTableSync {
  table: string;
  filterBy: 'shop_id' | 'user_id' | null;
  invalidate: string[];
  listeners: string[];
}

export const REALTIME_SYNC_TABLES: RealtimeTableSync[] = [
  { table: 'mobile_sav_sessions', filterBy: 'shop_id', invalidate: [], listeners: ['PhoneUploadButton (réception des fichiers mobile)'] },
  {
    table: 'sav_cases',
    filterBy: 'shop_id',
    invalidate: [
      'sav-cases', 'sav-case', 'sav-unread-messages', 'sav-case-unread',
      'statistics', 'monthly-statistics', 'onboarding-counts',
      'product-previous-cases', 'product-return-stats', 'tracked-product',
      'supplier-stats', 'quote-conversion',
    ],
    listeners: ['SAVDetail (fiche ouverte, commentaires en cours de saisie préservés)'],
  },
  {
    table: 'sav_messages',
    filterBy: 'shop_id',
    invalidate: ['sav-messages', 'sav-unread-messages', 'sav-case-unread'],
    listeners: ['useSAVMessages', 'useMessaging (côté magasin)', 'ClientChats (son nouveau message client)'],
  },
  {
    table: 'quotes',
    filterBy: 'shop_id',
    invalidate: ['quotes', 'quote-conversion', 'quote-rejections', 'onboarding-counts'],
    listeners: [],
  },
  {
    table: 'parts',
    filterBy: 'shop_id',
    invalidate: ['parts', 'last-inventory-by-part', 'inventory-items', 'supplier-stats', 'onboarding-counts'],
    listeners: ['useParts', 'useOrders', 'SAVPartsEditor', 'SAVPartsRequirements'],
  },
  {
    table: 'order_items',
    filterBy: 'shop_id',
    // La réception d'une commande modifie le stock affiché
    invalidate: ['parts'],
    listeners: ['useOrders', 'SAVPartsRequirements'],
  },
  {
    table: 'loaner_loans',
    filterBy: 'shop_id',
    invalidate: ['loaner-loans', 'loaner-loans-history', 'loaner-equipment', 'sav-case-active-loan'],
    listeners: [],
  },
  {
    table: 'buyback_messages',
    filterBy: 'shop_id',
    invalidate: ['buyback-messages', 'buyback-requests', 'buyback-pending-count'],
    listeners: [],
  },
  {
    table: 'support_tickets',
    filterBy: 'shop_id',
    invalidate: [],
    listeners: ['useSupport'],
  },
  {
    table: 'sav_parts',
    filterBy: null,
    // Le total du SAV est recalculé par trigger ; réservations de stock
    invalidate: ['sav-cases', 'sav-case', 'sav-parts-appointment', 'parts', 'statistics', 'monthly-statistics'],
    listeners: ['useOrders', 'SAVPartsRequirements'],
  },
  {
    table: 'sav_status_history',
    filterBy: null,
    invalidate: ['sav-cases', 'sav-case', 'statistics', 'monthly-statistics'],
    listeners: [],
  },
  {
    table: 'sav_shares',
    filterBy: null,
    invalidate: ['shared-savs', 'sav-share-for-case', 'shared-sav-detail'],
    listeners: [],
  },
  {
    table: 'sav_share_messages',
    filterBy: null,
    invalidate: ['share-messages', 'shared-savs'],
    listeners: [],
  },
  {
    table: 'support_messages',
    filterBy: null,
    invalidate: [],
    listeners: ['useSupportMessages'],
  },
  {
    table: 'user_preferences',
    // Préférences du compte : les autres postes du même utilisateur se mettent à jour
    filterBy: 'user_id',
    invalidate: ['user-preferences'],
    listeners: [],
  },
];

export interface RealtimeListenerSpec {
  event: '*' | 'INSERT' | 'UPDATE' | 'DELETE';
  filter?: string;
}

/**
 * Abonnements d'une table. Realtime ne livre pas les DELETE sur un abonnement filtré :
 * table filtrée → INSERT/UPDATE filtrés + DELETE sans filtre (payload = clé primaire seule).
 */
export function listenerSpecsFor(entry: RealtimeTableSync, shopId: string, userId: string): RealtimeListenerSpec[] {
  if (!entry.filterBy) return [{ event: '*' }];
  const filter = `${entry.filterBy}=eq.${entry.filterBy === 'shop_id' ? shopId : userId}`;
  return [{ event: 'INSERT', filter }, { event: 'UPDATE', filter }, { event: 'DELETE' }];
}

/** Familles rafraîchies au retour du poste (focus, réseau, sortie de veille). */
export const RESYNC_ON_RESUME = [
  'sav-cases', 'sav-case', 'sav-unread-messages', 'quotes', 'parts',
  'loaner-loans', 'loaner-equipment', 'shared-savs',
];

/** Délais de réabonnement après erreur (ms), le dernier est répété. */
export const RECONNECT_BACKOFF_MS = [1000, 2000, 5000, 10000, 30000];

export function backoffDelay(attempt: number): number {
  return RECONNECT_BACKOFF_MS[Math.min(attempt, RECONNECT_BACKOFF_MS.length - 1)];
}

export function prefixesForTables(tables: Iterable<string>): string[] {
  const out = new Set<string>();
  for (const t of tables) {
    REALTIME_SYNC_TABLES.find((e) => e.table === t)?.invalidate.forEach((k) => out.add(k));
  }
  return [...out];
}

/** Nom de l'événement interne émis pour chaque changement ('*' = resynchronisation complète). */
export const REALTIME_EVENT = 'fixway:realtime';

export interface RealtimeEventDetail {
  table: string;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  new: Record<string, any> | null;
  old: Record<string, any> | null;
}

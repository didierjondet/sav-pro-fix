import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useShop } from '@/contexts/ShopContext';
import {
  REALTIME_EVENT,
  REALTIME_SYNC_TABLES,
  RESYNC_ON_RESUME,
  backoffDelay,
  listenerSpecsFor,
  prefixesForTables,
  type RealtimeEventDetail,
} from '@/lib/realtimeSyncMap';

export type RealtimeSyncStatus = 'connected' | 'reconnecting' | 'offline';

interface RealtimeSyncValue {
  status: RealtimeSyncStatus;
  lastEventAt: Date | null;
  refreshAll: () => void;
}

const RealtimeSyncContext = createContext<RealtimeSyncValue>({
  status: 'reconnecting',
  lastEventAt: null,
  refreshAll: () => {},
});

const INVALIDATE_DEBOUNCE_MS = 300;
const RESUME_THROTTLE_MS = 3000;

function emit(detail: RealtimeEventDetail) {
  window.dispatchEvent(new CustomEvent(REALTIME_EVENT, { detail }));
}

/**
 * Un seul abonnement temps réel par magasin pour tout l'espace connecté.
 * Les pages publiques sans compte gardent leurs propres canaux.
 */
export function RealtimeSyncProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { shop } = useShop();
  const shopId = shop?.id ?? null;
  const userId = user?.id ?? null;
  const active = !!user && !!shopId;
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<RealtimeSyncStatus>('reconnecting');
  const [lastEventAt, setLastEventAt] = useState<Date | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const subscribedRef = useRef(false);
  const attemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingTablesRef = useRef<Set<string>>(new Set());
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResumeRef = useRef(0);
  const subscribeRef = useRef<() => void>(() => {});

  const invalidatePrefixes = useCallback(
    (prefixes: string[]) => {
      prefixes.forEach((p) => queryClient.invalidateQueries({ queryKey: [p] }));
    },
    [queryClient],
  );

  const flush = useCallback(() => {
    flushTimerRef.current = null;
    const tables = [...pendingTablesRef.current];
    pendingTablesRef.current.clear();
    invalidatePrefixes(prefixesForTables(tables));
  }, [invalidatePrefixes]);

  const closeChannel = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    subscribedRef.current = false;
    const ch = channelRef.current;
    channelRef.current = null;
    if (ch) supabase.removeChannel(ch);
  }, []);

  const resync = useCallback(() => {
    invalidatePrefixes(RESYNC_ON_RESUME);
    emit({ table: '*', eventType: '*', new: null, old: null });
  }, [invalidatePrefixes]);

  const subscribe = useCallback(() => {
    if (!shopId || !userId) return;
    closeChannel();
    const suffix = Math.random().toString(36).slice(2, 10);
    let channel = supabase.channel(`shop-sync-${shopId}-${suffix}`);

    for (const entry of REALTIME_SYNC_TABLES) {
      for (const spec of listenerSpecsFor(entry, shopId, userId)) {
      channel = channel.on(
        'postgres_changes' as any,
        {
          event: spec.event,
          schema: 'public',
          table: entry.table,
          ...(spec.filter ? { filter: spec.filter } : {}),
        },
        (payload: any) => {
          setLastEventAt(new Date());
          emit({
            table: entry.table,
            eventType: payload.eventType,
            new: payload.new && Object.keys(payload.new).length ? payload.new : null,
            old: payload.old && Object.keys(payload.old).length ? payload.old : null,
          });
          pendingTablesRef.current.add(entry.table);
          if (!flushTimerRef.current) flushTimerRef.current = setTimeout(flush, INVALIDATE_DEBOUNCE_MS);
        },
      );
      }
    }

    channelRef.current = channel;
    channel.subscribe((state) => {
      if (channelRef.current !== channel) return; // ancien canal
      if (state === 'SUBSCRIBED') {
        const wasReconnecting = attemptRef.current > 0;
        attemptRef.current = 0;
        subscribedRef.current = true;
        setStatus('connected');
        // Rattraper ce qui a pu changer pendant la coupure
        if (wasReconnecting) resync();
        return;
      }
      if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT' || state === 'CLOSED') {
        subscribedRef.current = false;
        setStatus(navigator.onLine ? 'reconnecting' : 'offline');
        const delay = backoffDelay(attemptRef.current);
        attemptRef.current += 1;
        channelRef.current = null;
        supabase.removeChannel(channel);
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => subscribeRef.current(), delay);
      }
    });
  }, [shopId, userId, closeChannel, flush, resync]);

  subscribeRef.current = subscribe;

  // Abonnement : un canal par magasin, fermé proprement au changement de magasin et au démontage
  useEffect(() => {
    if (!active) {
      closeChannel();
      return;
    }
    attemptRef.current = 0;
    setStatus('reconnecting');
    subscribe();
    return () => {
      closeChannel();
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingTablesRef.current.clear();
    };
  }, [active, subscribe, closeChannel]);

  // Reprise : focus, retour réseau, sortie de veille
  useEffect(() => {
    if (!active) return;
    const onResume = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastResumeRef.current < RESUME_THROTTLE_MS) return;
      lastResumeRef.current = now;
      resync();
      if (!subscribedRef.current && navigator.onLine) {
        attemptRef.current = 0;
        setStatus('reconnecting');
        subscribeRef.current();
      }
    };
    const onOffline = () => setStatus('offline');
    window.addEventListener('focus', onResume);
    window.addEventListener('online', onResume);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onResume);
    return () => {
      window.removeEventListener('focus', onResume);
      window.removeEventListener('online', onResume);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [active, resync]);

  const refreshAll = useCallback(() => {
    queryClient.invalidateQueries();
    emit({ table: '*', eventType: '*', new: null, old: null });
    if (active && !subscribedRef.current) {
      attemptRef.current = 0;
      subscribeRef.current();
    }
  }, [queryClient, active]);

  const value = useMemo(() => ({ status, lastEventAt, refreshAll }), [status, lastEventAt, refreshAll]);

  return <RealtimeSyncContext.Provider value={value}>{children}</RealtimeSyncContext.Provider>;
}

export function useRealtimeSync() {
  return useContext(RealtimeSyncContext);
}

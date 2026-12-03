import { useEffect, useRef } from 'react';
import { REALTIME_EVENT, type RealtimeEventDetail } from '@/lib/realtimeSyncMap';

/**
 * Écoute les changements diffusés par le RealtimeSyncProvider (un seul canal par magasin).
 * `table: '*'` = resynchronisation (retour de focus, réseau, veille) : toujours transmise.
 */
export function useRealtimeEvent(
  tables: string[],
  handler: (detail: RealtimeEventDetail) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  const key = tables.join(',');

  useEffect(() => {
    if (!enabled) return;
    const list = key.split(',');
    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<RealtimeEventDetail>).detail;
      if (detail && (detail.table === '*' || list.includes(detail.table))) handlerRef.current(detail);
    };
    window.addEventListener(REALTIME_EVENT, onEvent);
    return () => window.removeEventListener(REALTIME_EVENT, onEvent);
  }, [key, enabled]);
}

/** Vrai si la ligne (nouvelle ou ancienne) a `field === value`. */
export function rowMatches(detail: RealtimeEventDetail, field: string, value: unknown) {
  return detail.new?.[field] === value || detail.old?.[field] === value;
}

import { useEffect, useCallback } from 'react';
import { subscribe, unsubscribe } from '@/lib/socket';

export function useSocket(event: string, callback: (data: any) => void) {
  useEffect(() => {
    const unsubscribeFn = subscribe(event, callback);
    return () => {
      unsubscribeFn();
    };
  }, [event, callback]);
}

import { useEffect, useRef } from 'react';

import { safeStorage } from './safe-storage';

interface UseScrollRestoreConfig {
  data: unknown[];
  storageKey?: string;
  dataAttribute?: string;
}

export function useScrollRestore({
  data,
  storageKey = 'songlist_clicked_id',
  dataAttribute = 'data-song-id',
}: UseScrollRestoreConfig) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (data.length === 0) return;
    const session = safeStorage('sessionStorage');
    const savedId = session.getItem(storageKey);
    if (savedId) {
      session.removeItem(storageKey);
      const el = listRef.current?.querySelector(
        `[${dataAttribute}="${savedId}"]`,
      );
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }, [data, storageKey, dataAttribute]);

  const saveScrollId = (id: string | number) => {
    safeStorage('sessionStorage').setItem(storageKey, String(id));
  };

  return { listRef, saveScrollId };
}

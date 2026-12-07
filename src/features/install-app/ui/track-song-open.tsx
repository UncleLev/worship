'use client';

import { useEffect } from 'react';

import { trackSongOpen } from '../model/use-install';

// Rendered only on a song page that exists (CAT-INSTALL-004), so a missing
// song never counts toward the offer.
export function TrackSongOpen({ songId }: { songId: string }) {
  useEffect(() => {
    trackSongOpen(songId);
  }, [songId]);

  return null;
}

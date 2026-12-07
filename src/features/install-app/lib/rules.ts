// Install offer rules from CAT-INSTALL. Pure, so they are tested in Node.

import { InstallMode, isInstallable } from './detect-mode';

export const OFFER_SONG_COUNT = 2;
const MAX_REFUSALS = 3;
export const REFUSAL_PAUSE_MS = 14 * 24 * 60 * 60 * 1000;

export type Refusals = { count: number; lastAt: number };

export const NO_REFUSALS: Refusals = { count: 0, lastAt: 0 };

// Distinct songs opened in this session. Only the last two are needed to
// decide the offer, so the list is kept short.
export function addSongToSession(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return [...ids];
  return [...ids, id].slice(-OFFER_SONG_COUNT);
}

export function addRefusal(refusals: Refusals, now: number): Refusals {
  return { count: refusals.count + 1, lastAt: now };
}

function refusalAllowsOffer(refusals: Refusals, now: number): boolean {
  if (refusals.count === 0) return true;
  if (refusals.count >= MAX_REFUSALS) return false;
  return now - refusals.lastAt >= REFUSAL_PAUSE_MS;
}

export type OfferInput = {
  pathname: string;
  mode: InstallMode;
  sessionSongs: readonly string[];
  refusals: Refusals;
  alreadyInstalled: boolean;
  storageAvailable: boolean;
  now: number;
};

export function shouldShowOffer(input: OfferInput): boolean {
  if (!input.storageAvailable) return false;
  if (input.pathname === '/manage' || input.pathname.startsWith('/manage/')) {
    return false;
  }
  if (!isInstallable(input.mode)) return false;
  if (input.sessionSongs.length < OFFER_SONG_COUNT) return false;
  if (input.alreadyInstalled) return false;
  return refusalAllowsOffer(input.refusals, input.now);
}

// The song list link does not depend on refusals or on the "already installed"
// mark (CAT-INSTALL-021, 026); only on whether installation is possible.
export function shouldShowLink(mode: InstallMode): boolean {
  return isInstallable(mode);
}

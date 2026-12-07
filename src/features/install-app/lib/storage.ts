// Storage keys of the install feature, on top of the never-throwing helper.
// Call only in the browser.

import { safeStorage } from '../../../shared/lib/safe-storage';
import { NO_REFUSALS, Refusals } from './rules';

const local = safeStorage('localStorage');
const session = safeStorage('sessionStorage');

const SESSION_KEY = 'install:session-songs';
export const REFUSALS_KEY = 'install:refusals';
export const INSTALLED_KEY = 'install:already-installed';
const PROBE_KEY = 'install:probe';

let available: boolean | undefined;

// Probed once: the probe writes, and every write is announced to other tabs.
export function isStorageAvailable(): boolean {
  if (available === undefined) available = probe();
  return available;
}

function probe(): boolean {
  try {
    window.localStorage.setItem(PROBE_KEY, '1');
    window.localStorage.removeItem(PROBE_KEY);
    window.sessionStorage.setItem(PROBE_KEY, '1');
    window.sessionStorage.removeItem(PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function getSessionSongs(): string[] {
  const raw = session.getItem(SESSION_KEY);
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

export function setSessionSongs(ids: readonly string[]): void {
  session.setItem(SESSION_KEY, JSON.stringify(ids));
}

export function getRefusals(): Refusals {
  const raw = local.getItem(REFUSALS_KEY);
  if (!raw) return NO_REFUSALS;
  try {
    const value = JSON.parse(raw) as Partial<Refusals>;
    if (typeof value.count === 'number' && typeof value.lastAt === 'number') {
      return { count: value.count, lastAt: value.lastAt };
    }
  } catch {
    // Corrupt value: treat as never refused.
  }
  return NO_REFUSALS;
}

export function setRefusals(refusals: Refusals): void {
  local.setItem(REFUSALS_KEY, JSON.stringify(refusals));
}

export function isAlreadyInstalledMarked(): boolean {
  return local.getItem(INSTALLED_KEY) === 'true';
}

export function setAlreadyInstalledMarked(): void {
  local.setItem(INSTALLED_KEY, 'true');
}

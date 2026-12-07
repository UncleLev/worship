'use client';

import { useSyncExternalStore } from 'react';

import { CHANGE_EVENT, PROMPT_GLOBAL } from '../lib/capture-script';
import { InstallMode, detectMode } from '../lib/detect-mode';
import {
  NO_REFUSALS,
  Refusals,
  addRefusal,
  addSongToSession,
} from '../lib/rules';
import {
  INSTALLED_KEY,
  REFUSALS_KEY,
  getRefusals,
  getSessionSongs,
  isAlreadyInstalledMarked,
  isStorageAvailable,
  setAlreadyInstalledMarked,
  setRefusals,
  setSessionSongs,
} from '../lib/storage';

// Set by the inline script in the root layout, before React starts.
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    [PROMPT_GLOBAL]?: BeforeInstallPromptEvent | null;
  }
}

type InstallSnapshot = {
  mode: InstallMode;
  storageAvailable: boolean;
  sessionSongs: string[];
  refusals: Refusals;
  alreadyInstalled: boolean;
  // The song list link asked for the manual steps.
  linkStepsOpen: boolean;
};

// Rendered on the server and during hydration: nothing can be installed yet,
// so no offer and no link are rendered until the browser says otherwise.
const SERVER_SNAPSHOT: InstallSnapshot = {
  mode: 'none',
  storageAvailable: false,
  sessionSongs: [],
  refusals: NO_REFUSALS,
  alreadyInstalled: false,
  linkStepsOpen: false,
};

let cache: InstallSnapshot | null = null;
let linkStepsOpen = false;

function compute(): InstallSnapshot {
  const storageAvailable = isStorageAvailable();
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return {
    mode: detectMode({
      standalone,
      hasPrompt: !!window[PROMPT_GLOBAL],
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints,
    }),
    storageAvailable,
    sessionSongs: getSessionSongs(),
    refusals: getRefusals(),
    alreadyInstalled: isAlreadyInstalledMarked(),
    linkStepsOpen,
  };
}

function getSnapshot(): InstallSnapshot {
  if (!cache) cache = compute();
  return cache;
}

function getServerSnapshot(): InstallSnapshot {
  return SERVER_SNAPSHOT;
}

const subscribers = new Set<() => void>();

function refresh(): void {
  cache = null;
  subscribers.forEach((onChange) => onChange());
}

// Another tab refused the offer or marked the app installed (null: cleared).
function onStorage({ key }: StorageEvent): void {
  if (key === null || key === REFUSALS_KEY || key === INSTALLED_KEY) refresh();
}

function subscribe(onChange: () => void): () => void {
  if (subscribers.size === 0) {
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener('storage', onStorage);
  }
  subscribers.add(onChange);
  return () => {
    subscribers.delete(onChange);
    if (subscribers.size > 0) return;
    window.removeEventListener(CHANGE_EVENT, refresh);
    window.removeEventListener('storage', onStorage);
  };
}

function notify(): void {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useInstall(): InstallSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function trackSongOpen(songId: string): void {
  const current = getSessionSongs();
  if (current.includes(songId)) return;
  setSessionSongs(addSongToSession(current, songId));
  notify();
}

export function recordRefusal(): void {
  setRefusals(addRefusal(getRefusals(), Date.now()));
  notify();
}

export function markAlreadyInstalled(): void {
  setAlreadyInstalledMarked();
  notify();
}

export function setLinkStepsOpen(open: boolean): void {
  if (open === linkStepsOpen) return;
  linkStepsOpen = open;
  notify();
}

let installing = false;

// Calls the browser's install dialog once per event. A second call while the
// dialog is open does nothing (CAT-INSTALL-013). The event can be used only
// once, so it is cleared afterwards. Returns null when no answer was given.
export async function promptInstall(): Promise<
  'accepted' | 'dismissed' | null
> {
  const event = window[PROMPT_GLOBAL];
  if (!event || installing) return null;

  installing = true;
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    return outcome;
  } catch {
    // The browser refused to show the dialog; the event is spent either way.
    return null;
  } finally {
    installing = false;
    // The browser may have offered a new event meanwhile; keep that one.
    if (window[PROMPT_GLOBAL] === event) window[PROMPT_GLOBAL] = null;
    notify();
  }
}

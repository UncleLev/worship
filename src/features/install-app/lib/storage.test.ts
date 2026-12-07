import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  getRefusals,
  getSessionSongs,
  isAlreadyInstalledMarked,
  isStorageAvailable,
  setAlreadyInstalledMarked,
  setRefusals,
  setSessionSongs,
} from './storage';

// A browser with site data blocked throws on the property access itself.
function blocked(): never {
  throw new Error('SecurityError');
}

test('CAT-INSTALL: blocked storage never throws', () => {
  const target = globalThis as { window?: unknown };
  target.window = Object.defineProperties(
    {},
    { localStorage: { get: blocked }, sessionStorage: { get: blocked } },
  );
  try {
    assert.equal(isStorageAvailable(), false);
    assert.deepEqual(getSessionSongs(), []);
    assert.deepEqual(getRefusals(), { count: 0, lastAt: 0 });
    assert.equal(isAlreadyInstalledMarked(), false);
    setSessionSongs(['1']);
    setRefusals({ count: 1, lastAt: 1 });
    setAlreadyInstalledMarked();
  } finally {
    delete target.window;
  }
});

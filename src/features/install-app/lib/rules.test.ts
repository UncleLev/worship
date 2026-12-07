import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  REFUSAL_PAUSE_MS,
  addRefusal,
  addSongToSession,
  shouldShowLink,
  shouldShowOffer,
  type OfferInput,
} from './rules';

const DAY = 24 * 60 * 60 * 1000;

function offer(overrides: Partial<OfferInput> = {}): OfferInput {
  return {
    pathname: '/song/1',
    mode: 'prompt',
    sessionSongs: ['Abba', 'Bee'],
    refusals: { count: 0, lastAt: 0 },
    alreadyInstalled: false,
    storageAvailable: true,
    now: 0,
    ...overrides,
  };
}

test('CAT-INSTALL-001: the second different song is kept in the session', () => {
  assert.deepEqual(addSongToSession([], 'Abba'), ['Abba']);
  assert.deepEqual(addSongToSession(['Abba'], 'Bee'), ['Abba', 'Bee']);
});

test('CAT-INSTALL-003: the same song opened again does not count', () => {
  assert.deepEqual(addSongToSession(['Abba'], 'Abba'), ['Abba']);
});

test('CAT-INSTALL-001: only the last two distinct songs are kept', () => {
  assert.deepEqual(addSongToSession(['A', 'B'], 'C'), ['B', 'C']);
});

test('CAT-INSTALL-001, 019: no offer on one song; an unrefused one on the second', () => {
  assert.equal(shouldShowOffer(offer({ sessionSongs: ['Abba'] })), false);
  assert.equal(shouldShowOffer(offer({ sessionSongs: ['Abba', 'Bee'] })), true);
});

test('CAT-INSTALL-006: a visitor using the installed app gets no offer', () => {
  assert.equal(shouldShowOffer(offer({ mode: 'installed' })), false);
});

test('CAT-INSTALL-015: a browser that cannot install gets no offer', () => {
  assert.equal(shouldShowOffer(offer({ mode: 'none' })), false);
});

test('CAT-INSTALL-024: the "already installed" mark stops the offer', () => {
  assert.equal(
    shouldShowOffer(offer({ mode: 'ios', alreadyInstalled: true })),
    false,
  );
});

test('CAT-INSTALL-016: one refusal is counted with its time', () => {
  assert.deepEqual(addRefusal({ count: 0, lastAt: 0 }, 1000), {
    count: 1,
    lastAt: 1000,
  });
});

test('CAT-INSTALL-017: after one refusal the offer waits 14 days', () => {
  const refused = { count: 1, lastAt: 0 };
  assert.equal(REFUSAL_PAUSE_MS, 14 * DAY);
  assert.equal(
    shouldShowOffer(offer({ refusals: refused, now: 13 * DAY })),
    false,
  );
  assert.equal(
    shouldShowOffer(offer({ refusals: refused, now: 14 * DAY })),
    true,
  );
});

test('CAT-INSTALL-018: after the third refusal the offer is never shown again', () => {
  const refused = { count: 3, lastAt: 0 };
  assert.equal(
    shouldShowOffer(offer({ refusals: refused, now: 90 * DAY })),
    false,
  );
});

test('CAT-INSTALL-021, 026: the link depends on the mode alone', () => {
  // Refusals and the "already installed" mark are not inputs, so cannot hide it.
  assert.equal(shouldShowLink('prompt'), true);
  assert.equal(shouldShowLink('ios'), true);
});

test('CAT-INSTALL-022, 027: the link is hidden where nothing can install', () => {
  assert.equal(shouldShowLink('installed'), false);
  assert.equal(shouldShowLink('none'), false);
});

test('CAT-INSTALL-001: the offer is never shown on the admin pages', () => {
  assert.equal(shouldShowOffer(offer({ pathname: '/manage' })), false);
  assert.equal(shouldShowOffer(offer({ pathname: '/manage/edit/3' })), false);
});

test('CAT-INSTALL: the offer is never shown when storage is unavailable', () => {
  assert.equal(shouldShowOffer(offer({ storageAvailable: false })), false);
});

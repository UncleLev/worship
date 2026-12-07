import { test } from 'node:test';
import assert from 'node:assert/strict';

import { detectMode, isInstallable, type DeviceEnv } from './detect-mode';

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
const CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const FIREFOX_ANDROID =
  'Mozilla/5.0 (Android 14; Mobile; rv:121.0) Gecko/121.0 Firefox/121.0';
const FIREFOX_DESKTOP =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0';

function env(overrides: Partial<DeviceEnv>): DeviceEnv {
  return {
    standalone: false,
    hasPrompt: false,
    userAgent: CHROME_ANDROID,
    maxTouchPoints: 5,
    ...overrides,
  };
}

test('CAT-INSTALL-006: an installed app is reported as installed, even with a prompt', () => {
  assert.equal(
    detectMode(env({ standalone: true, hasPrompt: true })),
    'installed',
  );
});

test('CAT-INSTALL-011: a browser that offered a prompt can install', () => {
  assert.equal(detectMode(env({ hasPrompt: true })), 'prompt');
});

test('CAT-INSTALL-012: iPhone installs by hand', () => {
  assert.equal(detectMode(env({ userAgent: IPHONE_SAFARI })), 'ios');
});

test('CAT-INSTALL-012: iPad with a desktop user agent and touch installs by hand', () => {
  assert.equal(
    detectMode(env({ userAgent: MAC_SAFARI, maxTouchPoints: 5 })),
    'ios',
  );
});

test('CAT-INSTALL-015: Safari on a Mac gets no offer', () => {
  assert.equal(
    detectMode(env({ userAgent: MAC_SAFARI, maxTouchPoints: 0 })),
    'none',
  );
});

test('CAT-INSTALL-015: Firefox on Android gets no offer', () => {
  assert.equal(detectMode(env({ userAgent: FIREFOX_ANDROID })), 'none');
});

test('CAT-INSTALL-015: desktop Firefox gets no offer', () => {
  assert.equal(
    detectMode(env({ userAgent: FIREFOX_DESKTOP, maxTouchPoints: 0 })),
    'none',
  );
});

test('CAT-INSTALL-007: a browser tab that cannot tell it is installed gets no offer', () => {
  // With the app installed, the browser does not offer a prompt in the tab.
  assert.equal(detectMode(env({ hasPrompt: false })), 'none');
});

test('CAT-INSTALL-015: in-app browsers are offered nothing for now', () => {
  const tokens = ['Instagram 300.0', '[FBAN/FBIOS;FBAV/400.0]', 'Viber/21.0'];
  for (const token of tokens) {
    const userAgent = `${IPHONE_SAFARI} ${token}`;
    assert.equal(detectMode(env({ userAgent })), 'none', token);
  }
  const webView = CHROME_ANDROID.replace('Pixel 7)', 'Pixel 7; wv)');
  assert.equal(
    detectMode(env({ userAgent: webView, hasPrompt: true })),
    'none',
  );
});

test('only modes that can install are installable', () => {
  assert.equal(isInstallable('prompt'), true);
  assert.equal(isInstallable('ios'), true);
  assert.equal(isInstallable('messenger'), true);
  assert.equal(isInstallable('none'), false);
  assert.equal(isInstallable('installed'), false);
});

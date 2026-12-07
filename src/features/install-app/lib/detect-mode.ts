// How this browser can install the songbook. Pure: the caller reads the
// environment and passes it in, so the rules can be tested in Node.

export type InstallMode = 'installed' | 'messenger' | 'prompt' | 'ios' | 'none';

export type DeviceEnv = {
  // Running as an installed app (display-mode standalone, or iOS standalone).
  standalone: boolean;
  // The browser has offered an install prompt that has not been used yet.
  hasPrompt: boolean;
  userAgent: string;
  maxTouchPoints: number;
};

// iPadOS 13+ reports a desktop Mac user agent, so a touch screen tells it apart.
function isIosDevice(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

// Browsers built into other apps have no way to add the songbook to the device.
// Telegram is not covered: it may look like Chrome or Safari (T029).
function isInAppBrowser(userAgent: string): boolean {
  return /FBAN|FBAV|Instagram|Viber|Line\/|; wv\)/.test(userAgent);
}

// In-app browsers get 'none' for now. Story 4 (T030) turns them into
// 'messenger', once Telegram detection is known (T029).
export function detectMode(env: DeviceEnv): InstallMode {
  if (env.standalone) return 'installed';
  if (isInAppBrowser(env.userAgent)) return 'none';
  if (env.hasPrompt) return 'prompt';
  if (isIosDevice(env.userAgent, env.maxTouchPoints)) return 'ios';
  return 'none';
}

export function isInstallable(mode: InstallMode): boolean {
  return mode === 'prompt' || mode === 'ios' || mode === 'messenger';
}

// Browser storage that never throws. With site data blocked, even reading
// window.localStorage raises SecurityError, so it is looked up inside the try.
// Reads then return nothing and writes are dropped.

type StoreName = 'localStorage' | 'sessionStorage';

function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

export function safeStorage(store: StoreName) {
  return {
    getItem: (key: string): string | null =>
      attempt(() => window[store].getItem(key), null),
    setItem: (key: string, value: string): void =>
      attempt(() => window[store].setItem(key, value), undefined),
    removeItem: (key: string): void =>
      attempt(() => window[store].removeItem(key), undefined),
    keys: (): string[] => attempt(() => Object.keys(window[store]), []),
  };
}

# Research: App installation

**Date**: 2026-12-07. "Unverified" means it must be checked on a real browser before the work that depends on it is called done.

## D1. Manifest: a static file with relative URLs

- **Decision**: Replace `src/app/_manifest.ts` with `public/manifest.webmanifest`, using relative `start_url`, `scope` and icon paths. Link it from the root layout with the base path prefixed.
- **Rationale**: The deploy workflow's `configure-pages` step may inject a `basePath` (repository `worship`). Relative manifest URLs resolve against the manifest's own address, so they work with or without it. The current `start_url: '/'` and `./favicon-…` paths would not be reliable.
- **Alternatives**: `app/manifest.ts` with a computed base path (more moving parts, same result); hard-coding `/worship/` (breaks local runs and a custom domain).
- **Unverified**: whether the live site uses a base path. The design does not depend on it; quickstart checks both builds.

## D2. No service worker in the first version

- **Decision**: Ship without one. Verify early that Chrome fires `beforeinstallprompt`; if it does not, add a minimal pass-through worker.
- **Rationale**: Offline reading is out of scope, and a worker adds a cache that can serve stale songs. Chrome's published install criteria no longer list one.
- **Alternatives**: Add a worker now; use a PWA plugin (new dependency).
- **Observed 2026-12-07**: headless desktop Chrome on `localhost` fired `beforeinstallprompt` with no service worker. Still to confirm in normal Chrome and on Android (T011).
- **Note**: `.gitignore` ignores `public/sw.js`. If a worker is added, remove that line or the file will not be committed.

## D3. How installation is started

| Mode | Detected by | "Встановити" does |
|---|---|---|
| `installed` | display mode is standalone, or iOS `navigator.standalone` | nothing is offered |
| `messenger` | in-app browser markers (D6) | shows the hint |
| `prompt` | a captured `beforeinstallprompt` event | calls `prompt()` once |
| `ios` | iPhone or iPad | shows the manual steps |
| `none` | anything else | nothing is offered |

The event can fire before React starts, so an inline script in `<head>` captures it, next to the theme script.

## D4. Knowing the app is already installed (CAT-INSTALL-006, 007)

- **Decision**: Rely on display mode inside the app. In the browser, rely on Chromium not firing `beforeinstallprompt` while the app is installed, so the mode is `none`. Store nothing for this.
- **Rationale**: No extra API, no deploy-specific manifest fields. Uninstalling brings the offer back without stale flags.
- **Alternatives**: `navigator.getInstalledRelatedApps()` (needs `related_applications` and `id`, Chrome/Edge only); a stored "installed" flag (stays wrong after uninstall).
- **Unverified**: confirm on Android and desktop Chrome that the event does not fire once installed.

## D5. Where state lives

- **Decision**: Songs opened in this session go in `sessionStorage` (survives reload, ends with the tab or app, matching the domain term "Session"). Refusals and "already installed" go in `localStorage`. If storage throws, show no offer.
- **Alternatives**: cookies (nothing server-side reads them); memory only (reload would reset the count).

## D6. Messenger browsers

- **Decision**: One function checks known user-agent tokens (for example `FBAN`, `FBAV`, `Instagram`, `Viber`, `Line/`, Android `; wv)`) and Telegram's injected objects (`TelegramWebview`, `TelegramWebviewProxy`).
- **Rationale**: There is no standard way to ask.
- **Interim, until Story 4**: the user-agent tokens give mode `none` (no offer, no link), so nobody gets steps they cannot follow.
- **Unverified, main risk**: CAT-INSTALL-025 names Telegram. Its in-app browser can present itself as ordinary Chrome or Safari. Test on real phones **before** building Story 4. If Telegram cannot be detected, the spec has to change.

## D7. Testing

- **Decision**: Keep the rules in pure functions and test them with Node's built-in runner through `tsx`, which is already a dev dependency. Check UI and browser behavior by hand with [quickstart.md](./quickstart.md).
- **Alternatives**: add Vitest or Playwright (new dependencies for one feature; a real install dialog cannot be automated anyway).

## Spec gaps found while planning (all resolved)

Answered on 2026-12-07 and written into CAT-INSTALL 0.3.0.

| # | Gap | Decision | Scenarios |
|---|---|---|---|
| G1 | Song list link where nothing can install | Link shown only in `prompt`, `ios` and `messenger` | 027 |
| G2 | Safari on Mac and Firefox on Android | Mode `none` in this version | 015 |
| G3 | iPad | Same as iPhone | 012, 024 |
| G4 | Cancelling a dialog opened from the link | Not a refusal | 028 |
| G5 | Closing steps or hint opened from the link | × icon, not a refusal | 029 |

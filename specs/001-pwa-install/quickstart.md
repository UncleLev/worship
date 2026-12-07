# Quickstart: validating app installation

Scenario numbers are CAT-INSTALL IDs; expected results are in [spec.md](./spec.md).

## Setup

`.env.local` filled in as in `.env.local.example`.

```bash
npm run build          # produces ./out
npx serve out          # downloads `serve` on first use
```

`localhost` counts as secure, so installation works there. Another device needs HTTPS, or Chrome USB port forwarding for Android.

Reset between runs: DevTools → Application → Clear site data, and uninstall the app.

## Automated

```bash
node --import tsx --test "src/features/install-app/**/*.test.ts"
npm run lint
```

Covers the rules: 001–005, 013–019, 024, and the mode order.

## Early checks (do these first)

1. **Install event** (research D2): desktop Chrome, DevTools → Application → Manifest shows no errors, and the offer appears on a second song.
2. **Installed detection** (D4): after installing, the same site in a browser tab offers nothing (007).
3. **Telegram** (D6): open the site from a Telegram chat on Android and on iPhone and record what identifies that browser. Do this before building Story 4.

## Manual

| Where | Check |
|---|---|
| Desktop Chrome | 011, 013, 014, 020, 023, 028, and 009–010 at a narrow width |
| Android Chrome | 001, 008, 016, 021, 022, 023 |
| iPhone and iPad Safari | 012, 024, 026, 029, 006 |
| Desktop Firefox | 015, 027: no offer, no link |
| Telegram | 025 |
| `/manage` | never shows the offer |

For 017 and 018, edit `install:refusals` in DevTools to move `lastAt` into the past.

After 014, check that the song list link still starts installation, or note that it returns only after a reload.

## Base path

Add `basePath: '/worship'` to `next.config.js` temporarily, build, and check that the manifest and icons load and that `start_url` resolves under `/worship/`. Revert afterwards.

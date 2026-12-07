---
implements: CAT-INSTALL@0.3.0
---

# App installation — technical notes

## Overview
- `src/features/install-app/lib/detect-mode.ts` — which way this browser can install (`InstallMode`)
- `src/features/install-app/lib/rules.ts` — offer and link rules, session song list, refusal counting
- `src/features/install-app/lib/storage.ts` — safe reads and writes of the three storage keys
- `src/features/install-app/model/use-install.ts` — one external store shared by the offer and the link; `promptInstall()`
- `src/features/install-app/ui/install-offer.tsx` — the offer, mounted once in `src/app/layout.tsx`
- `src/features/install-app/ui/install-link.tsx` — the link on the song list (`src/widgets/song-list`)
- `src/features/install-app/ui/track-song-open.tsx` — records a song when an existing song page opens (`src/app/song/[id]/page.tsx`)
- `public/manifest.webmanifest` — standalone display, 192 and 512 icons (replaces the disabled `_manifest.ts`)

## Flow
```mermaid
sequenceDiagram
  participant B as Browser
  participant L as Root layout script
  participant S as Store (use-install)
  participant U as Offer / link
  B->>L: beforeinstallprompt
  L->>L: keep event in window.__installPrompt
  L->>S: install:change
  S->>U: mode, session songs, refusals
  U->>B: prompt() on "Встановити" (once per event)
  B-->>U: userChoice
```

## Install event
- The inline script in `<head>` captures `beforeinstallprompt` before React starts and calls `preventDefault()` so the browser's own banner does not appear.
- `appinstalled` clears the event and notifies the store.
- The event can be used once. After it is used, mode is `none` until the browser fires a new event (CAT-INSTALL-014 and 020: the link stays hidden after a cancelled dialog until then).

## Storage
| Key | Store | Meaning |
|---|---|---|
| `install:session-songs` | `sessionStorage` | last two distinct song ids (CAT-INSTALL-001, 005) |
| `install:refusals` | `localStorage` | `{ count, lastAt }` (CAT-INSTALL-016 to 018) |
| `install:already-installed` | `localStorage` | `"true"` after "Вже встановлено" (CAT-INSTALL-024) |

## State
```mermaid
stateDiagram-v2
  [*] --> offer
  offer --> steps: "Встановити" on iOS
  offer --> thanks: "Не зараз"
  offer --> closed: accepted, or dialog cancelled (counted)
  offer --> closed: "Вже встановлено"
  steps --> thanks: "Не зараз"
  thanks --> closed: after 5 s
```

## Server rendering
The store's server snapshot has mode `none`, so nothing is shown during static export or hydration. The offer and link appear only after the browser reports an install mode.

## Page space and panels
- `InstallOffer` is the only place a bottom panel is rendered, including the steps opened from the link.
- The panel publishes its height as `--install-panel-height`; `body` pads its end by it (CAT-INSTALL-009).
- The store listens to `storage` for its two `localStorage` keys, so a refusal in one tab reaches the others. Storage is probed once per page load, because a probe on every update would be announced to other tabs and loop.
- `lib/capture-script.ts` holds the early script and the names it shares with the store.

## Known limitations
- **Task:** messenger browsers get no offer and no link. Known in-app user agents are mode `none` until CAT-INSTALL-025 is built (waits for the Telegram check, T029). Telegram may not be recognised at all.
- **Open:** the install link is hidden after a cancelled dialog until the browser fires `beforeinstallprompt` again (CAT-INSTALL-020; check in Chrome, T015).
- **Unverified:** install behaviour on real devices (quickstart.md).

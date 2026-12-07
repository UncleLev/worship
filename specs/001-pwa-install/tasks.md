# Tasks: App installation (CAT-INSTALL)

**Input**: `specs/001-pwa-install/` — [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Behavior source of truth**: `docs/specs/catalog/install/install.spec.md` (0.3.0). Three-digit numbers below are its scenario IDs.

**Tests**: unit tests for the pure rules, as planned (research D7). Everything else is checked by hand. Put the scenario ID in each test name, for example `it('CAT-INSTALL-017: ...')`.

## Rules for every task

- Work on branch `feat/pwa-install`. Never push to `production`: it deploys the live site.
- No new dependencies. `output: 'export'` stays, so all logic runs in the browser.
- Import with the `@/` alias, except in files loaded by tests (`lib/`), which use relative paths.
- Styles: SCSS modules, `@use '@/shared/styles/mixins.scss' as *;`, theme tokens via `color(...)`, mobile first, `@include laptop` for desktop. Components that use state or browser APIs start with `'use client'`.
- Ukrainian text must be copied exactly from [contracts/ui.md](./contracts/ui.md).
- Build with `npx next build` (`npm run build` starts with `rm -rf`, which needs a Unix shell).
- Tasks marked **(needs a person)** require a real browser or phone. Do not tick them without that check.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup — make the app installable

- [X] T001 [P] Create `public/manifest.webmanifest` exactly as in `contracts/manifest.md`: `name` and `short_name` "Worship", `description` "Міні пісеник", `lang` "uk", `start_url` "./", `scope` "./", `display` "standalone", `background_color` and `theme_color` "#2f2c68"; icons with relative `src` and `type` "image/png": `favicon-192x192.png` (192x192, purpose "any"), `favicon-512x512.png` (512x512, "any"), `favicon-512x512.png` (512x512, "maskable")
- [X] T002 [P] In `next.config.js`, after the `nextConfig` object, set `nextConfig.env.NEXT_PUBLIC_BASE_PATH = nextConfig.basePath || ''` (the deploy workflow may inject `basePath` into the object)
- [X] T003 In `src/app/layout.tsx` add `manifest: \`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/manifest.webmanifest\`` to `metadata`, and delete `src/app/_manifest.ts`
- [X] T004 Build with `npx next build` and confirm `out/manifest.webmanifest` exists and `out/index.html` links it once. Then temporarily add `basePath: '/worship'` to `next.config.js`, rebuild, confirm the link is `/worship/manifest.webmanifest` (not doubled), and revert

---

## Phase 2: Foundational — blocks all stories

- [X] T005 [P] Create `src/features/install-app/lib/storage.ts`: safe helpers over `localStorage` and `sessionStorage` that never throw. Keys: `install:session-songs` (session; array of distinct song ids, keep at most 2), `install:refusals` (local; `{ "count": number, "lastAt": number }` in ms), `install:already-installed` (local; `"true"`). Missing or unreadable values mean no songs, never refused, not marked. Export `isStorageAvailable()`, getters, `recordSong(id)`, `addRefusal(now)`, `markAlreadyInstalled()`
- [X] T006 [P] Create `src/features/install-app/lib/detect-mode.ts`: type `InstallMode = 'installed' | 'messenger' | 'prompt' | 'ios' | 'none'` and pure `detectMode(env)` with `env = { standalone: boolean; hasPrompt: boolean; userAgent: string; maxTouchPoints: number }` (US4 adds messenger fields). Order: `installed` if standalone; `prompt` if hasPrompt; `ios` if the user agent has iPhone, iPad or iPod, or has "Macintosh" and `maxTouchPoints > 1` (iPad); else `none`. A Mac with no touch and Firefox on Android without a prompt are `none` (015). Export `isInstallable(mode)`: true for `prompt`, `ios`, `messenger`
- [X] T007 Create `src/features/install-app/lib/detect-mode.test.ts` using `node:test` and `node:assert/strict`: standalone wins over a prompt; prompt; iPhone; iPad with desktop user agent and touch; Mac Safari is `none`; desktop Firefox is `none` (006, 015). Run `node --import tsx --test "src/features/install-app/**/*.test.ts"`
- [X] T008 In `src/app/layout.tsx` add an inline script in `<head>`, next to `THEME_SCRIPT`, that runs before React: on `beforeinstallprompt` call `preventDefault()`, store the event in `window.__installPrompt`, dispatch `window` event `install:change`; on `appinstalled` set `window.__installPrompt = null` and dispatch `install:change`
- [X] T009 Create `src/features/install-app/model/use-install.ts` (`'use client'`): one external store read with `useSyncExternalStore`, shared by offer and link. Snapshot: `mode` (from `detectMode`, with standalone = `matchMedia('(display-mode: standalone)').matches || navigator.standalone === true`, hasPrompt = `!!window.__installPrompt`), session song count, refusals, already-installed mark. Server snapshot: mode `none`, nothing else, to avoid hydration mismatch. Cache the snapshot object and rebuild it only on `install:change`. Export actions that write storage and dispatch `install:change`, and `promptInstall(): Promise<'accepted' | 'dismissed' | 'busy'>` that returns `busy` while a dialog is open (013), calls `prompt()` once, awaits `userChoice`, then clears `window.__installPrompt` (an event can be used once). Declare the `Window` and `BeforeInstallPromptEvent` types here
- [X] T010 Create `src/features/install-app/index.ts` as the public entry, in the style of `src/features/search-songs/index.ts`
- [ ] T011 **(needs a person)** Early check, research D2: serve `out` (`npx serve out`), open in desktop Chrome; DevTools → Application → Manifest shows no errors and `window.__installPrompt` is not null. If it stays null, add a minimal pass-through service worker `public/sw.js` with a `fetch` handler and no caching, register it with the base path from `src/app/layout.tsx`, remove the `public/sw.js` line from `.gitignore`, and record the result in `specs/001-pwa-install/research.md`

**Checkpoint**: Chrome reports the app installable.

---

## Phase 3: User Story 1 — install from the song list (P1) 🎯 MVP

**Goal**: A visitor installs the songbook from the song list and opens it from the home screen.

**Independent test**: Tap "Встановити застосунок", install, start the "Worship" icon, see the song list.

- [X] T012 [P] [US1] Create `src/features/install-app/ui/install-panel.tsx` and `install-panel.module.scss`: a presentational bottom panel, fixed to the bottom, no overlay, no focus trap; props for text, buttons and an optional × close icon button with `aria-label="Закрити"`; renders a spacer in the page flow with the panel's measured height so the end of the page stays readable (009); width limited on laptop; works in light and dark
- [X] T013 [US1] Create `src/features/install-app/ui/install-link.tsx` and `install-link.module.scss`: button "Встановити застосунок", rendered only when `isInstallable(mode)` (022, 027). In `prompt` it calls `promptInstall()`; the result never counts a refusal (028). In `ios` it opens the panel with "Натисніть «Поділитися», потім «На початковий екран»" and ×; × closes it and counts nothing (029). Export from `src/features/install-app/index.ts`
- [X] T014 [US1] Render `<InstallLink />` in `src/widgets/song-list/ui/song-list.tsx`, directly under the `page__search` block
- [ ] T015 [US1] **(needs a person)** Check 011, 020, 022, 023, 027, 028 in desktop Chrome and Firefox per `specs/001-pwa-install/quickstart.md`. After cancelling the dialog, note in `research.md` whether the link comes back without a reload; if it does not, ask the owner before changing behavior
- [ ] T016 [US1] **(needs a person, needs an HTTPS address)** Check 012 and 029 on iPhone and iPad Safari per `specs/001-pwa-install/quickstart.md`. There is no preview address today; ask the owner how to provide one

**Checkpoint**: Story 1 works on its own and can be released.

---

## Phase 4: User Story 2 — offer on the second song (P2)

**Goal**: A visitor reading a second different song is offered installation without being blocked.

**Independent test**: Open two different songs in one session; the offer appears, stays, and starts installation.

**Release note**: do not release without User Story 3.

- [X] T017 [P] [US2] Create `src/features/install-app/lib/rules.ts` with pure `shouldShowOffer({ pathname, mode, songCount, refusals, alreadyInstalled, storageAvailable, now })`: true only when storage is available, pathname does not start with `/manage`, `isInstallable(mode)`, `songCount >= 2`, not already installed, and (`refusals.count == 0`, or `refusals.count < 3` and `now - refusals.lastAt >= 14 * 24 * 60 * 60 * 1000`)
- [X] T018 [US2] Create `src/features/install-app/lib/rules.test.ts` covering 001–005 (distinct song counting through `recordSong` with a stubbed storage), 015, 017 (13 and 14 days), 018, 019, 024, and `/manage`
- [X] T019 [P] [US2] Create `src/features/install-app/ui/track-song-open.tsx` (`'use client'`, returns null): in an effect calls the store action for `recordSong(songId)`. Export it
- [X] T020 [US2] In `src/app/song/[id]/page.tsx` render `<TrackSongOpen songId={row.id} />` only in the branch where the song exists (004). Do not put it in `SongView`, which the admin editor reuses
- [X] T021 [US2] Create `src/features/install-app/ui/install-offer.tsx` using `InstallPanel`: shown when `shouldShowOffer(...)` with `usePathname()`. Text "Встановіть пісенник, щоб не шукати посилання", buttons "Встановити" and "Не зараз"; no ×; tap outside, scroll and navigation do nothing (010). "Встановити": in `prompt` call `promptInstall()` and hide on `accepted`; in `ios` replace the text with "Натисніть «Поділитися», потім «На початковий екран»" and remove "Встановити" (012). Export it
- [X] T022 [US2] Render `<InstallOffer />` once in `<body>` of `src/app/layout.tsx`, after `{children}`. If the offer and the link's panel could both be open, show only the one the visitor opened from the link
- [ ] T023 [US2] **(needs a person)** Check 001–011, 013, 015 in desktop and Android Chrome; confirm 007 (after installing, the browser tab offers nothing) and record the result under D4 in `specs/001-pwa-install/research.md`

**Checkpoint**: The offer appears and installs. Not yet releasable.

---

## Phase 5: User Story 3 — respect refusals, recover from mistakes (P3)

**Goal**: Refusals are remembered, and a mistaken tap is recoverable.

**Independent test**: Refuse, confirm the offer stays away, then install from the song list.

- [X] T024 [US3] In `src/features/install-app/ui/install-offer.tsx`: "Не зараз" calls `addRefusal(Date.now())` (count + 1, `lastAt` = now) and then shows "Встановити можна будь-коли зі списку пісень" in the same place with `role="status"`, removed after 5 seconds and without buttons (016)
- [X] T025 [US3] In `src/features/install-app/ui/install-offer.tsx`: when `promptInstall()` from the offer returns `dismissed`, hide the offer and add one refusal, without the confirmation message (014); `busy` does nothing
- [X] T026 [US3] In `src/features/install-app/ui/install-offer.tsx`: in `ios` mode add the button "Вже встановлено", also after the steps are shown; it calls `markAlreadyInstalled()` and closes the offer (024). The song list link ignores the mark (026)
- [X] T027 [US3] Add tests to `src/features/install-app/lib/rules.test.ts` for `addRefusal` counting (016) and for the link staying installable after 3 refusals and after the mark (021, 026)
- [ ] T028 [US3] **(needs a person)** Check 014, 016–019, 021 in Chrome (edit `install:refusals` in DevTools to age it) and 024, 026 on iPhone or iPad, per `specs/001-pwa-install/quickstart.md`

**Checkpoint**: Stories 1–3 are releasable together.

---

## Phase 6: User Story 4 — messenger hint (P4)

**Goal**: A visitor inside a messenger's browser is told to open the songbook in the main browser.

**Independent test**: Open two songs from a Telegram chat and see the hint.

- [ ] T029 [US4] **(needs a person)** Do this before T030: open the site from a Telegram chat on Android and on iPhone and record in `specs/001-pwa-install/research.md` (D6) the user agent and whether `window.TelegramWebview` or `window.TelegramWebviewProxy` exists. If nothing distinguishes it, stop and ask the owner to change 025 in CAT-INSTALL
- [ ] T030 [US4] In `src/features/install-app/lib/detect-mode.ts` add `isMessengerBrowser` using what T029 found plus the user agent tokens `FBAN`, `FBAV`, `Instagram`, `Viber`, `Line/`, `; wv)`; add the needed fields to `env` and to `model/use-install.ts`. `messenger` is checked after `installed` and before `prompt`
- [ ] T031 [US4] Add cases to `src/features/install-app/lib/detect-mode.test.ts` with the real user agents from T029 (025), plus ordinary Chrome and Safari that must not match
- [ ] T032 [US4] In `install-offer.tsx` and `install-link.tsx` under `src/features/install-app/ui/`: in `messenger` mode show "Щоб встановити пісенник, відкрийте посилання у браузері"; the offer has only "Не зараз" (counted as a refusal), the link's panel has only ×
- [ ] T033 [US4] **(needs a person)** Check 025 in Telegram on a phone per `specs/001-pwa-install/quickstart.md`

---

## Phase 7: Polish

- [X] T034 [P] Create `docs/specs/catalog/install/install.tech.md` from `docs/specs/_framework/templates/` with `implements: CAT-INSTALL@0.3.0`: modules, offer state, the install event and storage keys, and known limitations found during checks
- [X] T035 Run `node --import tsx --test "src/features/install-app/**/*.test.ts"`, `npm run lint` and `npx next build`; fix failures caused by this feature
- [ ] T036 **(needs a person)** Run the whole of `specs/001-pwa-install/quickstart.md` and list any scenario of 001–029 not checked

---

## Dependencies & Execution Order

```text
Setup (T001–T004) → Foundational (T005–T011) → US1 (T012–T016) → US2 (T017–T023) → US3 (T024–T028)
                                                  └────────────→ US4 (T029–T033; offer part needs T021)
                                                                          all → Polish (T034–T036)
```

- T003 needs T001 and T002. T007 needs T006. T008 → T009 → T010.
- US2 reuses the panel from T012. US3 edits the offer from T021.
- T029 can be done at any time after the site is reachable from a phone over HTTPS.
- Checks that need a phone do not block coding the next phase, but they block release.

## Parallel Opportunities

| Where | Tasks that can run together |
|---|---|
| Setup | T001, T002 |
| Foundational | T005, T006 |
| US1 | none: T012 → T013 → T014 |
| US2 | T017, T019 |
| US3 | none: T024–T026 edit one file |
| US4 | none |
| Polish | T034 alongside T035 |

## Implementation Strategy

- **MVP**: Phases 1–3. Visitors can install from the song list; this already solves the lost-address problem.
- **Second release**: Phases 4 and 5 together.
- **Third release**: Phase 6, only if T029 shows Telegram can be recognised.
- Commit after each phase, and only when the owner has asked for commits. Releasing means pushing to `production`, which needs the owner's explicit approval.

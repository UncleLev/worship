# Implementation Plan: App installation (CAT-INSTALL)

**Branch**: `feat/pwa-install` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/001-pwa-install/spec.md`; source of truth `docs/specs/catalog/install/install.spec.md` 0.3.0

## Summary

Make the songbook installable (a real manifest in standalone display) and add a client-side `install-app` feature: a link on the song list, an offer on the second song of a session, remembered refusals and a messenger hint. No service worker, no new dependencies, no backend changes.

## Technical Context

**Language/Version**: TypeScript 5.7, Node 20 in CI

**Primary Dependencies**: Next.js 15 (`output: 'export'`), React 19, SCSS modules, classnames

**Storage**: `localStorage` and `sessionStorage` only ([data-model.md](./data-model.md))

**Testing**: no test setup today; Node's test runner through `tsx` for the rules, manual checks for the rest

**Target Platform**: mobile browsers first, then desktop; static hosting on GitHub Pages

**Project Type**: static web app

**Performance Goals**: no network requests and no new dependencies added by the feature

**Constraints**: static export; must work with or without a base path; offline reading out of scope; Ukrainian wording fixed

**Scale/Scope**: one feature folder, one manifest, small edits to three existing files

## Constitution Check

No `.specify/memory/constitution.md` exists, so there are no formal gates. Checked against the project's own conventions instead, before and after design:

| Convention | Result |
|---|---|
| Static export, client-side only | Pass |
| Mobile first, `@include laptop` for desktop | Pass |
| Feature-sliced layout under `src/` | Pass |
| Behavior defined in `docs/specs/` first | Pass; gaps G1–G5 in [research.md](./research.md) are resolved in 0.3.0 |

## Project Structure

### Documentation (this feature)

```text
specs/001-pwa-install/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── manifest.md
│   └── ui.md
├── checklists/requirements.md
└── tasks.md             # not created yet
```

### Source Code (repository root)

```text
public/
└── manifest.webmanifest                  # new

src/
├── app/
│   ├── _manifest.ts                      # delete
│   ├── layout.tsx                        # manifest link, event capture script, <InstallOffer />
│   └── song/[id]/page.tsx                # <TrackSongOpen /> only when the song exists
├── widgets/song-list/ui/song-list.tsx    # <InstallLink />
└── features/install-app/                 # new
    ├── index.ts
    ├── lib/
    │   ├── rules.ts                      # pure: offer visibility, refusals
    │   ├── rules.test.ts
    │   ├── detect-mode.ts                # pure over an injected environment
    │   ├── detect-mode.test.ts
    │   └── storage.ts                    # safe read/write
    ├── model/use-install.ts              # event, appinstalled, shared state
    └── ui/
        ├── install-offer.tsx + .module.scss
        ├── install-link.tsx + .module.scss
        └── track-song-open.tsx

next.config.js                            # expose the base path to the client
```

**Structure Decision**: one new feature slice. Song tracking sits in the song route, not in `SongView`, because the admin editor reuses `SongView` for previews. The offer and the link share one external store so they never disagree about the install event.

## Delivery order

| Step | Content | Done when |
|---|---|---|
| 1 | Manifest, base path, icons | Chrome reports the app installable; early check D2 passes |
| 2 | Story 1: mode detection and song list link | 011, 012, 020, 022, 023, 027–029 |
| 3 | Stories 2 and 3 together: session count, offer, refusals | 001–010, 013–019, 021, 024, 026 |
| 4 | Story 4: messenger hint, after the Telegram check | 025 |

Stories 2 and 3 ship together: an offer that forgets refusals must not reach visitors. A push to `production` deploys the live site, so nothing is pushed there until the manual checks pass.

## Risks

| Risk | Effect | Handling |
|---|---|---|
| Telegram's browser cannot be detected | 025 cannot be met | Check on real phones first; change the spec if needed |
| Chrome needs a service worker for the install event | No offer on Chromium | Checked in step 1; add a minimal worker |
| No new install event after a cancelled dialog | 020 only works after a reload | Observe in quickstart; decide then |
| iPhone testing needs HTTPS | 012, 024, 026 cannot be checked on localhost | Needs a preview address; there is none today |

## Complexity Tracking

No violations.

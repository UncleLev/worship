# Feature Specification: App installation (CAT-INSTALL)

**Feature Branch**: `feat/pwa-install`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "CAT-INSTALL"

**Source of truth**: [`docs/specs/catalog/install/install.spec.md`](../../docs/specs/catalog/install/install.spec.md), version 0.3.0. This document is its Spec Kit view for planning and tasks. If the two disagree, CAT-INSTALL wins; change behavior there first. Numbers in brackets such as [001] are the scenario IDs `CAT-INSTALL-001`.

## Clarifications

### Session 2026-12-07

- Q: Is the song list link shown in browsers that cannot install the app? → A: No. It is shown only where tapping it does something: install dialog, iPhone steps or messenger hint.
- Q: Are Safari on a Mac and Firefox on Android offered installation? → A: Not in this version: no offer and no link there.
- Q: Does an iPad behave like an iPhone? → A: Yes: the same manual steps and the "Вже встановлено" button.
- Q: Is cancelling a dialog opened from the song list link a refusal? → A: No. Only "Не зараз" and cancelling a dialog opened from the offer count.
- Q: How are the steps or hint opened from the song list link closed? → A: With an × icon; closing is not a refusal.

## User Scenarios & Testing *(mandatory)*

Visitors often lose the address of the songbook. Installing it puts it on the device's home screen.

Unless a scenario says otherwise: the device supports installation, the app is not installed and the visitor has never refused.

### User Story 1 - Install the songbook from the song list (Priority: P1)

A visitor who wants to keep the songbook installs it from the song list and later opens it from the device's home screen.

**Why this priority**: It solves the lost-address problem on its own, and every other story starts installation the same way.

**Independent Test**: Tap "Встановити застосунок" on the song list, complete installation, then start the app from the "Worship" icon.

**Acceptance Scenarios**:

1. **Given** a device with its own install dialog, **When** the visitor taps "Встановити застосунок", **Then** the dialog opens [011, 020]; cancelling it counts no refusal [028]
2. **Given** Safari on an iPhone or iPad, **When** the visitor starts installation, **Then** the steps "Натисніть «Поділитися», потім «На початковий екран»" are shown [012]
3. **Given** the visitor installed the app while reading a song, **When** they start it from the icon, **Then** the song list opens [023]
4. **Given** the visitor is using the installed app, **When** the song list opens, **Then** the install link is not shown [022]
5. **Given** a browser with no install dialog that is not on iPhone, iPad or inside a messenger, **When** the song list opens, **Then** the install link is not shown [027]
6. **Given** the steps were opened from the link, **When** the visitor taps "×", **Then** they close and no refusal is counted [029]

---

### User Story 2 - Offer installation to a visitor who is reading songs (Priority: P2)

A visitor who opens a second different song in one session is offered installation, without being interrupted while reading.

**Why this priority**: It reaches visitors who would not look for the link themselves.

**Independent Test**: Open two different songs in one session and check that the offer appears, stays non-blocking and starts installation.

**Acceptance Scenarios**:

1. **Given** one song opened in this session, **When** the visitor opens another, **Then** "Встановіть пісенник, щоб не шукати посилання" is shown with "Встановити" and "Не зараз" [001]
2. **Given** no other song opened in this session, **When** the visitor opens a song, opens the same song again, or opens a song page that does not exist, **Then** no offer is shown [002–004]
3. **Given** a new session, **When** the visitor opens their first song in it, **Then** no offer is shown [005]
4. **Given** the offer is shown, **When** the visitor scrolls or taps outside it, **Then** it stays, the whole song remains readable and no refusal is counted [009, 010]
5. **Given** the offer is shown, **When** the visitor taps "Встановити" once or twice in a row, **Then** installation starts once [011–013]
6. **Given** the installed app is in use or the browser can tell it is installed, **When** a second song is opened, **Then** no offer is shown [006, 007]
7. **Given** the offer is shown, **When** the app is installed from the browser menu, **Then** the offer disappears [008]
8. **Given** a browser that cannot install and is not a messenger's own browser, **When** a second song is opened, **Then** no offer is shown [015]

---

### User Story 3 - Respect a refusal and recover from a mistake (Priority: P3)

A visitor who refuses is not nagged, and a visitor who tapped the wrong button can still install.

**Why this priority**: It keeps the offer from becoming an annoyance. It must ship together with Story 2.

**Independent Test**: Refuse the offer, check it stays away for the required time, and install from the song list.

**Acceptance Scenarios**:

1. **Given** the offer is shown, **When** the visitor taps "Не зараз", **Then** it closes, one refusal is counted and "Встановити можна будь-коли зі списку пісень" is shown [016]
2. **Given** the install dialog was opened from the offer, **When** the visitor cancels it, **Then** the offer closes and one refusal is counted [014]
3. **Given** one refusal 13 days ago, **When** a second song is opened, **Then** no offer is shown; at 14 days it is shown [017]
4. **Given** three refusals, **When** any time has passed, **Then** the offer is never shown again [018], and the song list link is still there [021]
5. **Given** the offer was ignored until the session ended, **When** a second song is opened in a new session, **Then** the offer is shown [019]
6. **Given** Safari on an iPhone or iPad, **When** the visitor taps "Вже встановлено", **Then** the offer closes and does not return in this browser [024]; the song list link remains [026]

---

### User Story 4 - Help a visitor inside a messenger (Priority: P4)

A visitor reading in a messenger's own browser, which cannot install, is told to open the songbook in their main browser.

**Why this priority**: It covers a narrower situation and gives guidance only.

**Independent Test**: Open two songs in the browser built into Telegram.

**Acceptance Scenarios**:

1. **Given** the browser built into Telegram, **When** a second song is opened, **Then** "Щоб встановити пісенник, відкрийте посилання у браузері" is shown with "Не зараз" [025]

### Edge Cases

- Same song twice, or a song that does not exist: does not count as a second song [003, 004]
- Repeated tap on install: one dialog [013]
- A browser with no way to install, including one where the app is already installed and no dialog is available: no song list link [027]
- Cancelled install dialog: counts as a refusal when opened from the offer [014], not when opened from the song list link [028]
- Installation through the browser menu while the offer is open [008]
- Steps or hint opened from the song list link close with an × icon, which is not a refusal [029]
- Refusals are remembered per browser; clearing site data or changing browser starts again
- An iPhone or iPad browser cannot tell that the app is installed, which is why "Вже встановлено" exists [024]

## Requirements *(mandatory)*

### Functional Requirements

| ID | Requirement | CAT-INSTALL rule | Scenarios |
|---|---|---|---|
| **FR-001** | The install offer MUST appear when the visitor opens a second different song in one session | R01 | 001–005 |
| **FR-002** | A visitor known to have the app installed MUST NOT be asked to install it | R02 | 006–008, 024 |
| **FR-003** | The offer MUST NOT block reading and MUST close only through its own buttons, or when installation happens | R03 | 008–010 |
| **FR-004** | Accepting MUST start installation in the way the device supports, and no offer is made where neither a way to install nor the messenger hint applies | R04 | 011–015 |
| **FR-005** | A refused offer MUST stay away for 14 days, and after the third refusal MUST NOT be shown again | R05 | 016–019, 028 |
| **FR-006** | A visitor not using the installed app MUST be able to start installation from the song list at any time where the browser offers a way (install dialog, manual steps or messenger hint); elsewhere the link MUST NOT be shown | R06 | 020–022, 026, 027, 029 |
| **FR-007** | The installed app MUST open on the song list | R07 | 023 |
| **FR-008** | Inside a messenger's own browser the offer MUST tell the visitor to open the songbook in the main browser | R08 | 025 |

### Key Entities

- **Session**: one visit, during which the different songs opened are counted
- **Refusal record**: how many times the visitor refused and when the last one was; kept in the browser
- **Already-installed mark**: set by "Вже встановлено"; stops the offer in that browser

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 29 CAT-INSTALL scenarios pass
- **SC-002**: On a device with its own install dialog, a visitor installs from the offer in no more than 2 taps
- **SC-003**: A visitor with the installed app reaches the song list with 1 tap from the home screen, without knowing the address
- **SC-004**: A visitor who refuses three times sees the offer exactly three times, however long they keep using the songbook

## Assumptions

- Applies to phones, tablets and laptops where the browser has its own install dialog, plus manual steps on iPhone and iPad
- Safari on a Mac and Firefox on Android get no offer and no link in this version, although they can install by hand
- Out of scope: reading songs offline, notifications, app stores, removing the app, the admin area, and sharing refusals across devices or browsers
- The product collects no usage data, so success is verified by testing, not by measuring how many visitors install
- The installed app is named "Worship" and uses the new icon (W above an open book)
- The Ukrainian wording above is approved and does not exist in the app yet

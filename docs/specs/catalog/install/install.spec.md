---
id: CAT-INSTALL
title: App installation
summary: Offers a visitor who reads more than one song to install the songbook on the device, so the song list is not lost.
domain: catalog
tags: [device-memory, double-submit, invitation]
version: 0.3.0
status: draft
related: [CAT-SEARCH, CAT-VIEW]
---

# App installation

## Purpose
A visitor often loses the address of the songbook. Installing it puts the songbook on the device's home screen, so the visitor reaches the song list with one tap. The offer reaches visitors who actually use the songbook, without nagging those who refuse.

## Scope
**In scope:**
- The install offer, when it is shown and when it is not
- Refusing the offer, and installing later after a refusal or an accidental tap
- Starting installation, including devices where the visitor has to do it by hand
- Phones, tablets and laptops alike
- A hint inside a messenger's own browser
- What opens when the installed app is started

**Out of scope:**
- Reading songs without a network connection
- Notifications
- Publishing to app stores
- Removing the installed app
- Offering installation in the admin area
- Remembering refusals across devices or browsers, or after the visitor clears site data
- Installing by hand anywhere but iPhone and iPad, for example Safari on a Mac or Firefox on Android

## Actors
Actors are defined in `../../_actors/`.
- **Visitor** (`_actors/visitor.md`) — accepts, refuses or ignores the offer, and can install later
- **Device installer** (`_actors/device-installer.md`) — says whether installation is possible and performs it

## Behavior

What the feature does, one line per rule. The rules below are the requirements; scenarios under each rule prove them.

| Rule | Requirement | Invariants | Scenarios |
|---|---|---|---|
| CAT-INSTALL-R01 | The install offer appears when the visitor opens a second different song in one session | — | 001–005 |
| CAT-INSTALL-R02 | A visitor who is known to have the app installed is not asked to install it | — | 006–008, 024 |
| CAT-INSTALL-R03 | The install offer does not block reading and closes only through its own buttons | — | 009–010 |
| CAT-INSTALL-R04 | Accepting the offer starts installation in the way the device supports | — | 011–015 |
| CAT-INSTALL-R05 | A refused offer stays away for 14 days, and after the third refusal it is not shown again | — | 016–019, 028 |
| CAT-INSTALL-R06 | A visitor who is not using the installed app can start installation from the song list wherever the browser offers a way | — | 020–022, 026, 027, 029 |
| CAT-INSTALL-R07 | The installed app opens on the song list | — | 023 |
| CAT-INSTALL-R08 | Inside a messenger's own browser the offer tells the visitor to open the songbook in the main browser | — | 025 |

## Scenarios

The UI text below does not exist in the app yet; it is the approved wording to build.

```gherkin
Feature: App installation

  Background:
    Given the device supports installation
    And the app is not installed
    And the visitor has never refused the offer

  @CAT-INSTALL-R01
  Rule: The install offer appears when the visitor opens a second different song in one session

    @CAT-INSTALL-001 @approved @happy @invitation
    Scenario: Second song in a session
      Given the visitor has opened the song "Abba" in this session
      When the visitor opens another song
      Then the offer "Встановіть пісенник, щоб не шукати посилання" is shown
      And it has the buttons "Встановити" and "Не зараз"

    @CAT-INSTALL-002 @approved @edge @invitation
    Scenario: First song in a session
      Given the visitor has opened no song in this session
      When the visitor opens the song "Abba"
      Then no install offer is shown

    @CAT-INSTALL-003 @approved @edge @invitation
    Scenario: Same song opened again
      Given the only song opened in this session is "Abba"
      When the visitor opens "Abba" again
      Then no install offer is shown

    @CAT-INSTALL-004 @approved @edge @invitation
    Scenario: A page without a song does not count
      Given the only song opened in this session is "Abba"
      When the visitor opens the song page with id 999, which does not exist
      Then no install offer is shown

    @CAT-INSTALL-005 @approved @edge @invitation
    Scenario: New session starts the count again
      Given the visitor opened the song "Abba" and then ended the session
      When the visitor opens another song in a new session
      Then no install offer is shown

  @CAT-INSTALL-R02
  Rule: A visitor who is known to have the app installed is not asked to install it

    @CAT-INSTALL-006 @approved @happy @invitation
    Scenario: Using the installed app
      Given the visitor started the installed app
      When the visitor opens a second different song
      Then no install offer is shown

    @CAT-INSTALL-007 @approved @edge @invitation
    Scenario: Installed, but the site is opened in the browser
      Given the app is installed and the browser can tell that it is
      When the visitor opens a second different song in the browser
      Then no install offer is shown

    @CAT-INSTALL-008 @approved @happy @invitation
    Scenario: Installed while the offer is on screen
      Given the install offer is shown
      When the visitor installs the app from the browser menu
      Then the offer disappears

    @CAT-INSTALL-024 @approved @edge @device-memory @invitation
    Scenario: iPhone or iPad visitor says the app is already installed
      Given the visitor uses Safari on an iPhone or iPad
      And the install offer has the button "Вже встановлено"
      When the visitor taps "Вже встановлено"
      Then the offer closes
      And it is not shown again in this browser

  @CAT-INSTALL-R03
  Rule: The install offer does not block reading and closes only through its own buttons

    @CAT-INSTALL-009 @approved @happy @invitation
    Scenario: Reading while the offer is shown
      Given the install offer is shown on a song page
      When the visitor scrolls to the end of the song
      Then the last line of the song can be read in full
      And the offer is still shown

    @CAT-INSTALL-010 @approved @edge @invitation
    Scenario: Tap outside the offer
      Given the install offer is shown on a song page
      When the visitor taps outside the offer
      Then the offer is still shown
      And no refusal is counted

  @CAT-INSTALL-R04
  Rule: Accepting the offer starts installation in the way the device supports

    @CAT-INSTALL-011 @approved @happy
    Scenario: Device with its own install dialog
      Given the device has its own install dialog
      And the install offer is shown
      When the visitor taps "Встановити"
      Then the device's install dialog opens

    @CAT-INSTALL-012 @approved @happy
    Scenario: Device where the visitor installs by hand
      Given the visitor uses Safari on an iPhone or iPad
      And the install offer is shown
      When the visitor taps "Встановити"
      Then the steps "Натисніть «Поділитися», потім «На початковий екран»" are shown

    @CAT-INSTALL-013 @approved @edge @double-submit
    Scenario: Repeated tap on install
      Given the install offer is shown
      When the visitor taps "Встановити" twice in a row
      Then one install dialog opens

    @CAT-INSTALL-014 @approved @edge @device-memory
    Scenario: Install dialog cancelled
      Given the device's install dialog is open after a tap on "Встановити"
      When the visitor cancels the dialog
      Then the offer closes
      And one refusal is counted

    @CAT-INSTALL-015 @approved @error @invitation
    Scenario: Browser that cannot install
      Given the browser has no install dialog
      And the device is not an iPhone or iPad
      And it is not a messenger's own browser
      When the visitor opens a second different song
      Then no install offer is shown

  @CAT-INSTALL-R05
  Rule: A refused offer stays away for 14 days, and after the third refusal it is not shown again

    @CAT-INSTALL-016 @approved @happy @device-memory
    Scenario: Refusing the offer
      Given the install offer is shown
      When the visitor taps "Не зараз"
      Then the offer closes
      And one refusal is counted
      And the message "Встановити можна будь-коли зі списку пісень" is shown

    @CAT-INSTALL-017 @approved @edge @device-memory @invitation
    Scenario Outline: Return after one refusal
      Given the visitor refused the offer once, <days> days ago
      When the visitor opens a second different song in a session
      Then the offer is <result>

      Examples:
        | days | result    |
        | 13   | not shown |
        | 14   | shown     |

    @CAT-INSTALL-018 @approved @edge @device-memory @invitation
    Scenario: Third refusal
      Given the visitor has refused the offer 3 times
      And the last refusal was 90 days ago
      When the visitor opens a second different song in a session
      Then no install offer is shown

    @CAT-INSTALL-019 @approved @edge @device-memory @invitation
    Scenario: Offer ignored
      Given the visitor ended a session with the offer on screen, without tapping its buttons
      When the visitor opens a second different song in a new session
      Then the offer is shown

    @CAT-INSTALL-028 @approved @edge @device-memory
    Scenario: Install dialog from the song list cancelled
      Given the device's install dialog is open after a tap on "Встановити застосунок"
      When the visitor cancels the dialog
      Then no refusal is counted

  @CAT-INSTALL-R06
  Rule: A visitor who is not using the installed app can start installation from the song list wherever the browser offers a way

    @CAT-INSTALL-020 @approved @happy
    Scenario: Installing after an accidental refusal
      Given the visitor tapped "Не зараз" by mistake
      When the visitor taps "Встановити застосунок" on the song list
      Then installation starts as after a tap on "Встановити" in the offer

    @CAT-INSTALL-021 @approved @edge @device-memory
    Scenario: Link stays after the third refusal
      Given the visitor has refused the offer 3 times
      When the visitor opens the song list
      Then the link "Встановити застосунок" is shown

    @CAT-INSTALL-022 @approved @edge
    Scenario: No link in the installed app
      Given the visitor started the installed app
      When the song list opens
      Then the link "Встановити застосунок" is not shown

    @CAT-INSTALL-026 @approved @edge @device-memory
    Scenario: "Вже встановлено" tapped by mistake
      Given the visitor tapped "Вже встановлено" without having the app
      When the visitor opens the song list
      Then the link "Встановити застосунок" is shown

    @CAT-INSTALL-027 @approved @edge
    Scenario: No link where the browser offers no way to install
      Given the browser has no install dialog
      And the device is not an iPhone or iPad
      And it is not a messenger's own browser
      When the visitor opens the song list
      Then the link "Встановити застосунок" is not shown

    @CAT-INSTALL-029 @approved @edge
    Scenario: Closing the steps opened from the song list
      Given the visitor uses Safari on an iPhone or iPad
      And the install steps are shown after a tap on "Встановити застосунок"
      When the visitor taps the "×" icon
      Then the steps close
      And no refusal is counted

  @CAT-INSTALL-R07
  Rule: The installed app opens on the song list

    @CAT-INSTALL-023 @approved @happy
    Scenario: Starting the app after installing from a song page
      Given the visitor installed the app while reading the song "Abba"
      When the visitor taps the "Worship" icon on the device
      Then the song list opens

  @CAT-INSTALL-R08
  Rule: Inside a messenger's own browser the offer tells the visitor to open the songbook in the main browser

    @CAT-INSTALL-025 @approved @edge @invitation
    Scenario: Second song inside a messenger
      Given the visitor reads songs in the browser built into Telegram
      When the visitor opens a second different song
      Then the offer "Щоб встановити пісенник, відкрийте посилання у браузері" is shown
      And it has the button "Не зараз"
```

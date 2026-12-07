# Contract: UI

Wording is fixed by CAT-INSTALL and must match exactly.

## Install offer

Fixed to the bottom of the screen, not a modal: no overlay, no focus trap, nothing closes it from outside. A spacer of the same height keeps the end of the page readable. Mounted once in the root layout so it stays across navigation.

| Mode | Text | Buttons |
|---|---|---|
| `prompt` | Встановіть пісенник, щоб не шукати посилання | Встановити, Не зараз |
| `ios` | same | Встановити, Не зараз, Вже встановлено |
| `ios`, after "Встановити" | Натисніть «Поділитися», потім «На початковий екран» | Не зараз, Вже встановлено |
| `messenger` | Щоб встановити пісенник, відкрийте посилання у браузері | Не зараз |

## Confirmation after refusal

"Встановити можна будь-коли зі списку пісень". Shown in the same place, goes away by itself after about 5 seconds, announced to screen readers (`role="status"`).

## Song list link

Text "Встановити застосунок", under the search bar. Does what "Встановити" does in the current mode. In `ios` and `messenger` it opens the steps or hint with an × close button; closing is not a refusal (029). The × button is named "Закрити" for screen readers.

## Style

SCSS module, theme tokens from `theme.scss`, mobile first, `@include laptop` to limit the width on desktop. Works in light and dark.

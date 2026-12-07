# Data model: App installation

All state stays in the visitor's browser. Nothing is sent to Supabase.

## Stored

| Key | Store | Shape | Written when |
|---|---|---|---|
| `install:session-songs` | `sessionStorage` | array of distinct song ids, at most 2 needed | an existing song page opens |
| `install:refusals` | `localStorage` | `{ "count": number, "lastAt": number }` (ms since epoch) | "Не зараз", or the dialog opened from the offer is cancelled (not one opened from the link) |
| `install:already-installed` | `localStorage` | `"true"` | "Вже встановлено" |

Missing or unreadable values mean "no songs", "never refused", "not marked". If storage cannot be used at all, no offer is shown.

## Derived, not stored

**mode**: `installed` | `messenger` | `prompt` | `ios` | `none`, checked in that order (see research D3).

**Offer is shown** when all of these hold:

1. the page is not under `/manage`
2. mode is `prompt`, `ios` or `messenger`
3. at least 2 different songs are in the session
4. not marked already installed
5. refusals: `count == 0`, or `count < 3` and `now - lastAt >= 14 × 24 h`

**Song list link is shown** when mode is `prompt`, `ios` or `messenger`. Refusals and the already-installed mark do not affect it.

## Transitions of the offer

| From | Event | To |
|---|---|---|
| hidden | conditions above become true (also when the install event arrives late) | shown |
| shown | "Не зараз" | hidden, refusal counted, confirmation message |
| shown (`prompt`) | "Встановити" | dialog open; further taps ignored |
| dialog open | accepted | hidden |
| dialog open | cancelled | hidden, refusal counted |
| shown (`ios`) | "Встановити" | shown with steps |
| shown (`ios`) | "Вже встановлено" | hidden, marked |
| shown | browser reports `appinstalled` | hidden |
| shown | tap outside, scroll, navigation | shown |

A captured install event can be used once. After it is used, the mode is no longer `prompt` until the browser fires a new one.

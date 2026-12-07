# Contract: web app manifest

File: `public/manifest.webmanifest`. Replaces `src/app/_manifest.ts`.

| Field | Value |
|---|---|
| `name`, `short_name` | `Worship` |
| `description` | `Міні пісеник` |
| `lang` | `uk` |
| `start_url`, `scope` | `./` |
| `display` | `standalone` |
| `background_color`, `theme_color` | `#000000` (black system bars) |

| Icon | `sizes` | `purpose` |
|---|---|---|
| `favicon-192x192.png` | 192x192 | `any` |
| `favicon-512x512.png` | 512x512 | `any` |
| `favicon-512x512.png` | 512x512 | `maskable` |

The logo already fits inside the maskable safe zone. The page-level `themeColor` in the root layout is also black, for the status bar and the browser toolbar. The iPhone home screen icon comes from `src/app/apple-icon.png`.

The `<link rel="manifest">` address must include the base path when there is one.

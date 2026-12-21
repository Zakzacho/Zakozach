# Darnafull

Static, multi-language series-watching site with YouTube playback and
synchronized dubbed-audio versions. No build step: it deploys as-is to
GitHub Pages (`darnafull.online`).

## Structure

```
index.html                  Page shell only (markup + asset links)
assets/
  css/main.css              All styles (dark identity, red accent, line icons)
  js/
    config.js               Public runtime constants (no secrets, ever)
    data.js                 Series / episode / dub catalogue
    translations.js         UI strings for ar / en / fr / ja (same keys)
    i18n.js                 Language switching (text-only refresh)
    icons.js                Inline SVG line-icon sprite + icon snippets
    logic.js                Pure helpers (sync, validation, escaping)
    player.js               YouTube player + dub synchronization engine
    comments.js             Comments API, moderation lock, auto-refresh
    modal.js                Privacy / terms dialog (focus-trapped)
    utils.js                Shared browser helpers
    app.js                  Views, navigation, wiring
covers/                     Cover art (optimized/*.svg are WebP in SVG wrappers)
tests/
  logic.test.mjs            Node unit tests for logic.js + translation parity
  check-assets.mjs          Local asset / reference check
```

## Local preview

ES modules require HTTP (not `file://`):

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Tests

```sh
node tests/logic.test.mjs
node tests/check-assets.mjs
for f in assets/js/*.js; do node --check "$f"; done
```

## Adding content

Add a series or episode in `assets/js/data.js`, add its title/description
keys to **all four** languages in `assets/js/translations.js`, and drop
covers under `covers/` (800×450 and 1280×720, plus a JPG fallback).
Each episode `versions` entry maps a version key (`original`, `arabic`,
`japanese`, ...) to a YouTube video id; `original` is the visible video,
the others are hidden audio players kept in sync by `player.js`.

## Comments backend — required server-side work

The frontend no longer contains any admin identifier and never decides
admin rights. For the admin badge and ownership to be trustworthy, the
backend must:

1. Rotate/revoke the previously shipped admin client id — it was public.
2. Compute and return `isAdmin` / `isMine` per comment on the server,
   based on server-held secrets/sessions, never on a client-sent id alone.
3. Stop echoing raw `clientId` values in the public comments payload.

Until then, comments simply render without an admin badge unless the
server sends `isAdmin: true`.

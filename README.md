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
    broadcast-data.js       Broadcast archive: epoch + ordered blocks (edit me)
    broadcast-schedule.js   Pure schedule engine (position / guide / loop)
    broadcast.js            Broadcast channel player (two-video crossfade)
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

## Publishing (cache-busting — required every publish)

Phones (Brave especially) may keep old JS/CSS while fetching new HTML,
which mixes versions and can leave nav buttons dead. Every local CSS/JS
reference in `index.html` and every relative module import therefore
carries the same `?v=<version>` query. **On each publish, bump it**:
search-and-replace the old version string (e.g. `20261221-2`) with a new
one across `index.html` and `assets/js/*.js`, then run
`node tests/check-assets.mjs` — it fails if any reference or import is
missing the version or versions disagree.

## Adding content

Add a series or episode in `assets/js/data.js`, add its title/description
keys to **all four** languages in `assets/js/translations.js`, and drop
covers under `covers/` (800×450 and 1280×720, plus a JPG fallback).
Each episode `versions` entry maps a version key (`original`, `arabic`,
`japanese`, ...) to a YouTube video id; `original` is the visible video,
the others are hidden audio players kept in sync by `player.js`.

## Broadcast channel (simulated 24/7 live)

The «البث / Live» section is a simulated TV channel: a fixed epoch plus an
ordered archive of blocks hosted as direct files on Internet Archive
(free, no platform logo or ads, played in Darnafull's own player). Every
visitor computes the same position — `(now - epoch) mod total duration` —
joins the current block at the exact second, and the player preloads the
next block into a second `<video>` element and crossfades, so transitions
are seamless. When the archive ends it loops. There is no seek bar;
pausing is allowed but resuming returns to the live edge. Drift is only
corrected when playback is more than 5 seconds from the live edge (one
seek, no periodic seek loop).

To replace the seeded sample blocks (public-domain vintage cartoons) with
the real archive, edit only `assets/js/broadcast-data.js`:

1. Upload each day to Internet Archive as one item, e.g.
   `darnafull-day01` containing `day01-block1.mp4` … `day01-block8.mp4`
   (8 blocks × 3 hours). Block specs: MP4 (H.264 + AAC), max 480p,
   700–1000 kbps, preserve 4:3 without stretching, Fast Start /
   Web Optimized export if available.
2. List one entry per block in broadcast order with its direct file URL
   (`https://archive.org/download/<item>/<file>.mp4`), a title per
   language, and `durationSeconds` set to the file's **exact** length
   (the metadata API `https://archive.org/metadata/<item>` lists it).
   Wrong durations make visitors drift apart.
3. Set `BROADCAST_EPOCH_MS` once to the launch moment and never change
   it afterwards, or the whole schedule shifts.
4. Adding a new day later = appending its blocks. An empty
   `BROADCAST_BLOCKS` shows the «قريبًا / Coming soon» state.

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


## 49 improvements (2026-12-22, local — not yet published)

Hash deep-links (`#/live`, `#/series/<id>`, `#/watch/<series>/<episode>`),
continue-watching with resume, favorites + library search, share links,
keyboard shortcuts (`?`) and command palette (Ctrl/⌘+K), broadcast reminders,
picture-in-picture + Media Session, theater/cinema modes, ambient glow and
day-phase ambience, sleep timer + wake lock, installable PWA
(`manifest.webmanifest` + `sw.js` + `offline.html`), retro CRT filter,
channel-change static, and a living house that fills with the program.
Asset version is `?v=20261222-15`; bump it (and the `sw.js` cache name)
on every publish. Full list: `~/workspace/your_files/darnafull-49-improvements.md`.

// Pure, DOM-free helpers so the core logic can be unit-tested with Node.

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function validateComment({ name = '', text = '' }, { maxName = 50, maxText = 500 } = {}) {
  const cleanName = String(name).trim();
  const cleanText = String(text).trim();
  if (!cleanText) return { ok: false, errorKey: 'empty' };
  if (cleanName.length > maxName) return { ok: false, errorKey: 'nameTooLong' };
  if (cleanText.length > maxText) return { ok: false, errorKey: 'commentTooLong' };
  return { ok: true, name: cleanName || null, text: cleanText };
}

/** A pending comment stays locked until the server actually returns it. */
export function resolvePendingComment(pendingId, comments) {
  if (!pendingId) return { pendingId: null, approvedId: null };
  const found = Array.isArray(comments)
    && comments.some((c) => String(c?.commentId) === String(pendingId));
  return found
    ? { pendingId: null, approvedId: pendingId }
    : { pendingId, approvedId: null };
}

/** Admin/ownership badges trust server-computed flags only. */
export function commentFlags(comment, ownCommentId) {
  return {
    isAdmin: comment?.isAdmin === true,
    isMine: comment?.isMine === true
      || (ownCommentId != null && String(comment?.commentId) === String(ownCommentId)),
  };
}


/** Hash routing: shareable deep links (#/live, #/series/x, #/watch/x/ep01). */
export function parseRoute(hash) {
  const raw = String(hash ?? '').replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const clean = pathPart.replace(/\/$/, '');
  const time = Number(new URLSearchParams(queryPart ?? '').get('t')) || 0;
  if (!clean) return { view: 'home' };
  const parts = clean.split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  if (parts[0] === 'live' || parts[0] === 'broadcast') return { view: 'broadcast' };
  if (parts[0] === 'series' && parts[1]) return { view: 'series', seriesId: parts[1] };
  if (parts[0] === 'watch' && parts[1] && parts[2]) return { view: 'video', seriesId: parts[1], episodeId: parts[2], time };
  return { view: 'home' };
}
export function buildRoute(route) {
  if (!route || route.view === 'home') return '#/';
  if (route.view === 'broadcast') return '#/live';
  if (route.view === 'series') return `#/series/${encodeURIComponent(route.seriesId)}`;
  if (route.view === 'video') return `#/watch/${encodeURIComponent(route.seriesId)}/${encodeURIComponent(route.episodeId)}${route.time > 0 ? `?t=${Math.floor(route.time)}` : ''}`;
  return '#/';
}
export const clamp = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));
export function progressPercent(current, duration) {
  if (!Number.isFinite(current) || !Number.isFinite(duration) || duration <= 0) return 0;
  return clamp((current / duration) * 100, 0, 100);
}
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}
/** Stable pleasant hue for a commenter's avatar. */
export function nameHue(name) {
  let hash = 0;
  for (const ch of String(name ?? '')) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return hash % 360;
}
export function sortComments(list, mode = 'newest', ownId = null) {
  return [...list].sort((a, b) => {
    const aMine = ownId != null && String(a.commentId) === String(ownId);
    const bMine = ownId != null && String(b.commentId) === String(ownId);
    if (aMine !== bMine) return aMine ? -1 : 1;
    return mode === 'oldest'
      ? Number(a.timestamp) - Number(b.timestamp)
      : Number(b.timestamp) - Number(a.timestamp);
  });
}
export function matchesQuery(text, query) {
  // Forgiving search: strips Arabic diacritics/tatweel, unifies ة/ه، ي/ى،
  // hamza forms, and falls back to subsequence (typo-tolerant) matching.
  const norm = (v) => String(v ?? '').toLocaleLowerCase().normalize('NFKD')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .trim();
  const q = norm(query); const t = norm(text);
  if (!q || t.includes(q)) return true;
  let i = 0;
  for (const ch of t) { if (ch === q[i]) i += 1; if (i === q.length) return true; }
  return false;
}
/** Ambient phase of the living home, by the visitor's local hour. */
export function dayPhase(hour) {
  const h = ((Number(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}
/** How full the house is: broadcast block progress, 0..100. */
export const houseFillPercent = (offsetSec, durationSec) => progressPercent(offsetSec, durationSec);
/** Honest subtitle status: a version only counts as subtitled once
 *  its track actually loaded with cues. A malformed file (e.g. SRT
 *  comma timestamps inside a .vtt) loads with zero cues, and a
 *  failed fetch errors — both are 'unavailable', never 'on'. While
 *  the track is still loading the state stays 'loading' so the UI
 *  does not flash an unavailable message prematurely. */
export function subtitleTrackState({ hasSubtitle = false, loaded = false, cueCount = 0, error = false } = {}) {
  if (!hasSubtitle) return 'none';
  if (error) return 'unavailable';
  if (!loaded) return 'loading';
  return cueCount > 0 ? 'available' : 'unavailable';
}

/** i18n key for the player status line given mode + track state. */
export function subtitleStatusKey(mode, state) {
  if (mode === 'japanese' || state === 'none') return 'statusJapanese';
  if (state === 'loading') return 'statusSubtitleLoading';
  if (state === 'unavailable') return 'statusSubtitleUnavailable';
  return mode === 'arabic' ? 'statusArabic' : 'statusEnglish';
}

export function isSlowConnection(connection) {
  if (!connection) return false;
  return connection.saveData === true || ['slow-2g', '2g'].includes(connection.effectiveType);
}

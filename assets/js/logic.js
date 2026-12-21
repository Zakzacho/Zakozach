// Pure, DOM-free helpers so the core logic can be unit-tested with Node.

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Decide what the dub audio player should do.
 * Returns { action: 'pause' } when the main video is not playing,
 * { action: 'seek', time } when drift exceeds the threshold,
 * { action: 'play' } when audio is paused but already in sync,
 * or { action: 'none' }.
 */
export function dubSyncDecision({
  mainState,
  mainTime,
  audioTime,
  audioState,
  manualOffset = 0,
  threshold = 0.35,
  playingState = 1,
}) {
  if (mainState !== playingState) return { action: 'pause' };
  if (!Number.isFinite(mainTime) || !Number.isFinite(audioTime)) {
    return { action: 'none' };
  }
  const target = Math.max(0, mainTime + manualOffset);
  if (Math.abs(audioTime - target) > threshold) {
    return { action: 'seek', time: target };
  }
  if (audioState !== playingState) return { action: 'play' };
  return { action: 'none' };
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

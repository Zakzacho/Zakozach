// Public runtime configuration. Never put secrets or admin identifiers here:
// anything shipped to the browser is visible to every visitor.
export const CONFIG = Object.freeze({
  BACKEND_URL: 'https://site--watch-vip--j9hb6dlmp4qm.code.run',
  REFRESH_INTERVAL_MS: 10_000,
  SUBMIT_COOLDOWN_MS: 3_000,
  LONG_PRESS_DURATION_MS: 500,
  NETWORK_TIMEOUT_MS: 12_000,
  MAX_NAME_LENGTH: 50,
  MAX_COMMENT_LENGTH: 500,
});

export const STORAGE_KEYS = Object.freeze({
  language: 'site_lang',
  lastDub: 'last_dub',
  clientId: 'watch_vip_client_id',
  ownCommentId: 'watch_vip_user_comment_id',
  pendingCommentId: 'watch_vip_pending_comment_id',
  lastView: 'last_view',
  progress: 'watch_progress',
  favorites: 'favorite_episodes',
  commentName: 'commenter_name',
  commentDraft: 'comment_draft',
  commentSort: 'comment_sort',
  crt: 'broadcast_crt',
});

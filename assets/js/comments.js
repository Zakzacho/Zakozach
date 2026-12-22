import { CONFIG, STORAGE_KEYS } from './config.js?v=20261221-2';
import { I18n } from './i18n.js?v=20261221-2';
import { Utils } from './utils.js?v=20261221-2';
import { ICONS } from './icons.js?v=20261221-2';
import { validateComment, resolvePendingComment, commentFlags } from './logic.js?v=20261221-2';

async function fetchJson(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.NETWORK_TIMEOUT_MS);
  try {
    const response = await fetch(`${CONFIG.BACKEND_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

const API = {
  submit(name, text) {
    return fetchJson('/submit-comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // clientId is only a rate-limit/ownership hint for the server.
      // Admin rights must be decided server-side (isAdmin/isMine);
      // no admin identifier exists in this frontend anymore.
      body: JSON.stringify({ name, text, clientId: Utils.clientId() }),
    });
  },
  comments() {
    return fetchJson('/comments');
  },
};

export const Comments = {
  ownCommentId: localStorage.getItem(STORAGE_KEYS.ownCommentId),
  pendingCommentId: localStorage.getItem(STORAGE_KEYS.pendingCommentId),
  _timer: null,
  _loading: false,
  _submitting: false,
  _lastSubmitAt: 0,
  _cache: null,
  _isVideoView: () => false,

  init(isVideoView) {
    this._isVideoView = isVideoView;
    document.getElementById('commentForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.send();
    });
    document.getElementById('commentsListContainer')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="retry-comments"]')) this.load(true);
    });
  },

  /** Called on every entry to the watch view; safe to call repeatedly. */
  enterView() {
    this.load();
    this._stopTimer();
    const indicator = document.getElementById('updateIndicator');
    indicator?.classList.remove('paused');
    this._timer = setInterval(() => {
      if (this._isVideoView()) this.load();
    }, CONFIG.REFRESH_INTERVAL_MS);
  },

  leaveView() {
    this._stopTimer();
    document.getElementById('updateIndicator')?.classList.add('paused');
  },

  _stopTimer() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
  },

  async send() {
    if (this._submitting) return;
    if (Date.now() - this._lastSubmitAt < CONFIG.SUBMIT_COOLDOWN_MS) {
      Utils.status(I18n.t('rateLimitError'), 'error');
      return;
    }
    if (this.pendingCommentId) {
      Utils.status(I18n.t('pending'), 'info');
      return;
    }
    const nameEl = document.getElementById('commentName');
    const textEl = document.getElementById('commentText');
    const btn = document.getElementById('submitBtn');
    if (!nameEl || !textEl || !btn) return;

    const result = validateComment(
      { name: nameEl.value, text: textEl.value },
      { maxName: CONFIG.MAX_NAME_LENGTH, maxText: CONFIG.MAX_COMMENT_LENGTH },
    );
    if (!result.ok) {
      Utils.status(I18n.t(result.errorKey), 'error');
      (result.errorKey === 'nameTooLong' ? nameEl : textEl).focus();
      return;
    }

    this._submitting = true;
    btn.disabled = true;
    btn.innerHTML = `${ICONS.send}<span>${Utils.escapeHtml(I18n.t('submitting'))}</span>`;
    try {
      const res = await API.submit(result.name, result.text);
      this._lastSubmitAt = Date.now();
      if (res?.commentId != null) {
        this.pendingCommentId = String(res.commentId);
        localStorage.setItem(STORAGE_KEYS.pendingCommentId, this.pendingCommentId);
      }
      Utils.status(I18n.t('success'), 'success');
      Utils.playHaptic();
      textEl.value = '';
      nameEl.value = '';
      await this.load(true);
    } catch (error) {
      console.error('Comment submit failed', error);
      Utils.status(I18n.t('error'), 'error');
    } finally {
      this._submitting = false;
      btn.disabled = false;
      btn.innerHTML = `${ICONS.send}<span>${Utils.escapeHtml(I18n.t('submit'))}</span>`;
    }
  },

  async load(force = false) {
    if (this._loading || (!force && !this._isVideoView())) return;
    this._loading = true;
    try {
      const list = await API.comments();
      if (!Array.isArray(list)) throw new Error('Unexpected comments payload');
      this._cache = list;
      this._resolvePending(list);
      this._render(list);
    } catch (error) {
      console.error('Comments load failed', error);
      if (this._cache) this._render(this._cache);
      else this._renderError();
    } finally {
      this._loading = false;
    }
  },

  _resolvePending(list) {
    const { pendingId, approvedId } = resolvePendingComment(this.pendingCommentId, list);
    this.pendingCommentId = pendingId;
    if (pendingId) localStorage.setItem(STORAGE_KEYS.pendingCommentId, pendingId);
    else localStorage.removeItem(STORAGE_KEYS.pendingCommentId);
    if (approvedId) {
      this.ownCommentId = String(approvedId);
      localStorage.setItem(STORAGE_KEYS.ownCommentId, this.ownCommentId);
    }
  },

  _renderError() {
    const box = document.getElementById('commentsListContainer');
    if (!box) return;
    box.replaceChildren();
    const wrap = document.createElement('div');
    wrap.className = 'no-comments comments-error';
    const text = document.createElement('p');
    text.textContent = I18n.t('commentsLoadError');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'retry-btn';
    retry.dataset.action = 'retry-comments';
    retry.textContent = I18n.t('retry');
    wrap.append(text, retry);
    box.append(wrap);
  },

  _render(list) {
    const box = document.getElementById('commentsListContainer');
    if (!box) return;
    const countEl = document.getElementById('commentsCount');
    if (countEl) {
      countEl.dataset.i18n = 'commentCount';
      countEl.dataset.i18nCount = String(list.length);
      I18n.translateElement(countEl);
    }
    box.replaceChildren();
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'no-comments';
      empty.textContent = I18n.t('noComments');
      box.append(empty);
      return;
    }
    const sorted = [...list].sort((a, b) => {
      const aMine = String(a.commentId) === String(this.ownCommentId);
      const bMine = String(b.commentId) === String(this.ownCommentId);
      if (aMine !== bMine) return aMine ? -1 : 1;
      return Number(b.timestamp) - Number(a.timestamp);
    });
    const listEl = document.createElement('div');
    listEl.className = 'comments-list';
    for (const comment of sorted) listEl.append(this._commentElement(comment));
    box.append(listEl);
  },

  _commentElement(comment) {
    const { isAdmin, isMine } = commentFlags(comment, this.ownCommentId);
    const item = document.createElement('div');
    item.className = `comment-item${isAdmin ? ' admin-comment' : isMine ? ' user-comment' : ''}`;
    item.dataset.id = String(comment.commentId ?? '');

    const header = document.createElement('div');
    header.className = 'comment-header';
    const author = document.createElement('div');
    author.className = 'comment-author';
    const avatar = document.createElement('span');
    avatar.className = 'comment-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (String(comment.displayName ?? '?').trim().charAt(0) || '?').toUpperCase();
    const name = document.createElement('span');
    name.textContent = String(comment.displayName ?? '');
    author.append(avatar, name);
    if (isAdmin) {
      const badge = document.createElement('span');
      badge.className = 'admin-badge';
      badge.textContent = I18n.t('adminBadge');
      author.append(badge);
    } else if (comment.verified === true) {
      const verified = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      verified.setAttribute('class', 'verified-svg');
      verified.setAttribute('viewBox', '0 0 24 24');
      verified.setAttribute('fill', '#4DA3FF');
      verified.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z');
      verified.append(path);
      author.append(verified);
    }
    const time = document.createElement('span');
    time.className = 'comment-time';
    time.textContent = Utils.timeAgo(comment.timestamp);
    header.append(author, time);

    const text = document.createElement('div');
    text.className = 'comment-text';
    text.textContent = String(comment.text ?? '');
    item.append(header, text);

    if (isMine) {
      let lastClick = 0;
      item.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastClick < 300) {
          this.ownCommentId = null;
          localStorage.removeItem(STORAGE_KEYS.ownCommentId);
          Utils.status(I18n.t('canComment'), 'success');
          Utils.playHaptic();
          if (this._cache) this._render(this._cache);
        }
        lastClick = now;
      });
    }
    return item;
  },

  /** Re-render cached comments in the new language without refetching. */
  refreshLanguage() {
    if (this._cache) this._render(this._cache);
  },
};

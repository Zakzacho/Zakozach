import { CONFIG, STORAGE_KEYS } from '../core/config.js';
import { I18n } from '../data/i18n.js';
import { Utils } from '../core/utils.js';
import { ICONS } from '../ui/icons.js';
import { validateComment, resolvePendingComment, commentFlags, sortComments, nameHue } from '../core/logic.js';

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
  sortMode: localStorage.getItem(STORAGE_KEYS.commentSort) || 'newest',

  init(isVideoView) {
    this._isVideoView = isVideoView;
    document.getElementById('commentForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.send();
    });
    document.getElementById('commentsListContainer')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="retry-comments"]')) this.load(true);
      const expand = e.target.closest('[data-action="expand-comment"]');
      if (expand) {
        const text = expand.closest('.comment-item')?.querySelector('.comment-text');
        const open = text?.classList.toggle('is-expanded');
        expand.textContent = I18n.t(open ? 'readLess' : 'readMore');
        expand.setAttribute('aria-expanded', String(Boolean(open)));
      }
    });
    document.getElementById('commentsSort')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sort]');
      if (!btn || btn.dataset.sort === this.sortMode) return;
      this.sortMode = btn.dataset.sort;
      localStorage.setItem(STORAGE_KEYS.commentSort, this.sortMode);
      this._syncSortButton();
      if (this._cache) this._render(this._cache);
    });
    this._syncSortButton();
    this._initComposer();
  },

  /** Called on every entry to the watch view; safe to call repeatedly. */
  enterView() {
    this.load();
    this._stopTimer();
    const indicator = document.getElementById('updateIndicator');
    indicator?.classList.remove('paused');
    this._timer = setInterval(() => {
      if (this._isVideoView() && !document.hidden) this.load();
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
      textEl.dispatchEvent(new Event('input', { bubbles: true }));
      localStorage.removeItem(STORAGE_KEYS.commentDraft);
      this._setComposerOpen?.(false);
      localStorage.setItem(STORAGE_KEYS.commentName, result.name ?? '');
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

  _syncSortButton() {
    document.querySelectorAll('#commentsSort [data-sort]').forEach((btn) => {
      const on = btn.dataset.sort === this.sortMode;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  },

  /** Guestbook composer: one slim pill, expands on tap/focus/draft. */
  _initComposer() {
    const wrap = document.getElementById('commentComposer');
    const toggle = document.getElementById('composerToggle');
    if (!wrap || !toggle) return;
    const setOpen = (open, focus = false) => {
      wrap.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open && focus) document.getElementById('commentText')?.focus({ preventScroll: true });
    };
    this._setComposerOpen = setOpen;
    // A real pointer tap focuses the pill first (focusin opens it) and
    // the following click must not toggle it straight back closed.
    let openedByFocusAt = 0;
    toggle.addEventListener('click', (event) => {
      if (event.detail > 0 && Date.now() - openedByFocusAt < 350) return;
      setOpen(!wrap.classList.contains('is-open'), true);
    });
    wrap.addEventListener('focusin', () => {
      if (!wrap.classList.contains('is-open')) openedByFocusAt = Date.now();
      setOpen(true);
    });
    if (localStorage.getItem(STORAGE_KEYS.commentDraft)?.trim()) setOpen(true);
  },

  _renderSkeleton() {
    const box = document.getElementById('commentsListContainer');
    if (!box) return;
    const row = '<div class="skeleton-row"><span class="skeleton-dot"></span><span class="skeleton-lines"><i></i><i></i></span></div>';
    box.innerHTML = '<div class="comments-skeleton" role="status" aria-label="'
      + Utils.escapeHtml(I18n.t('loading')) + '">' + row + row + '</div>';
  },

  async load(force = false) {
    if (this._loading || (!force && !this._isVideoView())) return;
    this._loading = true;
    if (!this._cache) this._renderSkeleton();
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
    this._renderSignature = null;
    box.replaceChildren();
    const wrap = document.createElement('div');
    wrap.className = 'no-comments comments-error';
    wrap.innerHTML = '<span class="guestbook-state-icon" aria-hidden="true"><svg class="icon" focusable="false"><use href="#i-mail"></use></svg></span>';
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
    // Polls that return identical data must not rebuild the DOM.
    const signature = `${this.sortMode}|${I18n.language}|${this.ownCommentId}|${Math.floor(Date.now() / 60000)}|`
      + list.map((c) => `${c.commentId}:${c.timestamp}:${c.verified ? 1 : 0}:${c.isAdmin ? 1 : 0}:${c.isMine ? 1 : 0}:${c.name}:${c.text}`).join(',');
    if (signature === this._renderSignature && box.childElementCount) return;
    this._renderSignature = signature;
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
      empty.innerHTML = '<span class="guestbook-state-icon" aria-hidden="true"><svg class="icon" focusable="false"><use href="#i-home"></use></svg></span>';
      const label = document.createElement('p');
      label.textContent = I18n.t('noComments');
      empty.append(label);
      box.append(empty);
      return;
    }
    const sorted = sortComments(list, this.sortMode, this.ownCommentId);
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
    avatar.style.setProperty('--avatar-hue', String(nameHue(comment.displayName)));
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
    const ts = Number(comment.timestamp);
    if (Number.isFinite(ts)) {
      this._timeFormat ??= {};
      this._timeFormat[I18n.language] ??= new Intl.DateTimeFormat(I18n.language, { dateStyle: 'medium', timeStyle: 'short' });
      time.title = this._timeFormat[I18n.language].format(new Date(ts));
    }
    header.append(author, time);

    const text = document.createElement('div');
    text.className = 'comment-text';
    text.textContent = String(comment.text ?? '');
    item.append(header, text);
    if (String(comment.text ?? '').length > 280) {
      text.classList.add('is-clamped');
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'comment-expand';
      more.dataset.action = 'expand-comment';
      more.setAttribute('aria-expanded', 'false');
      more.textContent = I18n.t('readMore');
      item.append(more);
    }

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
    this._renderSignature = null;
    this._syncSortButton();
    if (this._cache) this._render(this._cache);
    else if (document.querySelector('#commentsListContainer .comments-error')) this._renderError();
  },
};

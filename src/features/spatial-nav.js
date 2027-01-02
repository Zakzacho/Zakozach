// Spatial (remote-control) navigation: arrow keys move focus to the
// nearest focusable element in that physical direction, OK activates,
// Back closes the topmost layer (dialog / modal / menu / player)
// before leaving the page. Mouse and touch are untouched: the focus
// frame class is only added on arrow/OK/Back keys and removed on the
// first pointer press.
//
// Direction is physical, never logical: in RTL the next season chip
// sits to the left, so ArrowLeft reaches it and ArrowRight goes back
// to the chip on the right. Geometry handles RTL by itself; flipping
// the keys would break it.

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])',
  'input:not([type="hidden"]):not([disabled])',
  'textarea:not([disabled])', 'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])', '[role="button"]',
].join(',');

const ARROWS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Up: 'up', Down: 'down', Left: 'left', Right: 'right',
};
const KEYCODE_ARROWS = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' };
// Escape, Backspace, browser/TV back keys (webOS 461, Tizen 10009).
const BACK_KEYS = new Set(['Escape', 'Backspace', 'BrowserBack', 'GoBack', 'XF86Back']);
const BACK_CODES = new Set([27, 8, 461, 10009]);

export function isBackKey(e) {
  return BACK_KEYS.has(e.key) || BACK_CODES.has(e.keyCode);
}

export function arrowDirection(e) {
  return ARROWS[e.key] ?? KEYCODE_ARROWS[e.keyCode] ?? null;
}

/**
 * Pick the best candidate rect in `dir` from `from`.
 * rects: [{left, top, right, bottom, width, height, ...}] — extra
 * fields are carried through, the winning entry is returned.
 * Score favours a small gap along the axis and alignment across it,
 * so Down in a list lands on the next row, not a nearer footer link
 * off to the side.
 */
export function pickNext(from, rects, dir) {
  const cx = (r) => (r.left + r.right) / 2;
  const cy = (r) => (r.top + r.bottom) / 2;
  let best = null;
  let bestScore = Infinity;
  for (const r of rects) {
    let primary; let perp; let gap;
    if (dir === 'right' || dir === 'left') {
      primary = (cx(r) - cx(from)) * (dir === 'right' ? 1 : -1);
      gap = dir === 'right' ? r.left - from.right : from.left - r.right;
      // Perpendicular distance is the gap between the two spans,
      // so a wide seek bar aligns with every button under it and
      // the nearest (play) wins, not the one nearest its centre.
      perp = Math.max(0, Math.max(r.top, from.top)
        - Math.min(r.bottom, from.bottom));
    } else {
      primary = (cy(r) - cy(from)) * (dir === 'down' ? 1 : -1);
      gap = dir === 'down' ? r.top - from.bottom : from.top - r.bottom;
      perp = Math.max(0, Math.max(r.left, from.left)
        - Math.min(r.right, from.right));
    }
    if (primary <= 4) continue;
    // The candidate must actually lie in that direction by its
    // edges, not just its centre: a wide search box above the cards
    // has its centre left of the right card, but ArrowLeft from that
    // card belongs to the neighbouring card, not the search box.
    // (Elements nested inside the current one, like a favourite
    // star on a card, are exempt.)
    const nested = r.left >= from.left && r.right <= from.right
      && r.top >= from.top && r.bottom <= from.bottom;
    if (!nested && gap < -24) continue;
    // Direction cone: a far-off-axis element is not "in that
    // direction" — pressing Left on the leftmost card must not
    // jump diagonally up to the header.
    if (perp > primary * 2 + 100) continue;
    const score = Math.max(gap, 0) + perp * 1.5;
    if (score < bestScore - 0.01) { bestScore = score; best = r; }
  }
  return best;
}

function isVisible(el) {
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
  if (el.classList.contains('skip-link')) return false;
  if (el.closest('.hidden, [hidden], [aria-hidden="true"]')) return false;
  // Player/broadcast chrome that is faded out must not take focus;
  // arrow keys wake it first (see _wakeChrome).
  if (el.closest('.controls-hidden .player-bar')) return false;
  if (el.closest('.chrome-idle .broadcast-controls, .chrome-idle .broadcast-controls-toggle, .chrome-idle .broadcast-fullscreen-btn')) return false;
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.inert) return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  if (style.pointerEvents === 'none') return false;
  if (Number(style.opacity) === 0 && !el.getAnimations?.().length) return false;
  return true;
}

export const SpatialNav = {
  app: null,
  _remembered: new Map(),
  _dubPressAt: 0,

  init(app) {
    this.app = app;
    document.addEventListener('keydown', (e) => this._onKeydown(e), true);
    document.addEventListener('keyup', (e) => this._onKeyup(e), true);
    // First pointer press hands control back to mouse/touch: the
    // remote focus frame disappears and nothing else changes.
    document.addEventListener('pointerdown', () => {
      document.documentElement.classList.remove('remote-nav');
    }, true);
    document.addEventListener('focusin', (e) => {
      const el = e.target;
      if (el instanceof HTMLElement && el !== document.body) {
        this._remembered.set(app.currentView, el);
      }
    });
  },

  _remoteMode() {
    document.documentElement.classList.add('remote-nav');
  },

  get _active() {
    return document.documentElement.classList.contains('remote-nav');
  },

  _scope() {
    const dlg = document.querySelector('dialog[open]');
    if (dlg) return dlg;
    const modal = document.querySelector('#modalContainer .modal-content');
    if (modal) return modal;
    if (document.fullscreenElement) return document.fullscreenElement;
    return document;
  },

  _candidates(scope) {
    const current = document.activeElement;
    return [...scope.querySelectorAll(FOCUSABLE)].filter((el) => {
      if (el === current) return false;
      // From inside a card (favourite star), the card itself is not a
      // destination; from the card, the star inside it still is.
      if (current instanceof HTMLElement && el.contains(current)) return false;
      return isVisible(el);
    });
  },

  _focus(el) {
    if (!el) return false;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
    return document.activeElement === el;
  },

  _initialTarget() {
    const app = this.app;
    const first = (sel) => {
      const el = document.querySelector(sel);
      return el && isVisible(el) ? el : null;
    };
    // Returning to a view restores where the remote left off.
    const remembered = this._remembered.get(app.currentView);
    if (remembered?.isConnected && isVisible(remembered)
      && !remembered.closest('header, footer')) return remembered;
    if (app.currentView === 'video') {
      return first('#videoContainer [data-act="play"]')
        ?? first('#dubToggle') ?? first('#backBtn');
    }
    if (app.currentView === 'broadcast') {
      return first('#broadcastJoinBtn') ?? first('#broadcastPlayBtn')
        ?? first('#broadcastControlsToggle');
    }
    if (app.currentView === 'series') {
      const ep = app.currentEpisode?.id;
      return (ep && first(`.episode-row[data-episode="${CSS.escape(ep)}"]`))
        ?? first('.episode-row[data-episode]')
        ?? first('.season-chip.is-active') ?? first('.library-item');
    }
    const series = app.currentSeries?.id;
    return (series && first(`.library-item[data-series="${CSS.escape(series)}"]`))
      ?? first('.library-item') ?? first('#librarySearch');
  },

  _focusInitialSoon() {
    if (!this._active) return;
    // View changes render synchronously or after a lazy chunk; retry
    // briefly until focus lands somewhere sensible in the new view.
    // If the view changed, move focus into it even when the pressed
    // element survives (e.g. the broadcast nav button) — unless the
    // user has already moved focus somewhere else themselves.
    const viewBefore = this.app.currentView;
    const pressedEl = document.activeElement;
    let tries = 0;
    const attempt = () => {
      const el = document.activeElement;
      const lost = !el || el === document.body || !el.isConnected || !isVisible(el);
      const viewChanged = this.app.currentView !== viewBefore;
      if (lost || (viewChanged && el === pressedEl)) {
        this._focus(this._initialTarget());
      }
      if (++tries < 6 && (lost || viewChanged)
        && document.activeElement === pressedEl) {
        setTimeout(attempt, 120);
      }
    };
    requestAnimationFrame(attempt);
  },

  _wakeChrome() {
    // Arrows in the player/broadcast first reveal the faded chrome
    // so its buttons are reachable; it then stays while focus is in.
    if (this.app.currentView === 'video') {
      document.getElementById('videoContainer')?.classList.remove('controls-hidden');
      this.app.dubEngine?._showControls?.();
    } else if (this.app.currentView === 'broadcast') {
      document.getElementById('broadcastFrame')?.classList.remove('chrome-idle');
    }
  },

  _move(dir) {
    this._wakeChrome();
    const scope = this._scope();
    const current = document.activeElement;
    const usable = current instanceof HTMLElement
      && current !== document.body && current.isConnected
      && scope.contains(current) && isVisible(current)
      && current.matches(FOCUSABLE);
    if (!usable) {
      // First arrow press establishes focus at the view's start.
      const target = scope === document
        ? this._initialTarget()
        : this._candidates(scope)[0];
      this._focus(target);
      return;
    }
    const from = current.getBoundingClientRect();
    const rects = this._candidates(scope).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el, left: r.left, top: r.top, right: r.right, bottom: r.bottom,
        width: r.width, height: r.height,
      };
    });
    const next = pickNext(from, rects, dir);
    if (next) this._focus(next.el);
  },

  _closeTopLayer() {
    const dlg = document.querySelector('dialog[open]');
    if (dlg) {
      // Programmes dialog cleans up on cancel; others just close.
      const ev = new Event('cancel', { cancelable: true });
      dlg.dispatchEvent(ev);
      if (dlg.open) dlg.close();
      return true;
    }
    const modalClose = document.querySelector('#modalContainer .modal-close');
    if (modalClose) { modalClose.click(); return true; }
    const langMenu = document.getElementById('langMenu');
    if (langMenu && !langMenu.classList.contains('hidden')) {
      langMenu.classList.add('hidden');
      document.getElementById('langToggle')
        ?.setAttribute('aria-expanded', 'false');
      this._focus(document.getElementById('langToggle'));
      return true;
    }
    const bar = document.getElementById('broadcastControlBar');
    if (bar?.classList.contains('is-open')) {
      document.getElementById('broadcastControlsToggle')?.click();
      this._focus(document.getElementById('broadcastControlsToggle'));
      return true;
    }
    return false;
  },

  _back() {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return true;
    }
    if (this._closeTopLayer()) return true;
    const view = this.app.currentView;
    if (view === 'video') {
      // Close the player back to its episode list, never leave.
      this.app.goHome();
      this._focusInitialSoon();
      return true;
    }
    if (view === 'broadcast' || view === 'series') {
      this.app.renderHome();
      this._focusInitialSoon();
      return true;
    }
    return false; // home: let the TV/browser do its own back/exit
  },

  _onKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = document.activeElement;
    const typing = target instanceof HTMLElement
      && (/INPUT|TEXTAREA/.test(target.tagName) && target.type !== 'range'
        || target.isContentEditable);
    const dir = arrowDirection(e);

    if (dir) {
      // In a text field, Left/Right move the caret; Up/Down leave
      // it, and Left/Right at the caret's visual edge leave too, so
      // the remote can never get trapped in the search box.
      if (typing && (dir === 'left' || dir === 'right')) {
        const rtl = getComputedStyle(target).direction === 'rtl';
        const atStart = target.selectionStart === 0
          && target.selectionEnd === 0;
        const atEnd = target.selectionStart === target.value.length
          && target.selectionEnd === target.value.length;
        const exits = dir === 'right' ? (rtl ? atStart : atEnd)
          : (rtl ? atEnd : atStart);
        if (!exits) return;
      }
      if (target?.tagName === 'SELECT') return;
      // On the seek bar, Left/Right scrub by 10s in the physical
      // direction of the timeline (player UI is LTR); Up/Down leave.
      if (target?.classList?.contains('player-seek')
        && (dir === 'left' || dir === 'right')) {
        e.preventDefault(); e.stopPropagation();
        this._remoteMode(); this._wakeChrome();
        const delta = dir === 'right' ? 10 : -10;
        target.value = String(Math.max(0,
          Math.min(Number(target.max) || 0, Number(target.value) + delta)));
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      e.preventDefault(); e.stopPropagation();
      this._remoteMode();
      this._move(dir);
      return;
    }

    if (isBackKey(e)) {
      if (typing && e.key === 'Backspace') return; // deleting text
      // Peek: only claim the key when there is a layer/view to close.
      const view = this.app.currentView;
      const hasLayer = document.querySelector('dialog[open], #modalContainer .modal-close')
        || document.fullscreenElement
        || !document.getElementById('langMenu')?.classList.contains('hidden')
        || document.getElementById('broadcastControlBar')?.classList.contains('is-open')
        || view !== 'home';
      if (!hasLayer) return;
      e.preventDefault(); e.stopPropagation();
      this._remoteMode();
      this._back();
      return;
    }

    // Media keys some remotes send instead of OK/arrows.
    if (e.key === 'MediaPlayPause' || e.key === 'MediaPlay' || e.key === 'MediaPause') {
      e.preventDefault(); this._remoteMode(); this._wakeChrome();
      const btn = this.app.currentView === 'broadcast'
        ? document.getElementById('broadcastPlayBtn')
        : document.querySelector('#videoContainer [data-act="play"]');
      btn?.click();
      return;
    }
    if (e.key === 'ChannelUp' || e.key === 'ChannelDown') {
      if (this.app.currentView !== 'broadcast') return;
      e.preventDefault(); this._remoteMode();
      document.getElementById(e.key === 'ChannelUp'
        ? 'broadcastChannelUpBtn' : 'broadcastChannelDownBtn')?.click()
        ?? document.getElementById('broadcastControlsToggle')?.click();
      return;
    }

    const ok = e.key === 'Enter' || e.key === ' ' || e.keyCode === 13;
    if (!ok || typing) return;

    // Dub toggle: short OK switches dub, long OK opens the selector
    // (the remote equivalent of the existing long-press).
    if (target?.id === 'dubToggle') {
      e.preventDefault(); e.stopPropagation();
      this._remoteMode();
      if (!e.repeat) this._dubPressAt = Date.now();
      return;
    }
    // Non-native focusables (favourite star, continue card) and the
    // seek bar: OK activates / toggles play. Native buttons and
    // links keep their own Enter/Space behaviour untouched.
    const native = target instanceof HTMLElement
      && /BUTTON|A|SELECT/.test(target.tagName);
    if (!native) {
      if (target?.classList?.contains('player-seek')) {
        e.preventDefault(); e.stopPropagation();
        this._remoteMode(); this._wakeChrome();
        document.querySelector('#videoContainer [data-act="play"]')?.click();
      } else if (target instanceof HTMLElement
        && target !== document.body && target.matches(FOCUSABLE)) {
        e.preventDefault(); e.stopPropagation();
        this._remoteMode();
        target.click();
        this._focusInitialSoon();
      } else if (this.app.currentView === 'video'
        || this.app.currentView === 'broadcast') {
        // OK with nothing focused: establish focus on play/join.
        e.preventDefault(); e.stopPropagation();
        this._remoteMode(); this._wakeChrome();
        this._focus(this._initialTarget());
      }
      return;
    }
    // Native activation: just mark remote mode so the frame shows
    // and focus is restored sensibly after the view changes.
    this._remoteMode();
    this._wakeChrome();
    this._focusInitialSoon();
  },

  _onKeyup(e) {
    if (this._dubPressAt && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); e.stopPropagation();
      const held = Date.now() - this._dubPressAt;
      this._dubPressAt = 0;
      if (held >= 500) this.app.toggleDubSelector();
      else this.app.toggleDub();
      if (this.app.dubSelectorVisible) {
        this._focus(document.querySelector('#dubButtons .dub-btn'));
      }
    }
  },
};

// Darnafull broadcast player: a simulated 24/7 channel.
// The schedule (broadcast-schedule.js) decides what is on air; this module
// joins it at the exact second, preloads the next block into a second
// <video> element and crossfades on transition, so block changes feel like
// a TV channel rather than a playlist. No seek bar: it is live TV. Pausing
// is allowed, but resuming returns to the live edge.
import { BROADCAST_BLOCKS, BROADCAST_EPOCH_MS } from './broadcast-data.js?v=20261222-2';
import { positionAt, guideSlots } from './broadcast-schedule.js?v=20261222-2';
import { I18n } from './i18n.js?v=20261222-2';
import { Utils } from './utils.js?v=20261222-2';
import { STORAGE_KEYS } from './config.js?v=20261222-2';
import { formatClock, houseFillPercent, isSlowConnection } from './logic.js?v=20261222-2';

const esc = Utils.escapeHtml;
const PRELOAD_BEFORE_END_SEC = 25;
const DRIFT_TOLERANCE_SEC = 5;
const DRIFT_CHECK_MS = 15_000;

export const Broadcast = {
  active: false,
  joined: false,
  pausedByUser: false,
  muted: localStorage.getItem(STORAGE_KEYS.broadcastMuted) === '1',
  volume: Math.min(1, Math.max(0, Number(localStorage.getItem(STORAGE_KEYS.broadcastVolume)) || 1)),
  currentIndex: -1,
  _els: null,
  _tickTimer: null,
  _driftTimer: null,
  _generation: 0,
  _preloadedIndex: -1,
  _manual: null, // { index, startedAtMs } after an error skip, until it ends
  _errorStreak: 0,
  _retryTimer: null,
  _bound: false,

  _elements() {
    if (this._els) return this._els;
    const byId = (id) => document.getElementById(id);
    this._els = {
      view: byId('broadcastView'),
      frame: byId('broadcastFrame'),
      videos: [byId('broadcastVideoA'), byId('broadcastVideoB')],
      join: byId('broadcastJoin'),
      joinBtn: byId('broadcastJoinBtn'),
      soon: byId('broadcastSoon'),
      controls: byId('broadcastControls'),
      playBtn: byId('broadcastPlayBtn'),
      muteBtn: byId('broadcastMuteBtn'),
      volume: byId('broadcastVolume'),
      fsBtn: byId('broadcastFsBtn'),
      buffering: byId('broadcastBuffering'),
      status: byId('broadcastStatus'),
      nowTitle: byId('broadcastNowTitle'),
      nowTime: byId('broadcastNowTime'),
      nextTitle: byId('broadcastNextTitle'),
      nextTime: byId('broadcastNextTime'),
      progress: byId('broadcastProgressBar'),
      guide: byId('broadcastGuideList'),
      nowCard: byId('broadcastNowCard'),
      remaining: byId('broadcastRemaining'),
      clock: byId('broadcastClock'),
      house: byId('livingHouse'),
    };
    return this._els;
  },

  _title(block) {
    if (!block) return '';
    if (typeof block.title === 'string') return block.title;
    return block.title?.[I18n.language] ?? block.title?.en ?? block.title?.ar ?? '';
  },

  _time(ms) {
    return new Intl.DateTimeFormat(I18n.language, {
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(ms));
  },

  _activeVideo() { return this._elements().videos.find((v) => v.classList.contains('is-active')); },
  _standbyVideo() { return this._elements().videos.find((v) => !v.classList.contains('is-active')); },

  enter() {
    const els = this._elements();
    if (!els.view) return;
    this.active = true;
    this.joined = false;
    this.pausedByUser = false;
    this._manual = null;
    this._bindControls();
    const empty = !BROADCAST_BLOCKS.length;
    els.soon.classList.toggle('hidden', !empty);
    els.join.classList.toggle('hidden', empty);
    els.controls.classList.add('hidden');
    els.nowCard.classList.toggle('hidden', empty);
    this._renderGuide();
    this._renderNow();
    if (!empty) {
      if (isSlowConnection(navigator.connection)) {
        // Data saver: no auto preview download; joining loads the stream.
        this._setStatus(I18n.t('dataSaverNote'));
        for (const v of els.videos) v.preload = 'none';
      } else {
        // Muted living preview behind the join overlay (autoplay-safe);
        // joining simply unmutes the same element, no restart.
        this._joinLiveEdge({ mutedPreview: true });
      }
      this._startTimers();
    }
  },

  leave() {
    if (!this.active) return;
    this.active = false;
    this.joined = false;
    this._generation += 1;
    this._stopTimers();
    clearTimeout(this._retryTimer);
    this._errorStreak = 0;
    for (const video of this._elements().videos) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.classList.remove('is-active');
    }
    this._elements().videos[0].classList.add('is-active');
    this.currentIndex = -1;
    this._preloadedIndex = -1;
    this._manual = null;
    this._setBuffering(false);
  },

  refreshLanguage() {
    if (!this.active) return;
    this._renderNow();
    this._renderGuide();
    this._syncControlLabels();
  },

  _bindControls() {
    if (this._bound) return;
    this._bound = true;
    const els = this._elements();
    els.joinBtn.addEventListener('click', () => this._join());
    els.playBtn.addEventListener('click', () => this._togglePause());
    els.muteBtn.addEventListener('click', () => {
      this.muted = !this.muted;
      localStorage.setItem(STORAGE_KEYS.broadcastMuted, this.muted ? '1' : '0');
      this._applyAudio();
      this._syncControlLabels();
    });
    els.volume.addEventListener('input', () => {
      this.volume = Number(els.volume.value);
      this.muted = this.volume === 0;
      localStorage.setItem(STORAGE_KEYS.broadcastVolume, String(this.volume));
      localStorage.setItem(STORAGE_KEYS.broadcastMuted, this.muted ? '1' : '0');
      this._applyAudio();
      this._syncControlLabels();
    });
    els.fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else els.frame.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    });
    els.guide?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remind]');
      if (btn) this.onRemindRequest?.(Number(btn.dataset.remind), btn.dataset.title || '');
    });
    document.addEventListener('visibilitychange', () => {
      if (this.active && this.joined && !this.pausedByUser && !document.hidden) {
        this._correctDrift();
      }
    });
    for (const video of els.videos) {
      video.addEventListener('ended', () => {
        if (this.active && video === this._activeVideo() && !this.pausedByUser) {
          this._advance();
        }
      });
      video.addEventListener('error', () => {
        if (!this.active) return;
        if (video === this._activeVideo()) this._handleActiveError();
        else if (this._preloadedIndex >= 0) this._preloadedIndex = -1;
      }, true);
      video.addEventListener('waiting', () => {
        if (this.active && video === this._activeVideo()) this._setBuffering(true);
      });
      video.addEventListener('playing', () => {
        if (this.active && video === this._activeVideo()) {
          this._setBuffering(false);
          this._errorStreak = 0;
        }
      });
      video.addEventListener('canplay', () => {
        if (this.active && video === this._activeVideo()) this._setBuffering(false);
      });
    }
  },

  _join() {
    this.joined = true;
    this.pausedByUser = false;
    const els = this._elements();
    els.join.classList.add('hidden');
    els.controls.classList.remove('hidden');
    els.volume.value = String(this.volume);
    if (this.volume === 0) { this.volume = 1; els.volume.value = '1'; this.muted = false; }
    this._applyAudio();
    this._syncControlLabels();
    const video = this._activeVideo();
    // Preview may have drifted while the overlay was up; rejoin live edge
    // only if it is meaningfully behind, otherwise just unmute in place.
    const pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS);
    if (!pos || pos.index !== this.currentIndex
        || Math.abs(video.currentTime - pos.offsetSec) > DRIFT_TOLERANCE_SEC) {
      this._joinLiveEdge();
    } else {
      video.play().catch(() => {});
    }
  },

  _togglePause() {
    const video = this._activeVideo();
    if (this.pausedByUser) {
      // Resume = return to the live edge, like real TV.
      this.pausedByUser = false;
      this._manual = null;
      this._joinLiveEdge();
    } else {
      this.pausedByUser = true;
      video.pause();
      this._setBuffering(false);
    }
    this._syncControlLabels();
  },

  _applyAudio() {
    const active = this._activeVideo();
    const standby = this._standbyVideo();
    if (active) { active.muted = !this.joined || this.muted; active.volume = this.volume; }
    if (standby) { standby.muted = true; standby.volume = this.volume; }
  },

  _syncControlLabels() {
    const els = this._elements();
    els.playBtn.setAttribute('aria-label',
      I18n.t(this.pausedByUser ? 'resumeBroadcast' : 'pauseBroadcast'));
    els.playBtn.innerHTML =
      `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${this.pausedByUser ? 'play' : 'pause'}"></use></svg>`;
    els.muteBtn.setAttribute('aria-label',
      I18n.t(this.muted || this.volume === 0 ? 'unmuteBroadcast' : 'muteBroadcast'));
    els.muteBtn.innerHTML =
      `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-volume${this.muted || this.volume === 0 ? '-off' : ''}"></use></svg>`;
    els.volume.setAttribute('aria-label', I18n.t('volumeLabel'));
    els.fsBtn.setAttribute('aria-label', I18n.t('fullscreenLabel'));
  },

  _setBuffering(on) {
    this._elements().buffering.classList.toggle('hidden', !on);
  },

  _setStatus(message) {
    this._elements().status.textContent = message ?? '';
  },

  // Load a block into a video element at an exact offset and play it.
  _loadInto(video, index, offsetSec, { muted }) {
    const block = BROADCAST_BLOCKS[index];
    const generation = ++this._generation;
    video.dataset.index = String(index);
    video.muted = muted;
    video.volume = this.volume;
    if (video.getAttribute('src') !== block.url) {
      video.src = block.url;
      video.load();
    }
    const start = () => {
      if (generation !== this._generation || !this.active) return;
      if (offsetSec > 1 && Math.abs(video.currentTime - offsetSec) > 1) {
        try { video.currentTime = offsetSec; } catch { /* metadata race */ }
      }
      video.play().catch(() => {});
    };
    if (video.readyState >= 1) start();
    else video.addEventListener('loadedmetadata', start, { once: true });
  },

  _joinLiveEdge({ mutedPreview = false } = {}) {
    const pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS);
    if (!pos) return;
    this.currentIndex = pos.index;
    this._preloadedIndex = -1;
    const video = this._activeVideo();
    this._setBuffering(true);
    this._loadInto(video, pos.index, pos.offsetSec, { muted: mutedPreview || !this.joined || this.muted });
    this._renderNow();
    this._maybePreloadNext(pos);
  },

  _maybePreloadNext(pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS)) {
    const preloadWindow = isSlowConnection(navigator.connection) ? 8
      : (navigator.connection?.effectiveType === '4g' ? 45 : PRELOAD_BEFORE_END_SEC);
    if (!pos || pos.remainingSec > preloadWindow) return;
    if (this._preloadedIndex === pos.nextIndex) return;
    const standby = this._standbyVideo();
    // The just-retired element is cleared shortly after a crossfade;
    // don't preload into it until that cleanup has run.
    if (Number(standby.dataset.clearingUntil || 0) > Date.now()) return;
    const block = BROADCAST_BLOCKS[pos.nextIndex];
    this._preloadedIndex = pos.nextIndex;
    standby.dataset.index = String(pos.nextIndex);
    standby.muted = true;
    if (standby.getAttribute('src') !== block.url) {
      standby.src = block.url;
      standby.load();
    }
    const cue = () => {
      if (this._preloadedIndex !== pos.nextIndex) return;
      try { standby.currentTime = 0; } catch { /* not ready */ }
      standby.pause();
    };
    if (standby.readyState >= 1) cue();
    else standby.addEventListener('loadedmetadata', cue, { once: true });
  },

  // Block ended (or tick noticed the boundary): crossfade to the standby
  // element if it holds the next block, otherwise join the live edge.
  _advance() {
    if (!this.active || this.pausedByUser) return;
    const pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS);
    if (!pos) return;
    this._manual = null;
    const standby = this._standbyVideo();
    const active = this._activeVideo();
    if (this._preloadedIndex === pos.index && standby.getAttribute('src')) {
      this.currentIndex = pos.index;
      this._preloadedIndex = -1;
      standby.muted = !this.joined || this.muted;
      standby.volume = this.volume;
      if (Math.abs(standby.currentTime - pos.offsetSec) > 1) {
        try { standby.currentTime = pos.offsetSec; } catch { /* ignore */ }
      }
      standby.play().catch(() => {});
      this._channelStatic();
      standby.classList.add('is-active');
      active.classList.remove('is-active');
      const old = active;
      old.dataset.clearingUntil = String(Date.now() + 750);
      setTimeout(() => {
        if (old !== this._activeVideo()) { old.pause(); old.removeAttribute('src'); old.load(); }
      }, 700);
      this._renderNow();
      this._renderGuide();
      this._maybePreloadNext(pos);
    } else {
      this._joinLiveEdge();
      this._renderGuide();
    }
  },

  /** Brief channel-surfing static between blocks (toggleable, motion-safe). */
  _channelStatic() {
    if (localStorage.getItem(STORAGE_KEYS.staticFx) === '0') return;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const frame = this._elements().frame;
    if (!frame || !this.joined) return;
    frame.classList.remove('channel-static');
    void frame.offsetWidth;
    frame.classList.add('channel-static');
    setTimeout(() => frame.classList.remove('channel-static'), 480);
  },

  /** Picture-in-picture for the live block. */
  async togglePip() {
    const video = this._activeVideo();
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (video?.requestPictureInPicture) await video.requestPictureInPicture();
    } catch (e) { console.error('PiP failed', e); }
  },

  _syncMediaSession(block) {
    if (!('mediaSession' in navigator) || !block) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this._title(block), artist: 'Darnafull',
        album: I18n.t('broadcastChannel'),
        artwork: [{ src: 'assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
      });
      navigator.mediaSession.setActionHandler('pause', () => { if (!this.pausedByUser) this._togglePause(); });
      navigator.mediaSession.setActionHandler('play', () => { if (this.pausedByUser) this._togglePause(); });
      try { navigator.mediaSession.setActionHandler('enterpictureinpicture', () => this.togglePip()); } catch {}
      document.querySelectorAll('.broadcast-video').forEach((v) => { v.autoPictureInPicture = true; });
    } catch { /* media session is progressive enhancement */ }
  },

  _handleActiveError() {
    if (!this.active || !BROADCAST_BLOCKS.length) return;
    this._setBuffering(false);
    this._setStatus(I18n.t('broadcastError'));
    this._errorStreak += 1;
    if (this._errorStreak >= BROADCAST_BLOCKS.length) {
      // Whole archive unreachable (e.g. offline): stop cycling through
      // blocks and retry the live edge after a pause.
      this._errorStreak = 0;
      clearTimeout(this._retryTimer);
      this._retryTimer = setTimeout(() => {
        if (this.active && !this.pausedByUser) { this._manual = null; this._joinLiveEdge(); }
      }, 30_000);
      return;
    }
    // Skip to the next block from its start; when it ends, _advance()
    // rejoins the shared schedule. Guard against an all-broken archive.
    const failed = this.currentIndex;
    const next = (failed + 1) % BROADCAST_BLOCKS.length;
    if (next === failed) return;
    this._manual = { index: next, startedAtMs: Date.now() };
    this.currentIndex = next;
    this._preloadedIndex = -1;
    const generation = this._generation;
    clearTimeout(this._retryTimer);
    this._retryTimer = setTimeout(() => {
      if (this.active && generation === this._generation) {
        this._loadInto(this._activeVideo(), next, 0, { muted: !this.joined || this.muted });
      }
    }, Math.min(1000 * this._errorStreak, 5000));
    this._renderNow();
    setTimeout(() => { if (this.active) this._setStatus(''); }, 6000);
  },

  // Gentle drift correction: checked occasionally, seeks at most once per
  // check and only when more than 5s away from the live edge. No periodic
  // seek loop (that caused audible stutter in the dub engine).
  _correctDrift() {
    if (!this.active || this.pausedByUser || this._manual) return;
    const pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS);
    const video = this._activeVideo();
    if (!pos || !video || video.readyState < 1) return;
    if (pos.index !== this.currentIndex) { this._advance(); return; }
    if (Math.abs(video.currentTime - pos.offsetSec) > DRIFT_TOLERANCE_SEC) {
      try { video.currentTime = pos.offsetSec; } catch { /* ignore */ }
    }
  },

  _startTimers() {
    this._stopTimers();
    let lastGuideMinute = -1;
    this._tickTimer = setInterval(() => {
      if (!this.active) return;
      const pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS);
      if (!pos) return;
      if (!this.pausedByUser && !this._manual) {
        if (pos.index !== this.currentIndex) this._advance();
        else this._maybePreloadNext(pos);
      }
      this._renderNow(pos);
      const minute = Math.floor(Date.now() / 60_000);
      if (minute !== lastGuideMinute) {
        lastGuideMinute = minute;
        this._renderGuide();
      }
    }, 1000);
    this._driftTimer = setInterval(() => this._correctDrift(), DRIFT_CHECK_MS);
  },

  _stopTimers() {
    if (this._tickTimer) clearInterval(this._tickTimer);
    if (this._driftTimer) clearInterval(this._driftTimer);
    this._tickTimer = null;
    this._driftTimer = null;
  },

  _renderNow(pos = positionAt(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS)) {
    const els = this._elements();
    if (!pos) {
      els.nowTitle.textContent = I18n.t('broadcastSoon');
      els.nowTime.textContent = '';
      els.nextTitle.textContent = '';
      els.nextTime.textContent = '';
      if (els.progress) els.progress.style.width = '0%';
      return;
    }
    const block = BROADCAST_BLOCKS[pos.index];
    const next = BROADCAST_BLOCKS[pos.nextIndex];
    els.nowTitle.textContent = this._title(block);
    els.nowTime.textContent = `${this._time(pos.startMs)} – ${this._time(pos.endMs)}`;
    els.nextTitle.textContent = this._title(next);
    els.nextTime.textContent = this._time(pos.endMs);
    if (els.progress) {
      els.progress.style.width = `${houseFillPercent(pos.offsetSec, block.durationSeconds)}%`;
    }
    if (els.remaining) els.remaining.textContent = I18n.t('remainingIn', { time: formatClock(pos.remainingSec) });
    if (els.clock) {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      els.clock.textContent = `${I18n.t('localTime')}: ${this._time(Date.now())}${tz ? ` (${tz})` : ''}`;
    }
    if (els.house) {
      const fillPct = Math.round(houseFillPercent(pos.offsetSec, block.durationSeconds));
      els.house.style.setProperty('--house-fill', `${fillPct}%`);
      els.house.dataset.fillLabel = `${fillPct}%`;
      els.house.setAttribute('aria-label', I18n.t('houseFill'));
    }
    if (this._mediaIndex !== pos.index) { this._mediaIndex = pos.index; this._syncMediaSession(block); }
  },

  _renderGuide() {
    const els = this._elements();
    if (!els.guide) return;
    if (!BROADCAST_BLOCKS.length) {
      els.guide.innerHTML = '';
      return;
    }
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayEnd = dayStart + 24 * 3600 * 1000;
    const allSlots = guideSlots(BROADCAST_BLOCKS, BROADCAST_EPOCH_MS, dayStart, dayEnd, now.getTime());
    // A short archive repeats many times a day; show a window around now
    // (a few past blocks, the live one, and what follows) instead of
    // hundreds of rows. A day-sized archive shows in full.
    const liveIdx = Math.max(0, allSlots.findIndex((slot) => slot.state === 'live'));
    const slots = allSlots.length > 20
      ? allSlots.slice(Math.max(0, liveIdx - 3), liveIdx + 14)
      : allSlots;
    els.guide.innerHTML = slots.map((slot) => {
      const block = BROADCAST_BLOCKS[slot.index];
      const badge = slot.state === 'live'
        ? `<span class="guide-badge guide-badge-live"><span class="live-dot" aria-hidden="true"></span>${esc(I18n.t('scheduleLive'))}</span>`
        : slot.state === 'past'
          ? `<span class="guide-badge">${esc(I18n.t('schedulePast'))}</span>`
          : '';
      const progress = slot.state === 'live'
        ? `<span class="guide-progress" aria-hidden="true"><span style="width:${Math.min(100, Math.max(0, ((now.getTime() - slot.startMs) / (slot.endMs - slot.startMs)) * 100))}%"></span></span>`
        : '';
      const remind = slot.state === 'upcoming'
        ? `<button type="button" class="guide-remind" data-remind="${slot.startMs}" data-title="${esc(this._title(block))}" aria-label="${esc(I18n.t('remindMe'))}" title="${esc(I18n.t('remindMe'))}"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-bell"></use></svg></button>`
        : '';
      return `<li class="guide-item is-${slot.state}"${slot.state === 'live' ? ' aria-current="true"' : ''}>
        <span class="guide-time">${esc(this._time(slot.startMs))}</span>
        <span class="guide-main"><span class="guide-title">${esc(this._title(block))}</span>${progress}</span>
        ${badge}${remind}
      </li>`;
    }).join('');
    const liveItem = els.guide.querySelector('.guide-item.is-live');
    if (liveItem) {
      const delta = liveItem.getBoundingClientRect().top - els.guide.getBoundingClientRect().top;
      els.guide.scrollTop = Math.max(0, els.guide.scrollTop + delta - els.guide.clientHeight / 3);
    }
  },
};

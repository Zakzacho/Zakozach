// Darnafull broadcast player: a simulated 24/7 channel.
// The schedule (broadcast-schedule.js) decides what is on air; this module
// joins it at the exact second, preloads the next block into a second
// <video> element and crossfades on transition, so block changes feel like
// a TV channel rather than a playlist. No seek bar: it is live TV. Pausing
// is allowed, but resuming returns to the live edge. CH+/CH- really change
// channel: they time-shift the whole schedule (_offsetMs) to the start of
// the next/previous program, under an old-TV static burst (canvas noise +
// WebAudio hiss), and playback continues in schedule order from there.
import { PROGRAMMES, MAIN_PROGRAMME } from '../data/programmes.js';
import { positionAt, guideSlots } from '../core/broadcast-schedule.js';
import { I18n } from '../data/i18n.js';
import { Utils } from '../core/utils.js';
import { formatClock, houseFillPercent, isSlowConnection } from '../core/logic.js';

const esc = Utils.escapeHtml;
const PRELOAD_BEFORE_END_SEC = 25;
const DRIFT_TOLERANCE_SEC = 5;
const DRIFT_CHECK_MS = 15_000;
const GUIDE_FX_COUNT = 20; // red/white border effects on the highlighted row
const GUIDE_FX_MS = 5_000; // each effect shows for 5s, then the next

export const Broadcast = {
  active: false,
  joined: false,
  pausedByUser: false,
  // No mute/volume buttons by Zakaria's choice: joining enables sound.
  muted: false,
  volume: 1,
  currentIndex: -1,
  programme: MAIN_PROGRAMME,
  _blocks: MAIN_PROGRAMME.blocks,
  _epochMs: MAIN_PROGRAMME.epochMs,
  _els: null,
  _tickTimer: null,
  _driftTimer: null,
  _generation: 0,
  _preloadedIndex: -1,
  _manual: null, // { index, startedAtMs } during an error-skip delay only
  _offsetMs: 0, // channel-surf time shift; 0 = true live edge
  _staticRaf: null,
  _staticTimer: null,
  _audioCtx: null,
  _noiseBuffer: null,
  _errorStreak: 0,
  _retryTimer: null,
  _bound: false,
  _fxIndex: 0,
  _fxTimer: null,
  _subsOn: false, // subtitles showing (Arabic/English), English episodes only
  _subsLang: null, // null = off, 'ar' | 'en' = showing that track
  _subsEligible: false,
  _chromeTimer: null, // auto-hide timer for the player chrome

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
      subsBtn: byId('broadcastSubsBtn'),
    };
    return this._els;
  },

  _title(block) {
    if (!block) return '';
    if (typeof block.title === 'string') return block.title;
    return block.title?.[I18n.language] ?? block.title?.en ?? block.title?.ar ?? '';
  },

  // Subtitled episodes (block.subtitle {src, lang, label}) render an
  // Arabic <track> inside the video element itself, so cues stay in
  // the picture rectangle in normal and fullscreen views alike and
  // follow seeks/joins exactly. Dubbed blocks have no subtitle field
  // and are untouched. The track swaps with the block on every load
  // path (join, CH+/CH-, preload, crossfade, programme switch).
  _applySubtitle(video, block) {
    if (!video) return;
    const sub = this._subsAvailable(block)
      ? (block.subtitles?.[this._subsLang ?? 'ar'] ?? block.subtitle)
      : null;
    const existing = video.querySelector('track');
    if (!sub?.src) { existing?.remove(); return; }
    if (existing && existing.getAttribute('src') === sub.src) {
      try { existing.track.mode = this._subsOn ? 'showing' : 'hidden'; } catch { /* not ready */ }
      return;
    }
    existing?.remove();
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.srclang = sub.lang ?? 'ar';
    track.label = sub.label ?? 'العربية';
    track.src = sub.src;
    video.append(track);
    const show = () => { try { track.track.mode = this._subsOn ? 'showing' : 'hidden'; } catch { /* not ready */ } };
    show();
    track.addEventListener('load', show, { once: true });
  },

  // Episode language badge: always «إنجليزي» for original-English
  // episodes, nothing for the Arabic dub. When an Arabic subtitle
  // track rides along, a tiny CC mark inside the same pill hints
  // that translation is available on request (the «ترجمة عربية»
  // button in the now card) without taking an extra row.
  _episodeBadge(block) {
    if (!block?.original) return '';
    const hint = block.subtitle?.src
      ? `<span class="subtitle-badge-hint" role="img" aria-label="${esc(I18n.t('arabicSubtitles'))}" title="${esc(I18n.t('arabicSubtitles'))}"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-cc"></use></svg></span>`
      : '';
    return ` <span class="subtitle-badge">${esc(I18n.t('englishBadge'))}${hint}</span>`;
  },

  // Arabic-subtitles pill: exists only while the current episode is
  // English AND an Arabic subtitle file is attached to it. Turning
  // it on mounts/shows the track in the active video (fullscreen
  // included, cues render inside the picture). The moment the
  // broadcast moves to a dubbed episode (natural transition, CH,
  // programme switch) it switches itself off and the pill folds
  // away; it never carries over silently.
  _subsAvailable(block) {
    return Boolean(block?.subtitle?.src && (block.original || block.english));
  },

  _syncSubsButton(block) {
    const btn = this._elements().subsBtn;
    if (!btn) return;
    const eligible = this._subsAvailable(block);
    if (!eligible && this._subsOn) {
      this._subsOn = false;
      this._subsLang = null;
      for (const v of this._elements().videos) this._applySubtitle(v, null);
    }
    this._subsEligible = eligible;
    btn.setAttribute('aria-pressed', String(this._subsOn));
    const label = btn.querySelector('[data-i18n]');
    if (label) label.textContent = I18n.t(this._subsLang === 'en' ? 'englishSubtitles' : 'arabicSubtitles');
    const slot = btn.parentElement;
    if (eligible) {
      clearTimeout(this._subsHideTimer); this._subsHideTimer = null;
      btn.hidden = false;
      btn.tabIndex = 0;
      requestAnimationFrame(() => slot?.classList.add('is-open'));
    } else if (slot?.classList.contains('is-open')) {
      slot.classList.remove('is-open');
      btn.tabIndex = -1;
      if (document.activeElement === btn) btn.blur();
      clearTimeout(this._subsHideTimer);
      this._subsHideTimer = setTimeout(() => {
        this._subsHideTimer = null;
        if (!this._subsEligible) btn.hidden = true;
      }, 480);
    } else if (!this._subsHideTimer) {
      btn.hidden = true;
      btn.tabIndex = -1;
    }
  },

  _toggleSubs() {
    const pos = this._position();
    const block = (pos ? this._blocks[pos.index] : null) ?? this._blocks[this.currentIndex] ?? null;
    if (this.pausedByUser || this._manual || (pos && pos.index !== this.currentIndex)) return;
    if (!this._subsAvailable(block)) { this._syncSubsButton(block); return; }
    // Cycle off -> Arabic -> English -> off (English only when the
    // block carries both tracks, e.g. PPG/Spies).
    const hasEn = Boolean(block.subtitles?.en?.src);
    this._subsLang = !this._subsLang ? 'ar'
      : this._subsLang === 'ar' && hasEn ? 'en'
      : null;
    this._subsOn = Boolean(this._subsLang);
    const video = this._activeVideo();
    if (video) this._applySubtitle(video, block);
    this._syncSubsButton(block);
  },

  _time(ms) {
    this._timeFormats ??= {};
    this._timeFormats[I18n.language] ??= new Intl.DateTimeFormat(I18n.language, {
      hour: '2-digit', minute: '2-digit',
    });
    return this._timeFormats[I18n.language].format(new Date(ms)).replace(/\s+(ص|م|AM|PM)$/i, '\u00a0$1');
  },

  _setText(el, text) { if (el && el.textContent !== text) el.textContent = text; },

  _activeVideo() { return this._elements().videos.find((v) => v.classList.contains('is-active')); },

  // Keep the screen rect (CRT/static/watermark) matched to the active
  // video's real aspect ratio; defaults to 4:3 in CSS before metadata.
  _syncScreenAr(video) {
    if (!video?.videoWidth || !video?.videoHeight) return;
    const frame = this._elements().frame;
    frame.style.setProperty('--screen-ar', `${video.videoWidth}/${video.videoHeight}`);
    frame.style.setProperty('--screen-ar-num', String(video.videoWidth / video.videoHeight));
  },
  _standbyVideo() { return this._elements().videos.find((v) => !v.classList.contains('is-active')); },

  // Schedule position on the (possibly channel-shifted) clock.
  _position(nowMs = Date.now()) {
    return positionAt(this._blocks, this._epochMs, nowMs + this._offsetMs);
  },

  enter() {
    const els = this._elements();
    if (!els.view) return;
    this.active = true;
    // Always open on the main programme («رسوم كلاسيكية»).
    this.programme = MAIN_PROGRAMME;
    this._blocks = MAIN_PROGRAMME.blocks;
    this._epochMs = MAIN_PROGRAMME.epochMs;
    this.joined = false;
    this.pausedByUser = false;
    this._subsOn = false;
    this._subsLang = null;
    this._manual = null;
    this._offsetMs = 0; // re-entering always starts at the true live edge
    this._bindControls();
    const empty = !this._blocks.length;
    els.soon.classList.toggle('hidden', !empty);
    els.join.classList.toggle('hidden', empty);
    els.controls.classList.add('hidden');
    this._showChrome();
    els.nowCard.classList.toggle('hidden', empty);
    this._syncProgrammeChrome();
    this._renderGuide();
    this._renderNow();
    if (!empty) this._startGuideFx();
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
      this._applySubtitle(video, null);
      video.removeAttribute('src');
      video.load();
      video.classList.remove('is-active');
    }
    this._elements().videos[0].classList.add('is-active');
    this.currentIndex = -1;
    this._preloadedIndex = -1;
    this._manual = null;
    this._offsetMs = 0;
    this._subsOn = false;
    this._subsLang = null;
    this._syncSubsButton(null);
    this._stopStatic();
    this._stopGuideFx();
    this._setBuffering(false);
    this._showChrome();
  },

  refreshLanguage() {
    if (!this.active) return;
    this._syncProgrammeChrome();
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
    // Player chrome (control chip, pause, fullscreen, shading) fades
    // out shortly after joining/playback; any tap or move over the
    // frame brings it back and restarts the countdown.
    const wake = () => { if (this.joined) { this._showChrome(); this._scheduleChromeHide(); } };
    els.frame.addEventListener('pointermove', wake);
    els.frame.addEventListener('pointerdown', wake);
    els.frame.addEventListener('touchstart', wake, { passive: true });
    els.frame.addEventListener('focusin', wake);
    els.subsBtn?.addEventListener('click', () => this._toggleSubs());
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
          if (this.joined && !this.pausedByUser) {
            this._showChrome();
            this._scheduleChromeHide();
          }
        }
      });
      video.addEventListener('loadedmetadata', () => {
        if (video === this._activeVideo()) this._syncScreenAr(video);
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
    this._showChrome();
    this._scheduleChromeHide();
    this._applyAudio();
    this._syncControlLabels();
    const video = this._activeVideo();
    // Preview may have drifted while the overlay was up; rejoin live edge
    // only if it is meaningfully behind, otherwise just unmute in place.
    const pos = this._position();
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
      this._offsetMs = 0; // resume = back to the true live edge
      this._joinLiveEdge();
      this._renderGuide();
      this._scheduleChromeHide();
    } else {
      this.pausedByUser = true;
      video.pause();
      this._setBuffering(false);
      this._showChrome(); // paused: chrome stays until resume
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
  },

  _setBuffering(on) {
    const els = this._elements();
    els.buffering.classList.toggle('hidden', !on);
    els.frame.classList.toggle('is-buffering', on);
    // Connecting state stays uncrowded: chrome (and its live badge)
    // steps aside until playback actually starts.
    if (on && this.joined) this._hideChrome();
  },

  // --- player chrome auto-hide ---
  // Balanced disappearance in place: opacity + blur + a slight sink,
  // never a shift toward a corner. The house badge is not chrome and
  // stays visible throughout.
  _showChrome() {
    clearTimeout(this._chromeTimer);
    this._chromeTimer = null;
    this._elements().frame.classList.remove('chrome-idle');
  },

  _hideChrome() {
    clearTimeout(this._chromeTimer);
    this._chromeTimer = null;
    if (!this.joined || this.pausedByUser) return;
    // Remote navigation: keep chrome up while focus is inside it.
    if (document.documentElement.classList.contains('remote-nav')
      && this._elements().frame.contains(document.activeElement)) {
      this._scheduleChromeHide();
      return;
    }
    // Keep the toggle reachable while the control bar below is open.
    if (document.getElementById('broadcastControlBar')?.classList.contains('is-open')) {
      this._scheduleChromeHide();
      return;
    }
    this._elements().frame.classList.add('chrome-idle');
  },

  _scheduleChromeHide() {
    clearTimeout(this._chromeTimer);
    if (!this.joined || this.pausedByUser) return;
    this._chromeTimer = setTimeout(() => this._hideChrome(), 2500);
  },

  _setStatus(message) {
    this._elements().status.textContent = message ?? '';
  },

  // Load a block into a video element at an exact offset and play it.
  _loadInto(video, index, offsetSec, { muted }) {
    const block = this._blocks[index];
    const generation = ++this._generation;
    this._applySubtitle(video, block);
    video.dataset.index = String(index);
    video.muted = muted;
    video.volume = this.volume;
    if (video.getAttribute('src') !== block.url) {
      video.src = block.url;
      video.load();
    }
    const start = () => {
      if (generation !== this._generation || !this.active) return;
      if (Math.abs(video.currentTime - offsetSec) > 1) {
        try { video.currentTime = offsetSec; } catch { /* metadata race */ }
      }
      video.play().catch(() => {});
    };
    if (video.readyState >= 1) start();
    else video.addEventListener('loadedmetadata', start, { once: true });
  },

  _joinLiveEdge({ mutedPreview = false } = {}) {
    const pos = this._position();
    if (!pos) return;
    this.currentIndex = pos.index;
    this._preloadedIndex = -1;
    const video = this._activeVideo();
    this._setBuffering(true);
    this._loadInto(video, pos.index, pos.offsetSec, { muted: mutedPreview || !this.joined || this.muted });
    this._renderNow();
    this._maybePreloadNext(pos);
  },

  _maybePreloadNext(pos = this._position()) {
    const preloadWindow = isSlowConnection(navigator.connection) ? 8
      : (navigator.connection?.effectiveType === '4g' ? 45 : PRELOAD_BEFORE_END_SEC);
    if (!pos || pos.remainingSec > preloadWindow) return;
    if (this._preloadedIndex === pos.nextIndex) return;
    const standby = this._standbyVideo();
    // The just-retired element is cleared shortly after a crossfade;
    // don't preload into it until that cleanup has run.
    if (Number(standby.dataset.clearingUntil || 0) > Date.now()) return;
    const block = this._blocks[pos.nextIndex];
    this._preloadedIndex = pos.nextIndex;
    this._applySubtitle(standby, block);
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
    const pos = this._position();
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
      this._applySubtitle(standby, this._blocks[pos.index]);
      standby.play().catch(() => {});
      this._channelStatic();
      standby.classList.add('is-active');
      active.classList.remove('is-active');
      this._syncScreenAr(standby);
      const old = active;
      try { const t = old.querySelector('track'); if (t) t.track.mode = 'hidden'; } catch { /* ignore */ }
      old.dataset.clearingUntil = String(Date.now() + 750);
      setTimeout(() => {
        if (old !== this._activeVideo()) { old.pause(); this._applySubtitle(old, null); old.removeAttribute('src'); old.load(); }
      }, 700);
      this._renderNow();
      this._renderGuide();
      this._maybePreloadNext(pos);
    } else {
      this._joinLiveEdge();
      this._renderGuide();
    }
  },


  /**
   * Switch programme (channel): load its ordered episodes lazily,
   * then join its own live clock mid-episode like real TV, under the
   * old-TV static burst. Guide/now-next/CH all follow the programme.
   */
  async switchProgramme(id) {
    const next = PROGRAMMES.find((p) => p.id === id);
    if (!next || !this.active) return null;
    if (next.id === this.programme.id) return this.programme;
    let data;
    try {
      data = next.blocks ? { blocks: next.blocks, epochMs: next.epochMs } : await next.load();
    } catch { return null; }
    if (!this.active) return null;
    this.programme = next;
    this._blocks = data.blocks;
    this._epochMs = data.epochMs;
    this._offsetMs = 0;
    this._manual = null;
    this.pausedByUser = false;
    this._errorStreak = 0;
    clearTimeout(this._retryTimer);
    this._preloadedIndex = -1;
    this._setStatus('');
    this._playStatic({ durationMs: 850, volume: 0.16 });
    this._syncProgrammeChrome();
    this._joinLiveEdge({ mutedPreview: !this.joined });
    this._renderGuide();
    this._syncControlLabels();
    return this.programme;
  },

  _syncProgrammeChrome() {
    const name = document.getElementById('broadcastChannelName');
    if (name) { delete name.dataset.i18n; name.textContent = I18n.t(this.programme.titleKey); }
    const guideName = document.getElementById('broadcastGuideProgramme');
    if (guideName) guideName.textContent = I18n.t(this.programme.titleKey);
    const note = document.getElementById('broadcastSampleNote');
    if (note) note.classList.toggle('hidden', this.programme.id !== 'classic');
  },

  /**
   * REAL channel change (CH+/CH-): jump playback to the start of the
   * next/previous program and time-shift the whole schedule there, so
   * playback, now/next, progress, house fill and the guide all follow
   * the program actually playing. CH- semantics (like a real TV):
   * more than ~5s into a program it restarts that program; within the
   * first ~5s it goes to the previous program's start. Repeated presses
   * keep walking. Pause->resume or leaving returns to the live edge.
   * Returns { index, title, startMs, endMs } for the OSD, or null.
   */
  changeChannel(dir) {
    if (!this.active || !this._blocks.length) return null;
    const pos = this._position();
    if (!pos) return null;
    const n = this._blocks.length;
    let targetStartMs;
    let targetIndex;
    if (dir > 0) {
      targetStartMs = pos.endMs;
      targetIndex = pos.nextIndex;
    } else if (pos.offsetSec > 5) {
      targetStartMs = pos.startMs;
      targetIndex = pos.index;
    } else {
      targetIndex = (pos.index - 1 + n) % n;
      targetStartMs = pos.startMs - this._blocks[targetIndex].durationSeconds * 1000;
    }
    this._offsetMs = targetStartMs - Date.now();
    this._manual = null;
    this.pausedByUser = false;
    this._errorStreak = 0;
    clearTimeout(this._retryTimer);
    this.currentIndex = targetIndex;
    this._preloadedIndex = -1;
    this._setStatus('');
    // Static first (it also unlocks/uses the audio gesture), new block
    // loads underneath it so the picture is there as the noise clears.
    this._playStatic({ durationMs: 850, volume: 0.16 });
    this._setBuffering(true);
    this._loadInto(this._activeVideo(), targetIndex, 0,
      { muted: !this.joined || this.muted });
    this._syncControlLabels();
    this._renderNow();
    this._renderGuide();
    const block = this._blocks[targetIndex];
    return {
      index: targetIndex,
      title: this._title(block),
      startMs: targetStartMs,
      endMs: targetStartMs + block.durationSeconds * 1000,
    };
  },

  /** Brief old-TV static on a natural block change. */
  _channelStatic() {
    if (!this.joined) return;
    this._playStatic({ durationMs: 450, volume: 0.07 });
  },

  _staticCanvas() {
    const frame = this._elements().frame;
    if (!frame) return null;
    let canvas = frame.querySelector('.channel-static-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'channel-static-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      // Inside the screen rect: noise covers the picture, not the bars.
      (frame.querySelector('.broadcast-screen') ?? frame).append(canvas);
    }
    return canvas;
  },

  /**
   * Faithful old-TV «خبشة»: full-frame animated black/white noise
   * (~24fps canvas frames, scanlines, a rolling brightness bar and a
   * horizontal tear/jitter), then a brief vertical-roll settle of the
   * picture. Sound is a WebAudio white-noise hiss with crackle,
   * band-passed, fast attack/decay — only when joined (never in the
   * muted preview). Reduced motion: no flashing, no burst, short fade.
   */
  _playStatic({ durationMs = 850, volume = 0.16 } = {}) {
    const frame = this._elements().frame;
    if (!frame) return;
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      frame.classList.remove('channel-static-fade');
      void frame.offsetWidth;
      frame.classList.add('channel-static-fade');
      clearTimeout(this._staticTimer);
      this._staticTimer = setTimeout(() => frame.classList.remove('channel-static-fade'), 180);
      return;
    }
    const canvas = this._staticCanvas();
    if (!canvas) return;
    this._stopStatic();
    this._staticSound(durationMs, volume);
    // Low-res noise buffer scaled up = coarse analog grain, cheap to draw.
    const W = 256; const H = 144;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(W, H);
    const data = img.data;
    canvas.classList.add('is-on');
    frame.classList.add('channel-static');
    const startedAt = performance.now();
    let lastFrame = 0;
    const draw = (now) => {
      if (now - lastFrame >= 40) { // ~24fps, like a struggling tuner
        lastFrame = now;
        for (let i = 0; i < data.length; i += 4) {
          // Moderate luminance range: grain, not a full-screen strobe.
          const v = 36 + (Math.random() * 184) | 0;
          data[i] = v; data[i + 1] = v; data[i + 2] = v; data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        // Horizontal tear: one band shifted sideways, re-rolled per frame.
        const tearY = (Math.random() * H) | 0;
        const tearH = 3 + (Math.random() * 9) | 0;
        const shift = ((Math.random() * 17) | 0) - 8;
        if (shift) ctx.drawImage(canvas, 0, tearY, W, tearH, shift, tearY, W, tearH);
        // Rolling brightness bar sweeping down the tube.
        const barY = (((now - startedAt) / durationMs) * (H + 40) - 20) | 0;
        const grad = ctx.createLinearGradient(0, barY - 14, 0, barY + 14);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.20)');
        grad.addColorStop(1, 'rgba(0,0,0,0.16)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, barY - 14, W, 28);
        // Scanlines.
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      }
      if (now - startedAt < durationMs) {
        this._staticRaf = requestAnimationFrame(draw);
      } else {
        this._staticRaf = null;
        canvas.classList.remove('is-on');
        frame.classList.remove('channel-static');
        // Picture settles with a short vertical roll, like sync locking.
        frame.classList.remove('channel-settle');
        void frame.offsetWidth;
        frame.classList.add('channel-settle');
        clearTimeout(this._staticTimer);
        this._staticTimer = setTimeout(() => frame.classList.remove('channel-settle'), 340);
      }
    };
    this._staticRaf = requestAnimationFrame(draw);
  },

  _stopStatic() {
    if (this._staticRaf) cancelAnimationFrame(this._staticRaf);
    this._staticRaf = null;
    clearTimeout(this._staticTimer);
    const frame = this._els?.frame;
    frame?.classList.remove('channel-static', 'channel-settle', 'channel-static-fade');
    frame?.querySelector('.channel-static-canvas')?.classList.remove('is-on');
  },

  // The sound of static: band-passed white-noise hiss with crackle
  // spikes, fast attack and decay. Joined/unmuted only — the muted
  // preview behind the join overlay stays silent.
  _staticSound(durationMs, volume) {
    if (!this.joined || this.muted) return;
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return;
      this._audioCtx ??= new AC();
      const ctx = this._audioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!this._noiseBuffer) {
        const len = ctx.sampleRate; // 1s of noise, reused every burst
        this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = this._noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          let v = Math.random() * 2 - 1;
          if (Math.random() < 0.002) v *= 2.4; // crackle pops
          ch[i] = Math.max(-1, Math.min(1, v));
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer;
      src.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1900;
      band.Q.value = 0.55;
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 420;
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      const dur = durationMs / 1000;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.001), t + 0.025);
      gain.gain.setValueAtTime(Math.max(volume, 0.001), t + Math.max(0.03, dur - 0.16));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(band).connect(high).connect(gain).connect(ctx.destination);
      src.start(t, Math.random() * 0.5);
      src.stop(t + dur + 0.05);
    } catch { /* audio is enhancement; never break the channel change */ }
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
    } catch { /* media session is progressive enhancement */ }
  },

  _handleActiveError() {
    if (!this.active || !this._blocks.length) return;
    this._setBuffering(false);
    this._setStatus(I18n.t('broadcastError'));
    this._errorStreak += 1;
    if (this._errorStreak >= this._blocks.length) {
      // Whole archive unreachable (e.g. offline): stop cycling through
      // blocks and retry the live edge after a pause.
      this._errorStreak = 0;
      clearTimeout(this._retryTimer);
      this._retryTimer = setTimeout(() => {
        if (this.active && !this.pausedByUser) { this._manual = null; this._joinLiveEdge(); }
      }, 30_000);
      return;
    }
    // Skip to the next block from its start by shifting the schedule
    // clock there (same mechanism as CH+), so now/next/guide stay true.
    // _manual only guards the tick during the short retry delay.
    const failed = this.currentIndex;
    const next = (failed + 1) % this._blocks.length;
    if (next === failed) return;
    const pos = this._position();
    const targetStartMs = pos && pos.index === failed
      ? pos.endMs
      : Date.now() + this._offsetMs;
    this._manual = { index: next, startedAtMs: Date.now(), targetStartMs };
    this.currentIndex = next;
    this._preloadedIndex = -1;
    const generation = this._generation;
    clearTimeout(this._retryTimer);
    this._retryTimer = setTimeout(() => {
      if (this.active && generation === this._generation) {
        this._offsetMs = targetStartMs - Date.now();
        this._manual = null;
        this._loadInto(this._activeVideo(), next, 0, { muted: !this.joined || this.muted });
        this._renderNow();
        this._renderGuide();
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
    const pos = this._position();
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
      const pos = this._position();
      if (!pos) return;
      if (!this.pausedByUser && !this._manual) {
        if (pos.index !== this.currentIndex) this._advance();
        else this._maybePreloadNext(pos);
      }
      if (document.hidden) return; // drift catch-up runs on return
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

  _renderNow(pos = this._position()) {
    const els = this._elements();
    if (this._manual && pos) {
      const i = this._manual.index;
      const startMs = this._manual.targetStartMs ?? (Date.now() + this._offsetMs);
      pos = {
        index: i, offsetSec: 0,
        remainingSec: this._blocks[i].durationSeconds,
        nextIndex: (i + 1) % this._blocks.length,
        startMs, endMs: startMs + this._blocks[i].durationSeconds * 1000,
      };
    }
    if (!pos) {
      this._setText(els.nowTitle, I18n.t('broadcastSoon'));
      this._setText(els.nowTime, '');
      this._setText(els.nextTitle, '');
      this._setText(els.nextTime, '');
      if (els.progress) els.progress.style.transform = 'scaleX(0)';
      return;
    }
    const block = this._blocks[pos.index];
    const next = this._blocks[pos.nextIndex];
    this._syncSubsButton(block);
    const nowHtml = esc(this._title(block)) + this._episodeBadge(block);
    if (els.nowTitle.innerHTML !== nowHtml) els.nowTitle.innerHTML = nowHtml;
    this._setText(els.nowTime, `${this._time(pos.startMs)} – ${this._time(pos.endMs)}`);
    const nextHtml = esc(this._title(next)) + this._episodeBadge(next);
    if (els.nextTitle.innerHTML !== nextHtml) els.nextTitle.innerHTML = nextHtml;
    this._setText(els.nextTime, this._time(pos.endMs));
    if (els.progress) {
      els.progress.style.transform = `scaleX(${houseFillPercent(pos.offsetSec, block.durationSeconds) / 100})`;
    }
    this._setText(els.remaining, I18n.t('remainingIn', { time: formatClock(pos.remainingSec) }));
    if (els.clock) {
      const tz = this._tz ??= Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      this._setText(els.clock, `${I18n.t('localTime')}: ${this._time(Date.now())}${tz ? ` (${tz})` : ''}`);
    }
    if (els.house) {
      const fillPct = Math.round(houseFillPercent(pos.offsetSec, block.durationSeconds));
      els.house.style.setProperty('--house-fill', String(fillPct / 100));
      const houseLabel = I18n.t('houseFill');
      if (els.house.getAttribute('aria-label') !== houseLabel) els.house.setAttribute('aria-label', houseLabel);
    }
    if (this._mediaIndex !== pos.index) { this._mediaIndex = pos.index; this._syncMediaSession(block); }
  },

  // Highlighted-row border effects: 20 slow red/white animations,
  // each shown 5s. Pauses while the tab is hidden; static under
  // prefers-reduced-motion (CSS also disables the animation itself).
  _applyGuideFx() {
    const guide = this._elements().guide;
    if (!guide) return;
    for (const row of guide.querySelectorAll('.guide-item.is-live, .guide-item.is-surfed')) {
      for (let i = 0; i < GUIDE_FX_COUNT; i += 1) row.classList.toggle(`fx-${i}`, i === this._fxIndex);
    }
  },

  _advanceGuideFx() {
    this._fxIndex = (this._fxIndex + 1) % GUIDE_FX_COUNT;
    this._applyGuideFx();
    return this._fxIndex;
  },

  _startGuideFx() {
    this._stopGuideFx();
    this._applyGuideFx();
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this._fxTimer = setInterval(() => {
      if (this.active && !document.hidden) this._advanceGuideFx();
    }, GUIDE_FX_MS);
  },

  _stopGuideFx() {
    if (this._fxTimer) clearInterval(this._fxTimer);
    this._fxTimer = null;
  },

  _renderGuide() {
    const els = this._elements();
    if (!els.guide) return;
    if (!this._blocks.length) {
      els.guide.innerHTML = '';
      return;
    }
    // Guide follows the (possibly channel-shifted) clock, so the row
    // marked live/surfed is the program actually playing after CH+/CH-.
    const now = new Date(Date.now() + this._offsetMs);
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayEnd = dayStart + 24 * 3600 * 1000;
    const allSlots = guideSlots(this._blocks, this._epochMs, dayStart, dayEnd, now.getTime());
    // A short archive repeats many times a day; show a window around now
    // (a few past blocks, the live one, and what follows) instead of
    // hundreds of rows. A day-sized archive shows in full.
    const liveIdx = Math.max(0, allSlots.findIndex((slot) => slot.state === 'live'));
    const slots = allSlots.length > 20
      ? allSlots.slice(Math.max(0, liveIdx - 3), liveIdx + 14)
      : allSlots;
    els.guide.innerHTML = slots.map((slot) => {
      const block = this._blocks[slot.index];
      const badge = slot.state === 'live'
        ? `<span class="guide-badge guide-badge-live"><span class="live-dot" aria-hidden="true"></span>${esc(I18n.t('scheduleLive'))}</span>`
        : slot.state === 'past'
          ? `<span class="guide-badge">${esc(I18n.t('schedulePast'))}</span>`
          : '';
      const progress = slot.state === 'live'
        ? `<span class="guide-progress" aria-hidden="true"><span style="width:${Math.min(100, Math.max(0, ((now.getTime() - slot.startMs) / (slot.endMs - slot.startMs)) * 100))}%"></span></span>`
        : '';
      const surfed = slot.state === 'live' && this._offsetMs !== 0 ? ' is-surfed' : '';
      const fx = slot.state === 'live' ? ` fx-${this._fxIndex}` : '';
      return `<li class="guide-item is-${slot.state}${surfed}${fx}" data-index="${slot.index}" data-start="${slot.startMs}"${slot.state === 'live' ? ' aria-current="true"' : ''}>
        <span class="guide-time">${esc(this._time(slot.startMs))}</span>
        <span class="guide-main"><span class="guide-title">${esc(this._title(block))}${this._episodeBadge(block)}</span>${progress}</span>
        ${badge}
      </li>`;
    }).join('');
    const liveItem = els.guide.querySelector('.guide-item.is-live');
    if (liveItem) {
      const delta = liveItem.getBoundingClientRect().top - els.guide.getBoundingClientRect().top;
      els.guide.scrollTop = Math.max(0, els.guide.scrollTop + delta - els.guide.clientHeight / 3);
    }
  },
};

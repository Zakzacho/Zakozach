import { subtitleTrackState } from '../core/logic.js';

/**
 * Darnafull's own video player for series episodes.
 * Each language version is a complete direct file (Internet Archive),
 * so switching versions swaps the file while keeping the viewer's
 * place: same timestamp when durations match, proportional position
 * when they differ.
 */
export const DubEngine = {
  state: {
    isReady: false,
    currentMode: 'japanese',
  },
  _video: null,
  _versions: {},
  _defaultMode: 'japanese',
  _generation: 0,
  _partIndex: 0,
  _subtitleState: 'none',
  _subtitleToken: 0,
  // App hook: (mode, state) => void, state from subtitleTrackState.
  onSubtitleState: null,

  init(versions, poster) {
    this.cleanup();
    const generation = ++this._generation;
    this._versions = versions ?? {};
    const keys = Object.keys(this._versions);
    this._defaultMode = keys[0] ?? 'japanese';
    this.state.currentMode = this._defaultMode;
    const container = document.getElementById('videoContainer');
    if (!container || !keys.length) return;

    const video = document.createElement('video');
    video.className = 'watch-video';
    // One unified custom player for every episode (single file or
    // playlist): native controls differ per browser and would show
    // only the current part's duration for playlist episodes.
    video.controls = false;
    video.playsInline = true;
    video.preload = 'metadata';
    if (poster) video.poster = poster;
    video.setAttribute('aria-label', 'Darnafull video player');
    const first = this._versions[this._defaultMode];
    this._partIndex = 0;
    const firstSrc = this._partSrc(first, 0);
    if (firstSrc) video.src = firstSrc;
    // Playlist versions (e.g. an episode surviving as separate
    // segment files) advance to the next part automatically.
    video.addEventListener('ended', () => {
      if (generation !== this._generation) return;
      const version = this._versions[this.state.currentMode];
      const parts = version?.playlist ?? [];
      if (this._partIndex + 1 < parts.length) {
        this._loadPart(this._partIndex + 1, 0, true);
      }
    });
    this._video = video;
    this._applyAspect(first);
    this._applySubtitle(first);
    video.addEventListener('loadedmetadata', () => {
      if (generation === this._generation) this.state.isReady = true;
    });
    container.replaceChildren(video);
    this._buildControls(container, video, generation);
  },

  _totalDuration() {
    const version = this._versions[this.state.currentMode];
    if (version?.playlist?.length) {
      return version.playlist.reduce((s, p) => s + (p.duration || 0), 0);
    }
    return version?.duration || this._video?.duration || 0;
  },

  _fmt(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  },

  /** Unified smart controls for ALL episodes: one virtual timeline
   *  (playlist parts included), auto-hiding bar, tap / double-tap,
   *  buffering + error-retry states, mute, PiP and fullscreen. */
  _buildControls(container, video, generation) {
    container.classList.add('watch-player');
    container.tabIndex = 0;
    container.setAttribute('aria-label', 'Darnafull video player');
    const icon = (paths, fill = false) =>
      `<svg viewBox="0 0 24 24" width="20" height="20" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${paths}</svg>`;
    const ICONS = {
      // Darnafull house motif: play triangle under a roof chevron,
      // twin pillars for pause, window for PiP, corner brackets
      // with roof dots for fullscreen.
      play: icon('<path d="M3.5 10.2 12 3.4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.6 10.4v8.2c0 .9 1 1.5 1.8 1l6.4-4.1c.7-.5.7-1.6 0-2l-6.4-4.1c-.8-.5-1.8.1-1.8 1z"/>', true),
      pause: icon('<path d="M3.5 8.6 12 2.6l8.5 6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><rect x="6.6" y="10" width="3.6" height="10" rx="1.8"/><rect x="13.8" y="10" width="3.6" height="10" rx="1.8"/>', true),
      replay: icon('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.4"/><path d="M4 3.8v4.4h4.4"/><path d="m10.4 9.4 4.6 2.6-4.6 2.6z" fill="currentColor" stroke="none"/>'),
      volume: icon('<path d="M10.8 5.2 6.2 9H3.4v6h2.8l4.6 3.8c.7.6 1.7.1 1.7-.8V6c0-.9-1-1.4-1.7-.8z" fill="currentColor" stroke="none"/><path d="M15.6 9.2a4.2 4.2 0 0 1 0 5.6M18.2 6.8a7.6 7.6 0 0 1 0 10.4"/>'),
      muted: icon('<path d="M10.8 5.2 6.2 9H3.4v6h2.8l4.6 3.8c.7.6 1.7.1 1.7-.8V6c0-.9-1-1.4-1.7-.8z" fill="currentColor" stroke="none"/><path d="m15.8 9.8 4.4 4.4M20.2 9.8l-4.4 4.4"/>'),
      pip: icon('<path d="M3.8 9.6 12 3.2l8.2 6.4" /><path d="M5.6 8.8v9.4c0 1 .8 1.8 1.8 1.8h9.2c1 0 1.8-.8 1.8-1.8V8.8"/><rect x="11.6" y="12.2" width="5.4" height="4.2" rx="1.1" fill="currentColor" stroke="none"/>'),
      expand: icon('<path d="M4 9.5v-4A1.5 1.5 0 0 1 5.5 4h4M20 9.5v-4A1.5 1.5 0 0 0 18.5 4h-4M4 14.5v4A1.5 1.5 0 0 0 5.5 20h4M20 14.5v4a1.5 1.5 0 0 1-1.5 1.5h-4"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>'),
      shrink: icon('<path d="M9.5 4v4A1.5 1.5 0 0 1 8 9.5H4M14.5 4v4A1.5 1.5 0 0 0 16 9.5h4M9.5 20v-4A1.5 1.5 0 0 0 8 14.5H4M14.5 20v-4a1.5 1.5 0 0 1 1.5-1.5h4"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>'),
    };
    const ui = document.createElement('div');
    ui.className = 'player-ui';
    ui.dir = 'ltr';
    ui.innerHTML = `
      <button type="button" class="player-center" aria-label="Play"></button>
      <div class="player-spinner" aria-hidden="true"><span></span></div>
      <div class="player-flash" aria-hidden="true"></div>
      <div class="player-error hidden" role="alert">
        <p>تعذّر تشغيل الفيديو</p>
        <button type="button" class="player-retry">إعادة المحاولة</button>
      </div>
      <div class="player-bar player-dock">
        <div class="player-seekrow">
          <input type="range" class="player-seek" min="0" step="0.1" value="0" aria-label="Seek">
          <div class="player-ticks" aria-hidden="true"></div>
        </div>
        <div class="player-btnrow">
          <button type="button" class="player-btn is-primary" data-act="play" aria-label="Play / pause"></button>
          <button type="button" class="player-btn" data-act="mute" aria-label="Mute / unmute"></button>
          <span class="player-clock">0:00 / 0:00</span>
          <span class="player-spacer"></span>
          <button type="button" class="player-btn" data-act="pip" aria-label="Picture in picture">${ICONS.pip}</button>
          <button type="button" class="player-btn" data-act="fs" aria-label="Fullscreen"></button>
        </div>
      </div>`;
    container.append(ui);
    const center = ui.querySelector('.player-center');
    const spinner = ui.querySelector('.player-spinner');
    const flash = ui.querySelector('.player-flash');
    const errorBox = ui.querySelector('.player-error');
    const seek = ui.querySelector('.player-seek');
    const clock = ui.querySelector('.player-clock');
    const btn = (act) => ui.querySelector(`[data-act="${act}"]`);
    const playBtn = btn('play'); const muteBtn = btn('mute');
    const pipBtn = btn('pip'); const fsBtn = btn('fs');
    if (!document.pictureInPictureEnabled && !video.webkitSetPresentationMode) pipBtn.remove();
    video.muted = !!this._muted;
    if (this._volume != null) video.volume = this._volume;

    let scrubbing = false;
    let hideTimer = null;
    let flashTimer = null;
    let resumeGuardUntil = 0;
    let buffering = false;
    const alive = () => generation === this._generation && this._video === video;
    // Auto-hide 1.8s after the last interaction while playing.
    // (The old 2.6s timer also refused to hide while :hover /
    // :focus-within matched — sticky hover on touch screens meant
    // it practically never hid — and pointermove kept re-arming it.)
    const hideControls = () => {
      clearTimeout(hideTimer); hideTimer = null;
      // Remote navigation: keep the dock up while focus is inside it,
      // so the focused button never fades from under the user.
      if (document.documentElement.classList.contains('remote-nav')
        && container.contains(document.activeElement)) {
        hideTimer = setTimeout(hideControls, 1800);
        return;
      }
      if (alive() && !scrubbing && errorBox.classList.contains('hidden')) {
        container.classList.add('controls-hidden');
      }
    };
    const showControls = () => {
      container.classList.remove('controls-hidden');
      clearTimeout(hideTimer); hideTimer = null;
      if (!video.paused && !video.ended && !scrubbing) {
        hideTimer = setTimeout(hideControls, 1800);
      }
    };
    const toggleControls = () => {
      if (container.classList.contains('controls-hidden')) showControls();
      else hideControls();
    };
    this._showControls = showControls;
    // Tapping anywhere else on the page hides the controls at once.
    const onOutsideTap = (e) => {
      if (alive() && !container.contains(e.target)) hideControls();
    };
    document.addEventListener('pointerdown', onOutsideTap, true);
    this._outsideListener = onOutsideTap;
    const setBuffering = (on) => {
      buffering = on;
      spinner.classList.toggle('is-on', on && !video.paused && !video.ended);
    };
    const sync = () => {
      if (!alive()) return;
      const total = this._totalDuration();
      const now = scrubbing ? Number(seek.value) : this._globalTime();
      seek.max = String(total || 0);
      if (!scrubbing) seek.value = String(now);
      const pct = total ? Math.min(100, (now / total) * 100) : 0;
      let bufferedPct = pct;
      try {
        const version = this._versions[this.state.currentMode];
        const offset = this._partOffset(version, this._partIndex);
        for (let i = 0; i < video.buffered.length; i++) {
          if (video.buffered.start(i) <= video.currentTime + 0.5) {
            bufferedPct = Math.max(bufferedPct,
              total ? ((offset + video.buffered.end(i)) / total) * 100 : 0);
          }
        }
      } catch { /* buffered unavailable */ }
      seek.style.setProperty('--played', `${pct}%`);
      const ticks = ui.querySelector('.player-ticks');
      const parts = this._versions[this.state.currentMode]?.playlist ?? [];
      const tickKey = parts.length > 1 ? `${this.state.currentMode}:${parts.length}` : '';
      if (ticks.dataset.key !== tickKey) {
        ticks.dataset.key = tickKey;
        ticks.innerHTML = parts.slice(0, -1).map((_, i) => {
          const at = total ? (this._partOffset(this._versions[this.state.currentMode], i + 1) / total) * 100 : 0;
          return `<i style="left:${at}%"></i>`;
        }).join('');
      }
      seek.style.setProperty('--buffered', `${Math.min(100, bufferedPct)}%`);
      clock.textContent = `${this._fmt(now)} / ${this._fmt(Math.round(total))}`;
      const playing = !video.paused && !video.ended;
      // Rewrite an icon only when its state actually changes:
      // sync runs on every timeupdate, and recreating the <svg>
      // each time restarted its swap animation mid-flight, which
      // read as the pause icon drifting off-balance.
      const setIcon = (el, key, html) => {
        if (el.dataset.icon === key) return;
        el.dataset.icon = key;
        el.innerHTML = html;
        el.classList.remove('is-swapping');
        void el.offsetWidth;
        el.classList.add('is-swapping');
      };
      setIcon(playBtn, playing ? 'pause' : 'play',
        playing ? ICONS.pause : ICONS.play);
      setIcon(center, video.ended ? 'replay' : 'house-play', video.ended
        ? ICONS.replay
        : '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M9.8 17.4v-5.8l5.2 2.9z" fill="currentColor" stroke="none"/></svg>');
      center.classList.toggle('is-visible', !playing && !buffering);
      center.setAttribute('aria-label', video.ended ? 'Replay' : 'Play');
      const muted = video.muted || video.volume === 0;
      setIcon(muteBtn, muted ? 'muted' : 'volume',
        muted ? ICONS.muted : ICONS.volume);
      const fs = !!document.fullscreenElement;
      setIcon(fsBtn, fs ? 'shrink' : 'expand',
        fs ? ICONS.shrink : ICONS.expand);
      container.classList.toggle('is-playing', playing);
      // Only (re)arm auto-hide on the play transition: sync runs on
      // every timeupdate and would otherwise postpone hiding forever.
      // No showControls on the play transition: resuming must
      // let the dock/medallion disappearance play out visibly.
      // Force-show only on the pause/end transition (and first sync),
      // so a manual tap-to-hide while paused is not undone by sync.
      if (!playing && sync._wasPlaying !== false
          && performance.now() >= resumeGuardUntil) {
        clearTimeout(hideTimer); container.classList.remove('controls-hidden');
      }
      sync._wasPlaying = playing;
      this._maybePreloadNext();
    };
    this._syncControls = sync;
    for (const ev of ['timeupdate', 'play', 'pause', 'loadedmetadata',
      'durationchange', 'ended', 'seeked', 'volumechange', 'progress']) {
      video.addEventListener(ev, sync);
    }
    for (const ev of ['waiting', 'stalled', 'seeking']) {
      video.addEventListener(ev, () => { if (alive()) { setBuffering(true); sync(); } });
    }
    video.addEventListener('seeked', () => { if (alive() && video.paused) { setBuffering(false); sync(); } });
    for (const ev of ['playing', 'canplay']) {
      video.addEventListener(ev, () => { if (alive()) { setBuffering(false); errorBox.classList.add('hidden'); sync(); } });
    }
    video.addEventListener('error', () => {
      if (!alive() || !video.getAttribute('src')) return;
      setBuffering(false);
      errorBox.classList.remove('hidden');
      container.classList.remove('controls-hidden');
      sync();
    });
    ui.querySelector('.player-retry').addEventListener('click', () => {
      errorBox.classList.add('hidden');
      const at = this._globalTime();
      this._loadPart(this._partIndex, Math.max(0, at - this._partOffset(
        this._versions[this.state.currentMode], this._partIndex)), true);
      // _loadPart needs a src even for single-file versions.
      if (!video.getAttribute('src')) this._seekGlobal(at, true);
    });
    const togglePlay = () => {
      if (video.ended) { this._seekGlobal(0, true); hideControls(); return; }
      if (video.paused) {
        resumeGuardUntil = performance.now() + 1200;
        video.play().catch(() => sync());
        // Resume: hide at once so the disappearance animation
        // is actually seen, instead of the dock popping back.
        hideControls();
      } else {
        video.pause();
        showControls();
      }
    };
    playBtn.addEventListener('click', togglePlay);
    center.addEventListener('click', togglePlay);
    container.addEventListener('contextmenu', (e) => e.preventDefault());
    muteBtn.addEventListener('click', () => {
      video.muted = !video.muted;
      if (!video.muted && video.volume === 0) video.volume = 1;
      this._muted = video.muted; this._volume = video.volume;
      sync(); showControls();
    });
    pipBtn.addEventListener('click', async () => {
      try {
        if (document.pictureInPictureElement) await document.exitPictureInPicture();
        else if (video.requestPictureInPicture) await video.requestPictureInPicture();
        else video.webkitSetPresentationMode?.('picture-in-picture');
      } catch { /* PiP unavailable */ }
      showControls();
    });
    fsBtn.addEventListener('click', () => this._toggleFullscreen(container, video));
    const onFsChange = () => { if (alive()) { sync(); showControls(); } };
    document.addEventListener('fullscreenchange', onFsChange);
    this._fsListener = onFsChange;
    seek.addEventListener('input', () => { scrubbing = true; sync(); showControls(); });
    seek.addEventListener('change', () => {
      const wasPlaying = !video.paused && !video.ended;
      scrubbing = false;
      this._seekGlobal(Number(seek.value), wasPlaying);
      sync(); showControls();
    });
    // Single tap toggles the controls instantly (show if hidden,
    // hide if shown) and never pauses — pausing is the centre /
    // bar play button. A second tap within 320ms is a double-tap:
    // sides seek -/+10s (physical side, RTL-safe) with a flash
    // hint, centre toggles fullscreen; controls re-show briefly
    // as feedback, then auto-hide.
    let lastTapAt = 0;
    video.addEventListener('click', (e) => {
      if (!alive()) return;
      // The tap that resumed playback must not re-show the dock
      // a beat later and cover the disappearance animation.
      if (performance.now() < resumeGuardUntil) return;
      const now = performance.now();
      if (now - lastTapAt < 320) {
        lastTapAt = 0;
        const rect = video.getBoundingClientRect();
        const side = (e.clientX - rect.left) / rect.width;
        const delta = side < 0.4 ? -10 : side > 0.6 ? 10 : 0;
        if (delta) {
          this._seekGlobal(this._globalTime() + delta, !video.paused && !video.ended);
          flash.textContent = delta > 0 ? '+10s' : '−10s';
          flash.className = `player-flash is-on ${delta > 0 ? 'is-right' : 'is-left'}`;
          clearTimeout(flashTimer);
          flashTimer = setTimeout(() => flash.classList.remove('is-on'), 650);
        } else this._toggleFullscreen(container, video);
        showControls();
        return;
      }
      lastTapAt = now;
      toggleControls();
    });
    // Desktop: mouse movement reveals controls (and the cursor);
    // they hide again 1.8s after the mouse stops. Touch pointer
    // moves must not re-arm the timer — that kept controls up.
    container.addEventListener('pointermove', (e) => {
      if (alive() && e.pointerType === 'mouse') showControls();
    });
    container.addEventListener('keydown', (e) => {
      if (!alive() || e.target.closest('input,textarea,select,button')) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'k') { e.preventDefault(); e.stopPropagation(); togglePlay(); }
      else if (k === 'arrowright') { e.preventDefault(); e.stopPropagation(); this._seekGlobal(this._globalTime() + 10, !video.paused); }
      else if (k === 'arrowleft') { e.preventDefault(); e.stopPropagation(); this._seekGlobal(this._globalTime() - 10, !video.paused); }
      else if (k === 'm') { muteBtn.click(); }
      else if (k === 'f') { this._toggleFullscreen(container, video); }
      else if (k === 'arrowup') { e.preventDefault(); video.muted = false; video.volume = Math.min(1, video.volume + 0.1); }
      else if (k === 'arrowdown') { e.preventDefault(); video.volume = Math.max(0, video.volume - 0.1); }
      showControls();
    });
    sync();
  },

  _toggleFullscreen(container, video) {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (container.requestFullscreen) container.requestFullscreen().catch(() => {
      video.webkitEnterFullscreen?.();
    });
    else video.webkitEnterFullscreen?.();
  },

  /** Warm the next playlist part shortly before the boundary so the
   *  segment transition does not stall on a cold Archive request. */
  _maybePreloadNext() {
    const version = this._versions[this.state.currentMode];
    const parts = version?.playlist ?? [];
    const next = parts[this._partIndex + 1];
    if (!next || !this._video || this._preloadedSrc === next.src) return;
    const remaining = (this._video.duration || 0) - this._video.currentTime;
    if (remaining > 25 || this._video.paused) return;
    this._preloadedSrc = next.src;
    const warm = document.createElement('video');
    warm.preload = 'metadata';
    warm.muted = true;
    warm.src = next.src;
    this._warmVideo = warm;
  },

  _partSrc(version, index) {
    return version?.playlist?.[index]?.src ?? (index === 0 ? version?.src : undefined);
  },

  _partOffset(version, index) {
    return (version?.playlist ?? [])
      .slice(0, index)
      .reduce((sum, part) => sum + (part.duration || 0), 0);
  },

  _globalTime() {
    const version = this._versions[this.state.currentMode];
    return this._partOffset(version, this._partIndex)
      + (this._video?.currentTime || 0);
  },

  _loadPart(index, localTime, autoplay) {
    const video = this._video;
    const version = this._versions[this.state.currentMode];
    const src = this._partSrc(version, index);
    if (!video || !src) return;
    this._partIndex = index;
    const token = (this._loadToken = (this._loadToken || 0) + 1);
    this.state.isReady = false;
    this._syncControls?.();
    const generation = this._generation;
    video.src = src;
    video.load();
    this._applyAspect(version);
    this._applySubtitle(version);
    video.addEventListener('loadedmetadata', () => {
      if (generation !== this._generation || token !== this._loadToken) return;
      this.state.isReady = true;
      if (localTime > 0) {
        try { video.currentTime = localTime; } catch { /* not ready */ }
      }
      if (autoplay) video.play().catch(() => { /* autoplay policy */ });
    }, { once: true });
  },

  _applyAspect() {
    // Picture is always object-fit:contain (CSS): true aspect in the
    // 16:9 frame and in portrait/landscape fullscreen, black bars
    // instead of any stretch. (The old is-43 width:75%+fill rule
    // stretched vertically in portrait fullscreen.)
    this._video?.classList.remove('is-43');
  },

  _emitSubtitleState(state) {
    this._subtitleState = state;
    this.onSubtitleState?.(this.state.currentMode, state);
  },

  /** Attach the version's subtitle track (e.g. English), if any.
   *  The status line only claims subtitles are on once the track
   *  has loaded with actual cues: a malformed file (SRT comma
   *  timestamps in a .vtt) loads with zero cues and a failed fetch
   *  errors, and both must read as unavailable, not enabled. Until
   *  load/error settles the state is 'loading', never unavailable. */
  _applySubtitle(version) {
    const video = this._video;
    if (!video) return;
    const token = ++this._subtitleToken;
    video.querySelectorAll('track').forEach((t) => t.remove());
    if (!version?.subtitle) {
      this._emitSubtitleState(subtitleTrackState({ hasSubtitle: false }));
      return;
    }
    this._emitSubtitleState(subtitleTrackState({ hasSubtitle: true }));
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.src = version.subtitle.src;
    track.srclang = version.subtitle.lang ?? 'en';
    track.label = version.subtitle.label ?? 'English';
    track.default = true;
    video.append(track);
    const current = () => token === this._subtitleToken && track.isConnected;
    const show = () => {
      for (const t of video.textTracks) t.mode = t === track.track ? 'showing' : 'disabled';
    };
    track.addEventListener('load', () => {
      if (!current()) return;
      // Playlist subtitle files carry combined timings across parts;
      // shift cues by the current part's offset so they line up with
      // the part file's own clock.
      const offset = this._partOffset(version, this._partIndex);
      if (offset > 0) {
        for (const cue of track.track.cues ?? []) {
          cue.startTime = Math.max(0, cue.startTime - offset);
          cue.endTime = Math.max(cue.startTime, cue.endTime - offset);
        }
      }
      show();
      this._emitSubtitleState(subtitleTrackState({
        hasSubtitle: true, loaded: true,
        cueCount: track.track?.cues?.length ?? 0,
      }));
    });
    track.addEventListener('error', () => {
      if (!current()) return;
      this._emitSubtitleState(subtitleTrackState({ hasSubtitle: true, error: true }));
    });
    // Some browsers settle a track without firing load/error on the
    // element; if it is still 'loading' after a grace period, fall
    // back to its readyState (2 = loaded, 3 = error). A track still
    // genuinely loading stays 'loading' — no premature unavailable.
    setTimeout(() => {
      if (!current() || this._subtitleState !== 'loading') return;
      if (track.readyState === 2) {
        this._emitSubtitleState(subtitleTrackState({
          hasSubtitle: true, loaded: true,
          cueCount: track.track?.cues?.length ?? 0,
        }));
      } else if (track.readyState === 3) {
        this._emitSubtitleState(subtitleTrackState({ hasSubtitle: true, error: true }));
      }
    }, 10000);
    show();
  },

  setMode(mode) {
    const version = this._versions[mode];
    const video = this._video;
    if ((!version?.src && !version?.playlist) || !video || mode === this.state.currentMode) {
      if (version?.src || version?.playlist) this.state.currentMode = mode;
      return;
    }
    // Same file (subtitle-only versions): swap the track in place,
    // playback continues without reloading or losing position.
    if (video.getAttribute('src') === this._partSrc(version, this._partIndex)) {
      this.state.currentMode = mode;
      this._applyAspect(version);
      this._applySubtitle(version);
      this._syncControls?.();
      return;
    }
    const wasPlaying = !video.paused && !video.ended;
    const time = this._globalTime();
    const duration = this._totalDuration() || video.duration || 0;
    this.state.currentMode = mode;
    const newDuration = version.playlist?.length
      ? version.playlist.reduce((sum, p) => sum + (p.duration || 0), 0)
      : version.duration || 0;
    // Same moment when the files run the same length; otherwise
    // the same proportion through the episode.
    const target = duration && newDuration
      && Math.abs(newDuration - duration) / duration > 0.02
      ? (time / duration) * newDuration
      : time;
    this._seekGlobal(target, wasPlaying);
  },

  /** Current position snapshot for continue-watching. */
  snapshot() {
    const video = this._video;
    if (!video) return null;
    return {
      time: this._globalTime(),
      duration: this._totalDuration() || video.duration || 0,
      state: video.paused ? 2 : 1,
      mode: this.state.currentMode,
    };
  },
  _seekGlobal(seconds, autoplay = false) {
    const version = this._versions[this.state.currentMode];
    const parts = version?.playlist ?? [];
    const target = Math.max(0, seconds);
    if (!parts.length) {
      this._partIndex = 0;
      const video = this._video;
      if (!video) return;
      if (video.getAttribute('src') !== version?.src && version?.src) {
        this._loadPart(0, target, autoplay);
      } else {
        try { video.currentTime = target; } catch { /* ignore */ }
        if (autoplay) video.play().catch(() => { /* autoplay policy */ });
      }
      return;
    }
    let index = parts.length - 1;
    let offset = this._partOffset(version, index);
    for (let i = 0; i < parts.length; i++) {
      const start = this._partOffset(version, i);
      if (target < start + (parts[i].duration || 0)) { index = i; offset = start; break; }
    }
    const local = Math.min(target - offset,
      Math.max(0, (parts[index].duration || 0) - 0.25));
    if (index === this._partIndex
      && this._video?.getAttribute('src') === parts[index].src) {
      try { this._video.currentTime = local; } catch { /* ignore */ }
      if (autoplay) this._video.play().catch(() => { /* autoplay policy */ });
    } else {
      this._loadPart(index, local, autoplay);
    }
  },
  seekMain(seconds) { this._seekGlobal(seconds, !!this._video && !this._video.paused && !this._video.ended); },
  pauseMain() { this._video?.pause(); },
  playMain() { this._video?.play().catch(() => { /* autoplay policy */ }); },

  cleanup() {
    this._generation += 1;
    this._subtitleToken += 1;
    this._subtitleState = 'none';
    if (this._fsListener) {
      document.removeEventListener('fullscreenchange', this._fsListener);
      this._fsListener = null;
    }
    if (this._outsideListener) {
      document.removeEventListener('pointerdown', this._outsideListener, true);
      this._outsideListener = null;
    }
    if (this._warmVideo) { this._warmVideo.removeAttribute('src'); this._warmVideo = null; }
    this._preloadedSrc = null;
    document.getElementById('videoContainer')?.classList.remove('controls-hidden', 'is-playing');
    if (this._video) {
      this._video.pause();
      this._video.removeAttribute('src');
      this._video.load();
      this._video = null;
    }
    document.getElementById('videoContainer')?.replaceChildren();
    this.state = { isReady: false, currentMode: this._defaultMode };
    this._versions = {};
    this._partIndex = 0;
  },
};

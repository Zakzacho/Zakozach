import { dubSyncDecision } from './logic.js?v=20261222-2';

const YT_STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };

/**
 * YouTube main player + hidden dub-audio players.
 * Dub audio is aligned once when a version is activated, then left to
 * play freely: periodic seek corrections caused audible stutter, and
 * the previous free-running behaviour was audibly better.
 */
export const DubEngine = {
  state: {
    isReady: false,
    currentMode: 'original',
    mainPlayer: null,
    audioPlayers: {},
    mainState: YT_STATE.UNSTARTED,
    manualOffset: 0,
  },
  _setupTimer: null,
  _generation: 0,
  _versions: {},

  init(mainId, versions) {
    this.cleanup();
    const generation = ++this._generation;
    this._versions = versions;
    const container = document.getElementById('videoContainer');
    if (!container) return;

    const makeFrame = (id, videoId, controls) => {
      const iframe = document.createElement('iframe');
      iframe.id = id;
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
        + `?enablejsapi=1&controls=${controls}&modestbranding=1&rel=0&playsinline=1`;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.title = 'Darnafull video player';
      return iframe;
    };

    container.replaceChildren(makeFrame('dub-main', mainId, 1));
    for (const [key, version] of Object.entries(versions)) {
      if (key === 'original') continue;
      const frame = makeFrame(`dub-${key}`, version.id, 0);
      frame.style.display = 'none';
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      container.append(frame);
    }
    this._setupWhenApiReady(generation, 0);
  },

  _setupWhenApiReady(generation, attempt) {
    if (generation !== this._generation) return;
    if (!globalThis.YT?.Player) {
      if (attempt > 40) { console.error('YouTube IFrame API did not load'); return; }
      this._setupTimer = setTimeout(() => this._setupWhenApiReady(generation, attempt + 1), 500);
      return;
    }
    this._setupPlayers(generation);
  },

  _setupPlayers(generation) {
    const guard = (fn) => (event) => { if (generation === this._generation) fn(event); };
    try {
      this.state.mainPlayer = new YT.Player('dub-main', {
        events: {
          onReady: guard(() => {
            this.state.isReady = true;
            this._applyMode();
            this.updateControlButtons();
          }),
          onStateChange: guard((e) => this._onMainStateChange(e.data)),
          onError: guard((e) => console.error('Main player error', e.data)),
        },
      });
    } catch (error) {
      console.error('Main player setup failed', error);
    }
    for (const key of Object.keys(this._versions)) {
      if (key === 'original') continue;
      try {
        this.state.audioPlayers[key] = new YT.Player(`dub-${key}`, {
          events: {
            onReady: guard(() => { this._applyMode(); this.updateControlButtons(); }),
            onError: guard((e) => console.error(`Dub player ${key} error`, e.data)),
          },
        });
      } catch (error) {
        console.error(`Dub player ${key} setup failed`, error);
      }
    }
  },

  _onMainStateChange(state) {
    this.state.mainState = state;
    if (state === YT_STATE.PLAYING) {
      // Resume without seeking: both players paused together, so the
      // dub is still aligned and a seek would only cause stutter.
      this._activeAudio()?.playVideo?.();
    } else {
      // Pause, buffering, ended, cued: dub audio must never run alone.
      this._pauseAllAudio();
    }
  },

  _activeAudio() {
    return this.state.currentMode === 'original'
      ? null
      : this.state.audioPlayers[this.state.currentMode] ?? null;
  },

  _syncNow(forceSeek) {
    const audio = this._activeAudio();
    const main = this.state.mainPlayer;
    if (!audio || !main?.getCurrentTime) return;
    try {
      const decision = dubSyncDecision({
        mainState: this.state.mainState,
        mainTime: main.getCurrentTime(),
        audioTime: audio.getCurrentTime?.(),
        audioState: audio.getPlayerState?.(),
        manualOffset: this.state.manualOffset,
        threshold: 0,
        playingState: YT_STATE.PLAYING,
      });
      if (decision.action === 'pause') audio.pauseVideo?.();
      else if (decision.action === 'seek') {
        audio.seekTo?.(decision.time, true);
        if (this.state.mainState === YT_STATE.PLAYING) audio.playVideo?.();
      } else if (decision.action === 'play') audio.playVideo?.();
    } catch (error) {
      console.error('Dub sync failed', error);
    }
  },

  _pauseAllAudio() {
    for (const player of Object.values(this.state.audioPlayers)) {
      try { player?.pauseVideo?.(); } catch { /* player may be gone */ }
    }
  },

  setMode(mode) {
    if (!(mode in this._versions) && mode !== 'original') return;
    if (mode !== this.state.currentMode) this.state.manualOffset = 0;
    this.state.currentMode = mode;
    this._applyMode();
    this.updateControlButtons();
  },

  _applyMode() {
    const { mainPlayer, currentMode } = this.state;
    try {
      if (currentMode === 'original') {
        mainPlayer?.unMute?.();
        this._pauseAllAudio();
        for (const p of Object.values(this.state.audioPlayers)) p?.mute?.();
        return;
      }
      mainPlayer?.mute?.();
      for (const [key, player] of Object.entries(this.state.audioPlayers)) {
        if (key === currentMode) player?.unMute?.();
        else { player?.pauseVideo?.(); player?.mute?.(); }
      }
      // Audio starts only if the main video is actually playing.
      if (this.state.mainState === YT_STATE.PLAYING) this._syncNow(true);
      else this._pauseAllAudio();
    } catch (error) {
      console.error('Applying dub mode failed', error);
    }
  },

  adjustTime(offset) {
    const audio = this._activeAudio();
    if (!audio?.getCurrentTime) return;
    this.state.manualOffset += offset;
    try {
      const mainTime = this.state.mainPlayer?.getCurrentTime?.() ?? audio.getCurrentTime();
      audio.seekTo?.(Math.max(0, mainTime + this.state.manualOffset), true);
      if (this.state.mainState === YT_STATE.PLAYING) audio.playVideo?.();
      navigator.vibrate?.(30);
    } catch (error) {
      console.error('Dub time adjustment failed', error);
    }
  },

  /** Current position snapshot for continue-watching (poll, never seek). */
  snapshot() {
    try {
      const main = this.state.mainPlayer;
      if (!main?.getCurrentTime) return null;
      return { time: main.getCurrentTime() ?? 0, duration: main.getDuration?.() ?? 0,
               state: this.state.mainState, mode: this.state.currentMode,
               offset: this.state.manualOffset };
    } catch { return null; }
  },
  /** One deliberate seek (resume / skip intro); dub re-aligns once. */
  seekMain(seconds) {
    try {
      this.state.mainPlayer?.seekTo?.(Math.max(0, seconds), true);
      if (this._activeAudio() && this.state.mainState === YT_STATE.PLAYING) this._syncNow(true);
    } catch (e) { console.error('Seek failed', e); }
  },
  setRate(rate) {
    try {
      this.state.mainPlayer?.setPlaybackRate?.(rate);
      for (const p of Object.values(this.state.audioPlayers)) p?.setPlaybackRate?.(rate);
    } catch (e) { console.error('Rate change failed', e); }
  },
  pauseMain() { try { this.state.mainPlayer?.pauseVideo?.(); } catch {} },
  playMain() { try { this.state.mainPlayer?.playVideo?.(); } catch {} },
  resetOffset() {
    this.state.manualOffset = 0;
    if (this._activeAudio() && this.state.mainState === YT_STATE.PLAYING) this._syncNow(true);
  },

  updateControlButtons() {
    const ready = this.state.isReady && Boolean(this._activeAudio());
    document.querySelectorAll('#dubControls .control-btn').forEach((btn) => {
      btn.disabled = !ready;
      btn.style.opacity = ready ? '1' : '0.3';
    });
  },

  cleanup() {
    this._generation += 1;
    if (this._setupTimer) clearTimeout(this._setupTimer);
    this._setupTimer = null;
    const stop = (player) => {
      try { player?.stopVideo?.(); } catch { /* ignore */ }
      try { player?.destroy?.(); } catch { /* ignore */ }
    };
    stop(this.state.mainPlayer);
    Object.values(this.state.audioPlayers).forEach(stop);
    document.getElementById('videoContainer')?.replaceChildren();
    this.state = {
      isReady: false,
      currentMode: 'original',
      mainPlayer: null,
      audioPlayers: {},
      mainState: YT_STATE.UNSTARTED,
      manualOffset: 0,
    };
    this._versions = {};
  },
};

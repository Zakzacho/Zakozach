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
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    if (poster) video.poster = poster;
    video.setAttribute('aria-label', 'Darnafull video player');
    const first = this._versions[this._defaultMode];
    if (first?.src) video.src = first.src;
    this._video = video;
    this._applyAspect(first);
    this._applySubtitle(first);
    video.addEventListener('loadedmetadata', () => {
      if (generation === this._generation) this.state.isReady = true;
    });
    container.replaceChildren(video);
  },

  /** Some Archive derivatives carry an anamorphic stretch; pin the
   *  picture to its true aspect inside the 16:9 frame. */
  _applyAspect(version) {
    const video = this._video;
    if (!video) return;
    video.dataset.aspect = version?.aspect ?? '';
    // The 16:9 poster stays undistorted until playback starts.
    video.classList.toggle('is-43', version?.aspect === '4/3' && !video.paused);
    if (!video.dataset.aspectBound) {
      video.dataset.aspectBound = '1';
      video.addEventListener('playing', () =>
        video.classList.toggle('is-43', video.dataset.aspect === '4/3'));
    }
  },

  /** Attach the version's subtitle track (e.g. English), if any. */
  _applySubtitle(version) {
    const video = this._video;
    if (!video) return;
    video.querySelectorAll('track').forEach((t) => t.remove());
    if (!version?.subtitle) return;
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.src = version.subtitle.src;
    track.srclang = version.subtitle.lang ?? 'en';
    track.label = version.subtitle.label ?? 'English';
    track.default = true;
    video.append(track);
    const show = () => {
      for (const t of video.textTracks) t.mode = t === track.track ? 'showing' : 'disabled';
    };
    track.addEventListener('load', show);
    show();
  },

  setMode(mode) {
    const version = this._versions[mode];
    const video = this._video;
    if (!version?.src || !video || mode === this.state.currentMode) {
      if (version?.src) this.state.currentMode = mode;
      return;
    }
    // Same file (subtitle-only versions): swap the track in place,
    // playback continues without reloading or losing position.
    if (video.getAttribute('src') === version.src) {
      this.state.currentMode = mode;
      this._applyAspect(version);
      this._applySubtitle(version);
      return;
    }
    const wasPlaying = !video.paused && !video.ended;
    const time = video.currentTime || 0;
    const duration = video.duration || this._versions[this.state.currentMode]?.duration || 0;
    this.state.currentMode = mode;
    this.state.isReady = false;
    const generation = this._generation;
    video.src = version.src;
    video.load();
    this._applyAspect(version);
    this._applySubtitle(version);
    video.addEventListener('loadedmetadata', () => {
      if (generation !== this._generation) return;
      this.state.isReady = true;
      const newDuration = video.duration || version.duration || 0;
      if (time > 0 && newDuration) {
        // Same moment when the files run the same length; otherwise
        // the same proportion through the episode.
        const target = duration && Math.abs(newDuration - duration) / duration > 0.02
          ? (time / duration) * newDuration
          : time;
        try { video.currentTime = Math.min(target, Math.max(0, newDuration - 0.25)); }
        catch { /* seek not ready yet; position stays at start */ }
      }
      if (wasPlaying) video.play().catch(() => { /* autoplay policy */ });
    }, { once: true });
  },

  /** Current position snapshot for continue-watching. */
  snapshot() {
    const video = this._video;
    if (!video) return null;
    return {
      time: video.currentTime || 0,
      duration: video.duration || 0,
      state: video.paused ? 2 : 1,
      mode: this.state.currentMode,
    };
  },
  seekMain(seconds) {
    if (this._video) {
      try { this._video.currentTime = Math.max(0, seconds); } catch { /* ignore */ }
    }
  },
  pauseMain() { this._video?.pause(); },
  playMain() { this._video?.play().catch(() => { /* autoplay policy */ }); },

  cleanup() {
    this._generation += 1;
    if (this._video) {
      this._video.pause();
      this._video.removeAttribute('src');
      this._video.load();
      this._video = null;
    }
    document.getElementById('videoContainer')?.replaceChildren();
    this.state = { isReady: false, currentMode: this._defaultMode };
    this._versions = {};
  },
};

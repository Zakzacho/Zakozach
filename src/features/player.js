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
    this.state.isReady = false;
    const generation = this._generation;
    video.src = src;
    video.load();
    this._applyAspect(version);
    this._applySubtitle(version);
    video.addEventListener('loadedmetadata', () => {
      if (generation !== this._generation) return;
      this.state.isReady = true;
      if (localTime > 0) {
        try { video.currentTime = localTime; } catch { /* not ready */ }
      }
      if (autoplay) video.play().catch(() => { /* autoplay policy */ });
    }, { once: true });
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
      return;
    }
    const wasPlaying = !video.paused && !video.ended;
    const time = this._globalTime();
    const duration = this._versions[this.state.currentMode]?.duration
      || video.duration || 0;
    this.state.currentMode = mode;
    const newDuration = version.duration || 0;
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
      duration: this._versions[this.state.currentMode]?.duration
        || video.duration || 0,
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
  seekMain(seconds) { this._seekGlobal(seconds); },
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
    this._partIndex = 0;
  },
};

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
    // Playlist episodes span several files: native controls would
    // show only the current part's duration, so they get a custom
    // bar over one virtual timeline (see _buildPlaylistControls).
    const isPlaylist = Object.values(this._versions)
      .some((v) => v?.playlist?.length > 1);
    video.controls = !isPlaylist;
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
    if (isPlaylist) this._buildPlaylistControls(container, video);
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

  /** One seek bar + clock across all parts of a playlist episode,
   *  so time/progress read as a single episode (e.g. 0:00 / 13:03)
   *  instead of restarting at each part. */
  _buildPlaylistControls(container, video) {
    const bar = document.createElement('div');
    bar.className = 'playlist-controls';
    bar.dir = 'ltr';
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'playlist-btn';
    playBtn.setAttribute('aria-label', 'Play / pause');
    const seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'playlist-seek';
    seek.min = '0';
    seek.step = '0.1';
    seek.setAttribute('aria-label', 'Seek');
    const clock = document.createElement('span');
    clock.className = 'playlist-clock';
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'playlist-btn';
    fsBtn.setAttribute('aria-label', 'Fullscreen');
    fsBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    bar.append(playBtn, seek, clock, fsBtn);
    container.append(bar);

    const icon = (playing) => {
      playBtn.innerHTML = playing
        ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
        : '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
    };
    let scrubbing = false;
    const sync = () => {
      const total = this._totalDuration();
      seek.max = String(total || 0);
      if (!scrubbing) seek.value = String(this._globalTime());
      clock.textContent = `${this._fmt(scrubbing ? Number(seek.value) : this._globalTime())} / ${this._fmt(Math.round(total))}`;
      icon(!video.paused && !video.ended);
    };
    this._syncPlaylistControls = sync;
    for (const ev of ['timeupdate', 'play', 'pause', 'loadedmetadata', 'ended', 'seeked']) {
      video.addEventListener(ev, sync);
    }
    playBtn.addEventListener('click', () => {
      if (video.paused || video.ended) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener('click', () => {
      if (video.paused || video.ended) video.play().catch(() => {});
      else video.pause();
    });
    seek.addEventListener('input', () => { scrubbing = true; sync(); });
    seek.addEventListener('change', () => {
      const wasPlaying = !video.paused && !video.ended;
      scrubbing = false;
      this._seekGlobal(Number(seek.value), wasPlaying);
      sync();
    });
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else container.requestFullscreen?.().catch(() => {});
    });
    sync();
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
    this._syncPlaylistControls?.();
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
    // Playlist subtitle files carry combined timings across parts;
    // shift cues by the current part's offset so they line up with
    // the part file's own clock.
    const offset = this._partOffset(version, this._partIndex);
    if (offset > 0) {
      track.addEventListener('load', () => {
        for (const cue of track.track.cues ?? []) {
          cue.startTime = Math.max(0, cue.startTime - offset);
          cue.endTime = Math.max(cue.startTime, cue.endTime - offset);
        }
      });
    }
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

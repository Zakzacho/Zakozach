// Darnafull enhancements: toasts, search/favorites, continue-watching,
// share, theater/cinema, shortcuts + command palette, reminders, sleep
// timer, wake lock, PWA, offline awareness and ambient day-phase.
// Everything here is progressive enhancement: failures degrade quietly
// and never block navigation, dubbing or the broadcast.
import { I18n } from './i18n.js?v=20261222-2';
import { ICONS } from './icons.js?v=20261222-2';
import { STORAGE_KEYS } from './config.js?v=20261222-2';
import { DubEngine } from './player.js?v=20261222-2';
import {
  formatClock, progressPercent, matchesQuery, dayPhase, reminderDelayMs, escapeHtml,
} from './logic.js?v=20261222-2';

const esc = escapeHtml;
const store = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key) ?? 'null'); return v ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
};

export const Enhancements = {
  app: null,
  _installPrompt: null,
  _sleepTimer: null,
  _wakeLock: null,
  _reminderTimers: new Map(),

  toast(message, type = 'info') {
    const region = document.getElementById('toastRegion');
    if (!region || !message) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    region.append(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); }, 4200);
  },

  announce(message) {
    const el = document.getElementById('routeAnnouncer');
    if (el) { el.textContent = ''; requestAnimationFrame(() => { el.textContent = message; }); }
  },

  setMeta({ title, description } = {}) {
    if (title) {
      document.title = title;
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
      document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    }
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
      document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `${location.origin}${location.pathname}${location.hash}`;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', location.href);
  },

  async shareCurrent(title) {
    let url = location.href;
    // Share the moment: in the watch view, deep-link to the current second.
    if (this.app?.currentView === 'video') {
      const snap = DubEngine.snapshot();
      if (snap && snap.time > 5) url = `${location.origin}${location.pathname}${location.hash.split('?')[0]}?t=${Math.floor(snap.time)}`;
    }
    try {
      if (navigator.share) { await navigator.share({ title: title || document.title, url }); return; }
      throw new Error('no web share');
    } catch (error) {
      if (error?.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        this.toast(I18n.t('linkCopied'), 'success');
      } catch { this.toast(I18n.t('shareFailed'), 'error'); }
    }
  },

  favorites() { return new Set(store.get(STORAGE_KEYS.favorites, [])); },
  toggleFavorite(id) {
    const favs = this.favorites();
    const added = !favs.has(id);
    if (added) favs.add(id); else favs.delete(id);
    store.set(STORAGE_KEYS.favorites, [...favs]);
    this._decorateCards();
    this._applySearch();
    return added;
  },

  progressMap() { return store.get(STORAGE_KEYS.progress, {}); },
  saveProgress(seriesId, episodeId) {
    const snap = DubEngine.snapshot();
    if (!snap || snap.duration < 30 || snap.time < 5) return;
    const map = this.progressMap();
    map[`${seriesId}/${episodeId}`] = {
      seriesId, episodeId, time: snap.time, duration: snap.duration, at: Date.now(),
    };
    store.set(STORAGE_KEYS.progress, map);
  },

  init(app) {
    this.app = app;
    const steps = [
      () => this._scrollChrome(), () => this._offline(), () => this._dayPhase(),
      () => this._libraryTools(), () => this._watchTools(), () => this._broadcastTools(),
      () => this._controlsToggles(),
      () => this._commentForm(), () => this._langMenuKeys(), () => this._dubKeys(),
      () => this._dialogs(), () => this._keyboard(), () => this._pwa(),
      () => this._breadcrumb(), () => this._restoreReminders(),
    ];
    for (const step of steps) { try { step(); } catch (e) { console.error('Enhancement failed', e); } }
  },

  refresh() {
    try { this._renderContinue(); this._decorateCards(); this._applySearch(); } catch {}
    document.querySelectorAll('[data-enh-i18n]').forEach((el) => {
      el.textContent = I18n.t(el.dataset.enhI18n);
    });
    document.querySelectorAll('[data-enh-aria]').forEach((el) => {
      el.setAttribute('aria-label', I18n.t(el.dataset.enhAria));
      el.title = I18n.t(el.dataset.enhAria);
    });
    const search = document.getElementById('librarySearch');
    if (search) { search.placeholder = I18n.t('searchPlaceholder'); search.setAttribute('aria-label', I18n.t('searchLabel')); }
    this._syncSleepLabels();
    this._syncControlsToggles();
  },

  // --- chrome: scroll progress, back-to-top, header state ---
  _scrollChrome() {
    const bar = document.getElementById('scrollProgress');
    const top = document.getElementById('backToTop');
    const header = document.querySelector('.site-header');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const ratio = max > 0 ? Math.min(1, scrollY / max) : 0;
      if (bar) { bar.style.transform = `scaleX(${ratio})`; bar.setAttribute('aria-valuenow', String(Math.round(ratio * 100))); }
      top?.classList.toggle('show', scrollY > 700);
      header?.classList.toggle('is-scrolled', scrollY > 12);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top?.addEventListener('click', () => scrollTo({
      top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }));
  },

  _offline() {
    const banner = document.getElementById('offlineBanner');
    const sync = () => banner?.classList.toggle('hidden', navigator.onLine);
    addEventListener('offline', () => { sync(); this.toast(I18n.t('offlineNow'), 'error'); });
    addEventListener('online', () => { sync(); this.toast(I18n.t('onlineNow'), 'success'); });
    sync();
  },

  _dayPhase() {
    const apply = () => { document.body.dataset.dayphase = dayPhase(new Date().getHours()); };
    apply();
    setInterval(apply, 15 * 60_000);
  },

  _breadcrumb() {
    const text = document.getElementById('breadcrumbText');
    if (!text) return;
    text.classList.add('breadcrumb-link');
    text.setAttribute('role', 'button');
    text.tabIndex = 0;
    const go = () => {
      if (this.app.currentView === 'video') this.app.goHome();
      else this.app.renderHome();
    };
    text.addEventListener('click', go);
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  },

  // --- library: search, favorites filter, continue row, card decoration ---
  _libraryTools() {
    const grid = document.getElementById('libraryGrid');
    if (!grid || document.getElementById('libraryTools')) return;
    const tools = document.createElement('div');
    tools.id = 'libraryTools';
    tools.className = 'library-tools';
    tools.innerHTML = `
      <label class="library-search">${ICONS.search}
        <input id="librarySearch" type="search" autocomplete="off" spellcheck="false">
      </label>
      <button type="button" id="favoritesOnly" class="tool-chip" aria-pressed="false">
        ${ICONS.heart}<span data-enh-i18n="favoritesOnly"></span>
      </button>
      <p id="libraryNoResults" class="library-no-results hidden" role="status"></p>`;
    const cont = document.createElement('section');
    cont.id = 'continueRow';
    cont.className = 'continue-row hidden';
    grid.before(tools);
    (document.querySelector('.library-header') ?? grid).before(cont);
    tools.querySelector('#librarySearch').addEventListener('input', () => this._applySearch());
    tools.querySelector('#favoritesOnly').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
      btn.classList.toggle('is-on');
      this._applySearch();
    });
    new MutationObserver(() => { this._decorateCards(); this._applySearch(); })
      .observe(grid, { childList: true });
    this._renderContinue();
    this.refresh();
  },

  _applySearch() {
    const grid = document.getElementById('libraryGrid');
    if (!grid) return;
    const query = document.getElementById('librarySearch')?.value ?? '';
    const favOnly = document.getElementById('favoritesOnly')?.getAttribute('aria-pressed') === 'true';
    const favs = this.favorites();
    let visible = 0;
    grid.querySelectorAll('.library-item').forEach((card) => {
      const id = card.dataset.episode || card.dataset.series || '';
      const okQuery = matchesQuery(card.dataset.search || card.textContent, query);
      const okFav = !favOnly || favs.has(id) || [...favs].some((f) => f.endsWith(`/${id}`) || f.startsWith(`${id}/`));
      card.classList.toggle('hidden', !(okQuery && okFav));
      if (okQuery && okFav) visible += 1;
    });
    const empty = document.getElementById('libraryNoResults');
    if (empty) {
      empty.textContent = I18n.t('noResults');
      empty.classList.toggle('hidden', visible > 0 || !grid.children.length);
    }
  },

  _decorateCards() {
    const grid = document.getElementById('libraryGrid');
    if (!grid) return;
    const favs = this.favorites();
    const progress = this.progressMap();
    grid.querySelectorAll('.library-item[data-episode]').forEach((card) => {
      const epId = card.dataset.episode;
      const seriesId = this.app.currentSeries?.id ?? '';
      const key = `${seriesId}/${epId}`;
      let fav = card.querySelector('.card-fav');
      if (!fav) {
        fav = document.createElement('span');
        fav.className = 'card-fav';
        fav.setAttribute('role', 'button');
        fav.tabIndex = 0;
        fav.innerHTML = ICONS.heart;
        const toggle = (e) => {
          e.stopPropagation(); e.preventDefault();
          const added = this.toggleFavorite(key);
          this.toast(I18n.t(added ? 'favoriteAdd' : 'favoriteRemove'), 'success');
        };
        fav.addEventListener('click', toggle);
        fav.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') toggle(e); });
        card.querySelector('.item-cover')?.append(fav);
      }
      const isFav = favs.has(key);
      fav.classList.toggle('is-fav', isFav);
      fav.setAttribute('aria-label', I18n.t(isFav ? 'favoriteRemove' : 'favoriteAdd'));
      fav.setAttribute('aria-pressed', String(isFav));
      const saved = progress[key];
      let bar = card.querySelector('.card-progress');
      if (saved && saved.duration > 0 && saved.time > 10) {
        if (!bar) {
          bar = document.createElement('span');
          bar.className = 'card-progress';
          bar.innerHTML = '<span></span>';
          card.querySelector('.item-cover')?.append(bar);
        }
        bar.firstElementChild.style.width = `${progressPercent(saved.time, saved.duration)}%`;
        bar.setAttribute('aria-label', I18n.t('watchProgressLabel'));
      } else bar?.remove();
    });
  },

  _renderContinue() {
    const row = document.getElementById('continueRow');
    if (!row) return;
    const entries = Object.values(this.progressMap())
      .filter((e) => e.time > 10 && e.duration > 0 && e.time < e.duration - 15)
      .sort((a, b) => b.at - a.at).slice(0, 3);
    if (!entries.length || this.app.currentView !== 'home') { row.classList.add('hidden'); row.innerHTML = ''; return; }
    row.classList.remove('hidden');
    row.innerHTML = `<h2>${ICONS.timer}<span>${esc(I18n.t('continueWatching'))}</span></h2>`
      + entries.map((e) => {
        const series = this.app.library.series.find((s) => s.id === e.seriesId);
        const ep = series?.episodes.find((x) => x.id === e.episodeId);
        if (!ep) return '';
        return `<button type="button" class="continue-card" data-continue="${esc(e.seriesId)}/${esc(e.episodeId)}">
          <img src="${esc(ep.cover)}" alt="" loading="lazy" decoding="async" width="320" height="180">
          <span class="continue-meta"><strong>${esc(I18n.t(ep.titleKey))}</strong>
          <small>${esc(I18n.t('resumeFrom', { time: formatClock(e.time) }))}</small>
          <span class="card-progress static"><span style="width:${progressPercent(e.time, e.duration)}%"></span></span></span>
        </button>`;
      }).join('');
    row.querySelectorAll('[data-continue]').forEach((btn) => btn.addEventListener('click', () => {
      const [seriesId, episodeId] = btn.dataset.continue.split('/');
      sessionStorage.setItem('darnafull_resume', '1');
      this.app.currentSeries = this.app.library.series.find((s) => s.id === seriesId) ?? null;
      this.app.playEpisode(episodeId);
    }));
  },

  // --- watch tools ---
  _toolButton(icon, key, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tool-btn';
    btn.innerHTML = `${icon}<span data-enh-i18n="${key}"></span>`;
    btn.dataset.enhAria = key;
    btn.addEventListener('click', onClick);
    return btn;
  },

  _sleepSelect(scope) {
    const wrap = document.createElement('label');
    wrap.className = 'tool-select';
    wrap.innerHTML = `${ICONS.moon}<span data-enh-i18n="sleepTimer"></span>
      <select data-sleep="${scope}" aria-label="Sleep timer">
        <option value="0"></option><option value="15">15</option>
        <option value="30">30</option><option value="60">60</option>
      </select>`;
    wrap.querySelector('select').addEventListener('change', (e) => {
      this.setSleepTimer(Number(e.target.value), scope);
    });
    return wrap;
  },
  _syncSleepLabels() {
    document.querySelectorAll('[data-sleep]').forEach((sel) => {
      sel.options[0].textContent = I18n.t('sleepOff');
      for (let i = 1; i < sel.options.length; i++) {
        sel.options[i].textContent = `${sel.options[i].value} ${I18n.t('minutesUnit')}`;
      }
      sel.setAttribute('aria-label', I18n.t('sleepTimer'));
    });
  },
  setSleepTimer(minutes, scope) {
    clearTimeout(this._sleepTimer);
    this._sleepTimer = null;
    if (!minutes) return;
    this.toast(I18n.t('sleepSet', { count: minutes }), 'success');
    clearTimeout(this._sleepWarn);
    if (minutes > 1) this._sleepWarn = setTimeout(
      () => this.toast(I18n.t('sleepWarn')), (minutes - 1) * 60_000);
    this._sleepTimer = setTimeout(async () => {
      this.toast(I18n.t('sleepDone'));
      if (scope === 'broadcast') {
        const { Broadcast } = await import('./broadcast.js?v=20261222-2');
        if (Broadcast.active && !Broadcast.pausedByUser) Broadcast._togglePause();
      } else DubEngine.pauseMain();
      document.querySelectorAll('[data-sleep]').forEach((s) => { s.value = '0'; });
    }, minutes * 60_000);
  },

  _wakeButton() {
    return this._toolButton(ICONS.spark, 'wakeLock', async (e) => {
      try {
        if (this._wakeLock) {
          await this._wakeLock.release(); this._wakeLock = null;
          e.currentTarget.classList.remove('is-on');
          this.toast(I18n.t('wakeLockOff'));
        } else if ('wakeLock' in navigator) {
          this._wakeLock = await navigator.wakeLock.request('screen');
          e.currentTarget.classList.add('is-on');
          this.toast(I18n.t('wakeLockOn'), 'success');
          this._wakeLock.addEventListener('release', () => { this._wakeLock = null; });
        }
      } catch { this.toast(I18n.t('wakeLockOff'), 'error'); }
    });
  },

  _watchTools() {
    const info = document.querySelector('.video-info');
    if (!info || document.getElementById('watchTools')) return;
    const bar = document.createElement('div');
    bar.id = 'watchTools';
    bar.className = 'view-tools';
    bar.append(
      this._toolButton(ICONS.share, 'share', () => this.shareCurrent(document.title)),
      this._toolButton(ICONS.heart, 'favorite', (e) => {
        if (!this.app.currentSeries || !this.app.currentEpisode) return;
        const added = this.toggleFavorite(`${this.app.currentSeries.id}/${this.app.currentEpisode.id}`);
        e.currentTarget.classList.toggle('is-on', added);
        this.toast(I18n.t(added ? 'favoriteAdd' : 'favoriteRemove'), 'success');
      }),
      this._toolButton(ICONS.theater, 'theaterMode', (e) => {
        const on = document.body.classList.toggle('theater-mode');
        e.currentTarget.classList.toggle('is-on', on);
        e.currentTarget.querySelector('[data-enh-i18n]').textContent =
          I18n.t(on ? 'exitTheater' : 'theaterMode');
      }),
      this._toolButton(ICONS.moon, 'cinemaMode', (e) => {
        const on = document.body.classList.toggle('cinema-mode');
        e.currentTarget.classList.toggle('is-on', on);
      }),
      this._toolButton(ICONS.play, 'skipIntro', () => {
        const snap = DubEngine.snapshot();
        if (snap) DubEngine.seekMain(snap.time + 85);
      }),
      this._wakeButton(),
      this._sleepSelect('watch'),
    );
    const speed = document.createElement('label');
    speed.className = 'tool-select';
    speed.innerHTML = `${ICONS.gauge}<span data-enh-i18n="playbackSpeed"></span>
      <select id="speedSelect"><option>0.75</option><option selected>1</option>
      <option>1.25</option><option>1.5</option></select>`;
    speed.querySelector('select').addEventListener('change', (e) => DubEngine.setRate(Number(e.target.value)));
    bar.append(speed);
    info.after(bar);
    // Dub offset readout + reset, inside the control panel.
    const panel = document.getElementById('controlPanel');
    if (panel && !document.getElementById('dubOffsetBox')) {
      const box = document.createElement('div');
      box.id = 'dubOffsetBox';
      box.className = 'dub-offset-box hidden';
      box.innerHTML = `<span data-enh-i18n="dubOffset"></span>
        <output id="dubOffsetValue" dir="ltr">0.0s</output>
        <button type="button" id="dubOffsetReset" class="tool-chip" data-enh-i18n="resetOffset"></button>`;
      panel.append(box);
      box.querySelector('#dubOffsetReset').addEventListener('click', () => {
        DubEngine.resetOffset(); this.syncDubOffset();
      });
    }
  },

  syncDubOffset() {
    const box = document.getElementById('dubOffsetBox');
    const out = document.getElementById('dubOffsetValue');
    if (!box || !out) return;
    const offset = DubEngine.state.manualOffset;
    out.textContent = `${offset > 0 ? '+' : ''}${offset.toFixed(1)}s`;
    box.classList.toggle('hidden', !this.app?.dubEnabled);
  },

  // --- broadcast tools ---
  _broadcastTools() {
    const stage = document.querySelector('.broadcast-stage');
    if (!stage || document.getElementById('broadcastTools')) return;
    const bar = document.createElement('div');
    bar.id = 'broadcastTools';
    bar.className = 'view-tools';
    const crtBtn = this._toolButton(ICONS.tvRetro, 'crtLabel', (e) => {
      const frame = document.getElementById('broadcastFrame');
      const on = frame?.classList.toggle('crt-mode');
      localStorage.setItem(STORAGE_KEYS.crt, on ? '1' : '0');
      e.currentTarget.classList.toggle('is-on', Boolean(on));
      e.currentTarget.setAttribute('aria-pressed', String(Boolean(on)));
    });
    if (localStorage.getItem(STORAGE_KEYS.crt) === '1') {
      document.getElementById('broadcastFrame')?.classList.add('crt-mode');
      crtBtn.classList.add('is-on'); crtBtn.setAttribute('aria-pressed', 'true');
    }
    const staticBtn = this._toolButton(ICONS.spark, 'staticLabel', (e) => {
      const on = localStorage.getItem(STORAGE_KEYS.staticFx) !== '0';
      localStorage.setItem(STORAGE_KEYS.staticFx, on ? '0' : '1');
      e.currentTarget.classList.toggle('is-on', !on);
      e.currentTarget.setAttribute('aria-pressed', String(!on));
    });
    const staticOn = localStorage.getItem(STORAGE_KEYS.staticFx) !== '0';
    staticBtn.classList.toggle('is-on', staticOn);
    staticBtn.setAttribute('aria-pressed', String(staticOn));
    bar.append(
      this._toolButton(ICONS.share, 'share', () => this.shareCurrent(document.title)),
      this._toolButton(ICONS.pip, 'pipLabel', async () => {
        const { Broadcast } = await import('./broadcast.js?v=20261222-2');
        Broadcast.togglePip();
      }),
      crtBtn, staticBtn,
      this._toolButton(ICONS.play, 'channelUp', () => this.surfChannel(1)),
      this._toolButton(ICONS.play, 'channelDown', () => this.surfChannel(-1)),
      this._toolButton(ICONS.copy, 'copySchedule', () => this._copySchedule()),
      this._wakeButton(),
      this._sleepSelect('broadcast'),
    );
    stage.after(bar);
    // Reminder requests come from guide buttons.
    import('./broadcast.js?v=20261222-2').then(({ Broadcast }) => {
      Broadcast.onRemindRequest = (startMs, title) => this.setReminder(startMs, title);
    }).catch(() => {});
  },


  // --- hidden secondary controls behind one toggle per view ---
  // Essential controls stay visible (join overlay, broadcast play/pause +
  // live badge, dub toggle + dub version selection). Everything secondary
  // (toolbars, mute/volume/fullscreen, dub fine-tuning, guide reminders)
  // is hidden by default and revealed by a single «التحكم» button whose
  // open/closed state is remembered per view.
  _controlsToggles() {
    // Group the broadcast player's secondary controls so CSS can fold them.
    const bar = document.getElementById('broadcastControls');
    if (bar && !bar.querySelector('.broadcast-ctl-secondary')) {
      const sec = document.createElement('span');
      sec.className = 'broadcast-ctl-secondary';
      for (const id of ['broadcastMuteBtn', 'broadcastVolume', 'broadcastFsBtn']) {
        const el = document.getElementById(id);
        if (el) sec.append(el);
      }
      bar.append(sec);
    }
    const setup = (viewId, toolsId, storageKey, toggleId, extraControls) => {
      const view = document.getElementById(viewId);
      const tools = document.getElementById(toolsId);
      if (!view || !tools || document.getElementById(toggleId)) return;
      const wrap = document.createElement('div');
      wrap.className = 'controls-reveal';
      wrap.id = `${toolsId}Wrap`;
      tools.before(wrap);
      wrap.append(tools);
      const row = document.createElement('div');
      row.className = 'controls-toggle-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = toggleId;
      btn.className = 'controls-toggle';
      btn.setAttribute('aria-controls', [wrap.id, ...extraControls].join(' '));
      btn.innerHTML = `${ICONS.sliders}<span data-enh-i18n="controlsToggle">${esc(I18n.t('controlsToggle'))}</span>`
        + '<svg class="icon controls-chevron" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
      row.append(btn);
      wrap.before(row);
      const apply = (open) => {
        view.classList.toggle('controls-open', open);
        view.classList.toggle('controls-collapsed', !open);
        btn.setAttribute('aria-expanded', String(open));
        const label = I18n.t(open ? 'hideControls' : 'showControls');
        btn.setAttribute('aria-label', label);
        btn.title = label;
        wrap.setAttribute('aria-hidden', String(!open));
        if ('inert' in wrap) wrap.inert = !open;
        try { localStorage.setItem(storageKey, open ? '1' : '0'); } catch {}
        if (!open && wrap.contains(document.activeElement)) btn.focus();
      };
      let saved = null;
      try { saved = localStorage.getItem(storageKey); } catch {}
      apply(saved === '1'); // default: hidden
      btn.addEventListener('click', () => apply(!view.classList.contains('controls-open')));
      view.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !view.classList.contains('controls-open')) return;
        const t = e.target;
        const inside = t === btn || wrap.contains(t)
          || t.closest?.('.broadcast-ctl-secondary, .guide-remind, #dubControls, #dubOffsetBox');
        if (inside) { apply(false); btn.focus(); }
      });
    };
    setup('videoView', 'watchTools', STORAGE_KEYS.watchControls,
      'watchControlsToggle', ['dubControls', 'dubOffsetBox']);
    setup('broadcastView', 'broadcastTools', STORAGE_KEYS.broadcastControls,
      'broadcastControlsToggle', ['broadcastControls', 'broadcastGuideList']);
    // Fill tool labels immediately (deep-link entry may not refresh first).
    try { this.refresh(); } catch {}
  },
  _syncControlsToggles() {
    document.querySelectorAll('.controls-toggle').forEach((btn) => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      const label = I18n.t(open ? 'hideControls' : 'showControls');
      btn.setAttribute('aria-label', label);
      btn.title = label;
    });
  },

  async _copySchedule() {
    const rows = [...document.querySelectorAll('#broadcastGuideList .guide-item')]
      .map((li) => `${li.querySelector('.guide-time')?.textContent ?? ''} — ${li.querySelector('.guide-title')?.textContent ?? ''}`);
    try {
      await navigator.clipboard.writeText(`${I18n.t('scheduleToday')} · Darnafull\n${rows.join('\n')}`);
      this.toast(I18n.t('scheduleCopied'), 'success');
    } catch { this.toast(I18n.t('shareFailed'), 'error'); }
  },

  async setReminder(startMs, title) {
    const reminders = store.get(STORAGE_KEYS.reminders, [])
      .filter((r) => r.startMs > Date.now());
    if (!reminders.some((r) => r.startMs === startMs)) reminders.push({ startMs, title });
    store.set(STORAGE_KEYS.reminders, reminders);
    this._armReminder(startMs, title);
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission().catch(() => 'denied');
      this.toast(I18n.t(permission === 'granted' ? 'reminderSet' : 'notificationsBlocked'),
        permission === 'granted' ? 'success' : 'info');
    } else if ('Notification' in window && Notification.permission === 'denied') {
      this.toast(I18n.t('notificationsBlocked'));
    } else this.toast(I18n.t('reminderSet'), 'success');
  },
  _armReminder(startMs, title) {
    clearTimeout(this._reminderTimers.get(startMs));
    const delay = reminderDelayMs(startMs);
    if (delay > 2_147_000_000) return;
    this._reminderTimers.set(startMs, setTimeout(() => {
      this.toast(`${I18n.t('reminderTitle')}: ${title}`, 'success');
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(I18n.t('reminderTitle'), { body: title, icon: 'assets/favicon.svg' }); } catch {}
      }
      store.set(STORAGE_KEYS.reminders,
        store.get(STORAGE_KEYS.reminders, []).filter((r) => r.startMs !== startMs));
    }, delay));
  },
  _restoreReminders() {
    for (const r of store.get(STORAGE_KEYS.reminders, [])) {
      if (r.startMs > Date.now()) this._armReminder(r.startMs, r.title);
    }
  },

  // --- comment form ergonomics ---
  _commentForm() {
    const name = document.getElementById('commentName');
    const text = document.getElementById('commentText');
    const form = document.getElementById('commentForm');
    if (!name || !text || !form) return;
    name.autocomplete = 'name';
    text.spellcheck = true;
    const savedName = localStorage.getItem(STORAGE_KEYS.commentName);
    if (savedName && !name.value.trim()) name.value = savedName;
    const draft = localStorage.getItem(STORAGE_KEYS.commentDraft);
    if (draft && !text.value.trim()) text.value = draft;
    const meta = document.createElement('div');
    meta.className = 'comment-form-meta';
    meta.innerHTML = `<span data-enh-i18n="ctrlEnterHint"></span>
      <span id="draftState" role="status"></span>
      <output id="commentCounter" dir="ltr" aria-label=""></output>`;
    text.after(meta);
    const counter = meta.querySelector('#commentCounter');
    const sync = () => {
      counter.textContent = `${text.value.length}/500`;
      counter.classList.toggle('is-near-limit', text.value.length > 450);
      counter.setAttribute('aria-label', `${I18n.t('commentLength')}: ${text.value.length}/500`);
      text.setAttribute('aria-invalid', String(text.value.length > 500));
    };
    let draftTimer = null;
    text.addEventListener('input', () => {
      sync();
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => {
        if (text.value.trim()) {
          localStorage.setItem(STORAGE_KEYS.commentDraft, text.value);
          meta.querySelector('#draftState').textContent = I18n.t('draftSaved');
        } else localStorage.removeItem(STORAGE_KEYS.commentDraft);
      }, 600);
    });
    name.addEventListener('input', () => localStorage.setItem(STORAGE_KEYS.commentName, name.value));
    text.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); }
    });
    sync();
  },

  _langMenuKeys() {
    const menu = document.getElementById('langMenu');
    const toggle = document.getElementById('langToggle');
    if (!menu || !toggle) return;
    toggle.addEventListener('click', () => {
      if (!menu.classList.contains('hidden')) {
        menu.querySelector('button.active')?.focus() ?? menu.querySelector('button')?.focus();
      }
    });
    menu.addEventListener('keydown', (e) => {
      const items = [...menu.querySelectorAll('button')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
      else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
      else if (e.key === 'End') { e.preventDefault(); items.at(-1)?.focus(); }
    });
  },

  _dubKeys() {
    const wrap = document.getElementById('dubButtons');
    if (!wrap) return;
    wrap.setAttribute('role', 'radiogroup');
    wrap.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      const items = [...wrap.querySelectorAll('.dub-btn')];
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const rtl = document.documentElement.dir === 'rtl';
      const forward = (e.key === 'ArrowDown') || (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight'));
      const next = items[(i + (forward ? 1 : -1) + items.length) % items.length];
      next?.focus(); next?.click();
    });
    new MutationObserver(() => {
      wrap.querySelectorAll('.dub-btn').forEach((b) => {
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(b.classList.contains('active')));
      });
    }).observe(wrap, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  },

  /** Out-of-box: surf the guide like an old TV remote (CH+/CH- + OSD). */
  surfChannel(dir) {
    const items = [...document.querySelectorAll('#broadcastGuideList .guide-item')];
    if (!items.length) return;
    const current = items.findIndex((li) => li.classList.contains('is-live'));
    this._surfIndex = ((this._surfIndex ?? (current >= 0 ? current : 0)) + dir + items.length) % items.length;
    const item = items[this._surfIndex];
    items.forEach((li) => li.classList.toggle('is-surfed', li === item));
    item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const frame = document.getElementById('broadcastFrame');
    if (frame && localStorage.getItem(STORAGE_KEYS.staticFx) !== '0'
      && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame.classList.remove('channel-static'); void frame.offsetWidth;
      frame.classList.add('channel-static');
      setTimeout(() => frame.classList.remove('channel-static'), 480);
    }
    let osd = document.getElementById('channelOsd');
    if (!osd) { osd = document.createElement('div'); osd.id = 'channelOsd'; osd.className = 'channel-osd'; frame?.append(osd); }
    const title = item.querySelector('.guide-title')?.textContent ?? '';
    const time = item.querySelector('.guide-time')?.textContent ?? '';
    osd.textContent = `CH ${String(this._surfIndex + 1).padStart(2, '0')} · ${time} ${title}`;
    osd.classList.add('show');
    clearTimeout(this._osdTimer);
    this._osdTimer = setTimeout(() => osd.classList.remove('show'), 2600);
  },

  // --- dialogs: shortcuts + command palette ---
  _dialogs() {
    if (document.getElementById('shortcutsDialog')) return;
    const shortcuts = document.createElement('dialog');
    shortcuts.id = 'shortcutsDialog';
    shortcuts.className = 'enh-dialog';
    const rows = [
      ['1 / 2 / 3', 'scNav'], ['/', 'scSearch'], ['Ctrl/⌘ + K', 'scCommand'],
      ['?', 'scHelp'], ['D', 'scDub'], ['K', 'scPlayPause'], ['← →', 'scSeek'], ['T / C', 'scTheaterCinema'], ['[ ]', 'scSurf'], ['M', 'scMute'], ['F', 'scFullscreen'], ['Esc', 'scClose'],
    ];
    shortcuts.innerHTML = `<div class="enh-dialog-head"><h2 data-enh-i18n="shortcutsTitle"></h2>
      <button type="button" class="tool-btn icon-only" data-close aria-label="Close">${ICONS.close}</button></div>
      <p class="enh-dialog-hint" data-enh-i18n="shortcutsHint"></p>
      <dl class="shortcut-list">${rows.map(([k, label]) =>
        `<div><dt><kbd dir="ltr">${esc(k)}</kbd></dt><dd data-enh-i18n="${label}"></dd></div>`).join('')}</dl>`;
    const palette = document.createElement('dialog');
    palette.id = 'commandDialog';
    palette.className = 'enh-dialog command-dialog';
    palette.innerHTML = `<div class="enh-dialog-head"><h2 data-enh-i18n="commandTitle"></h2>
      <button type="button" class="tool-btn icon-only" data-close aria-label="Close">${ICONS.close}</button></div>
      <input id="commandInput" type="search" autocomplete="off">
      <ul id="commandList" class="command-list" role="listbox"></ul>`;
    document.body.append(shortcuts, palette);
    for (const dlg of [shortcuts, palette]) {
      dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    }
    document.getElementById('shortcutsBtn')?.addEventListener('click', () => this.openShortcuts());
    const input = palette.querySelector('#commandInput');
    input.addEventListener('input', () => this._renderCommands(input.value));
    input.addEventListener('keydown', (e) => {
      const items = [...palette.querySelectorAll('.command-item')];
      const i = items.findIndex((el) => el.classList.contains('is-selected'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
        items.forEach((el) => el.classList.toggle('is-selected', el === next));
        next?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { e.preventDefault(); items[i >= 0 ? i : 0]?.click(); }
    });
  },

  _commands() {
    const app = this.app;
    const cmds = [
      { label: I18n.t('navHome'), run: () => app.renderHome() },
      { label: I18n.t('navSeries'), run: () => app.goLibrary() },
      { label: I18n.t('navBroadcast'), run: () => app.goBroadcast() },
      { label: I18n.t('share'), run: () => this.shareCurrent(document.title) },
      { label: I18n.t('shortcutsTitle'), run: () => this.openShortcuts() },
      { label: I18n.t('favoritesOnly'), run: () => { app.renderHome(); setTimeout(() => document.getElementById('favoritesOnly')?.click(), 80); } },
      { label: I18n.t('continueWatching'), run: () => app.renderHome() },
      { label: I18n.t('crtLabel'), run: () => { app.goBroadcast(); setTimeout(() => document.querySelector('#broadcastTools .tool-btn.is-on, #broadcastTools .tool-btn') && [...document.querySelectorAll('#broadcastTools .tool-btn')].find((b) => b.textContent.includes(I18n.t('crtLabel')))?.click(), 120); } },
      { label: I18n.t('copySchedule'), run: () => { app.goBroadcast(); setTimeout(() => this._copySchedule(), 150); } },
      { label: I18n.t('pipLabel'), run: () => { app.goBroadcast(); setTimeout(async () => { const { Broadcast } = await import('./broadcast.js?v=20261222-2'); Broadcast.togglePip(); }, 150); } },
      { label: I18n.t('theaterMode'), run: () => document.body.classList.toggle('theater-mode') },
      { label: I18n.t('cinemaMode'), run: () => document.body.classList.toggle('cinema-mode') },
    ];
    for (const series of app.library.series) {
      cmds.push({ label: `${I18n.t(series.titleKey)} — ${I18n.t('viewEpisodes')}`,
        run: () => app.viewSeries(series.id) });
      for (const ep of series.episodes) {
        cmds.push({ label: `${I18n.t(ep.titleKey)} — ${I18n.t('watchNow')}`,
          run: () => { app.currentSeries = series; app.playEpisode(ep.id); } });
      }
    }
    return cmds;
  },
  _renderCommands(query = '') {
    const list = document.getElementById('commandList');
    if (!list) return;
    const matches = this._commands().filter((c) => matchesQuery(c.label, query));
    list.innerHTML = matches.length
      ? matches.map((c, i) => `<li><button type="button" class="command-item${i === 0 ? ' is-selected' : ''}" role="option">${esc(c.label)}</button></li>`).join('')
      : `<li class="command-empty">${esc(I18n.t('commandEmpty'))}</li>`;
    list.querySelectorAll('.command-item').forEach((btn, i) => btn.addEventListener('click', () => {
      document.getElementById('commandDialog')?.close();
      matches[i].run();
    }));
  },
  openShortcuts() {
    this.refresh();
    const dlg = document.getElementById('shortcutsDialog');
    if (dlg && !dlg.open) dlg.showModal();
  },
  openPalette() {
    this.refresh();
    const dlg = document.getElementById('commandDialog');
    const input = document.getElementById('commandInput');
    if (input) { input.value = ''; input.placeholder = I18n.t('commandPlaceholder'); }
    this._renderCommands('');
    if (dlg && !dlg.open) dlg.showModal();
    input?.focus();
  },

  _keyboard() {
    document.addEventListener('keydown', async (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? '')
        || document.activeElement?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLocaleLowerCase() === 'k') {
        e.preventDefault(); this.openPalette(); return;
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      const view = this.app.currentView;
      if (e.key === '?') { e.preventDefault(); this.openShortcuts(); }
      else if (e.key === '1') this.app.renderHome();
      else if (e.key === '2') this.app.goLibrary();
      else if (e.key === '3') this.app.goBroadcast();
      else if (e.key === '/') {
        e.preventDefault();
        if (view !== 'home' && view !== 'series') this.app.renderHome();
        setTimeout(() => document.getElementById('librarySearch')?.focus(), 60);
      } else if ((e.key === 'd' || e.key === 'D') && view === 'video') this.app.toggleDub();
      else if ((e.key === 'k' || e.key === 'K') && view === 'video') {
        const snap = DubEngine.snapshot();
        if (snap?.state === 1) DubEngine.pauseMain(); else DubEngine.playMain?.();
      } else if (e.key === 'ArrowRight' && view === 'video') {
        const snap = DubEngine.snapshot(); if (snap) DubEngine.seekMain(snap.time + (document.dir === 'rtl' ? -10 : 10));
      } else if (e.key === 'ArrowLeft' && view === 'video') {
        const snap = DubEngine.snapshot(); if (snap) DubEngine.seekMain(snap.time + (document.dir === 'rtl' ? 10 : -10));
      } else if ((e.key === 't' || e.key === 'T') && view === 'video') document.body.classList.toggle('theater-mode');
      else if ((e.key === 'c' || e.key === 'C') && view === 'video') document.body.classList.toggle('cinema-mode');
      else if ((e.key === ']' || e.key === '[') && view === 'broadcast') this.surfChannel(e.key === ']' ? 1 : -1);
      else if ((e.key === 'm' || e.key === 'M') && view === 'broadcast') {
        document.getElementById('broadcastMuteBtn')?.click();
      } else if ((e.key === 'f' || e.key === 'F') && view === 'broadcast') {
        document.getElementById('broadcastFsBtn')?.click();
      } else if (e.key === 'Escape') {
        document.body.classList.remove('cinema-mode');
      }
    });
  },

  // --- PWA: service worker + install prompt ---
  _pwa() {
    addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this._installPrompt = e;
      document.getElementById('installAppBtn')?.classList.remove('hidden');
    });
    document.getElementById('installAppBtn')?.addEventListener('click', async () => {
      if (!this._installPrompt) return;
      await this._installPrompt.prompt();
      this._installPrompt = null;
      document.getElementById('installAppBtn')?.classList.add('hidden');
    });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              this.toast(I18n.t('updateAvailable'), 'success');
            }
          });
        });
      }).catch((e) => console.error('SW registration failed', e));
    }
  },
};

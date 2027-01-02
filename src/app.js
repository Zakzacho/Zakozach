import { CONFIG, STORAGE_KEYS } from './core/config.js';
import { LIBRARY } from './data/catalogue.js';
import { I18n } from './data/i18n.js';
import { ICONS, injectIconSprite } from './ui/icons.js';
import { Utils } from './core/utils.js';
import { Enhancements } from './features/enhancements.js';
import { SpatialNav } from './features/spatial-nav.js';
import { parseRoute, buildRoute, formatClock, subtitleStatusKey } from './core/logic.js';
// Route features (watch, broadcast, modal) load lazily so the home
// route stays light and a stale-cache/network failure in any of them
// can never kill navigation (a static import failure would prevent
// this whole module from running).
let Broadcast = null;
let broadcastLoad = null;
function loadBroadcast() {
  // A failed load must not poison the feature until reload: clear the
  // cached promise so the next attempt retries.
  broadcastLoad ??= import('./features/broadcast.js')
    .then((m) => { Broadcast = m.Broadcast; return Broadcast; })
    .catch((error) => {
      console.error('Broadcast module failed to load', error);
      broadcastLoad = null; return null;
    });
  return broadcastLoad;
}
let watchLoad = null;
function loadWatch() {
  watchLoad ??= import('./features/watch.js').catch((error) => {
    console.error('Watch module failed to load', error);
    watchLoad = null; return null;
  });
  return watchLoad;
}
async function showModal(kind) {
  try {
    const { Modal } = await import('./ui/modal.js');
    if (kind === 'privacy') Modal.showPrivacy(); else Modal.showTerms();
  } catch (error) { console.error('Modal module failed to load', error); }
}

const esc = Utils.escapeHtml;
// Episodes beyond the first carry no bespoke title keys: their title
// is the numbered template and their description the segment range.
// Arabic UI never falls back to a Latin title: a missing ar text
// yields '' so callers use the Arabic numbered template instead.
const localText = (value) => typeof value === 'object' && value
  ? (value[I18n.language]
    ?? (I18n.language === 'ar' ? '' : value.en ?? Object.values(value)[0] ?? ''))
  : (value ?? '');
export const epTitle = (ep) => ep.titleKey
  ? I18n.t(ep.titleKey)
  : (localText(ep.title) || I18n.t('episodeTitle', { n: String(ep.n).padStart(2, '0') }));
// Segment ranges are wrapped in a bidi isolate (LRI…PDI) so
// "4 + 5 + 6" keeps its logical order inside RTL Arabic text
// instead of rendering reversed as "6 + 5 + 4".
export const epDesc = (ep) => ep.descriptionKey
  ? I18n.t(ep.descriptionKey)
  : (localText(ep.description)
    || (ep.segments ? I18n.t('episodeSegments', { range: `\u2066${ep.segments.join(' + ')}\u2069` })
      : ep.seasonLabel ? localText(ep.seasonLabel)
      : ep.season ? I18n.t('seasonLabel', { n: ep.season }) : ''));

export const App = {
  library: LIBRARY,
  currentView: 'home',
  _routing: false,
  _progressTimer: null,
  currentSeries: null,
  currentEpisode: null,
  dubEnabled: false,
  lastDubMode: localStorage.getItem(STORAGE_KEYS.lastDub) || 'arabic',
  dubSelectorVisible: false,
  dubEngine: null,
  _statusMode: 'japanese',
  _subtitleState: 'none',
  comments: null,
  _watchReady: false,
  _playToken: 0,

  async init() {
    // Navigation first, and every optional step guarded: one failing
    // feature must never leave the nav buttons dead.
    this._bindStaticControls();
    try { injectIconSprite(); } catch (e) { console.error('Icon sprite failed', e); }
    try { await I18n.init(); } catch (e) { console.error('I18n init failed', e); }
    try { this._syncLanguageMenu(); } catch (e) { console.error('Language menu sync failed', e); }
    try { Enhancements.init(this); } catch (e) { console.error('Enhancements init failed', e); }
    try { SpatialNav.init(this); } catch (e) { console.error('SpatialNav init failed', e); }
    addEventListener('hashchange', () => {
      if (!this._routing) this._applyRoute(parseRoute(location.hash));
    });
    try { this._restoreState(); }
    catch (e) { console.error('State restore failed', e); this.renderHome(); }
    // Warm route chunks when the browser is idle (never on data-saver),
    // so first navigation feels instant without taxing first paint.
    const warm = () => { loadWatch(); loadBroadcast(); Enhancements.loadBroadcastUI(); };
    if (!navigator.connection?.saveData) {
      if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 8000 });
      else setTimeout(warm, 6000);
    }
  },

  _bindStaticControls() {
    document.querySelectorAll('[data-action="home"]').forEach((el) =>
      el.addEventListener('click', () => this.renderHome()));
    document.querySelector('[data-action="library"]')
      ?.addEventListener('click', () => this.goLibrary());
    const broadcastNav = document.querySelector('[data-action="broadcast"]');
    broadcastNav?.addEventListener('click', () => this.goBroadcast());
    broadcastNav?.addEventListener('pointerenter', () => { loadBroadcast(); Enhancements.loadBroadcastUI(); }, { once: true });
    document.querySelector('[data-action="back"]')
      ?.addEventListener('click', () => this.goHome());
    document.querySelector('[data-action="privacy"]')
      ?.addEventListener('click', (e) => { e.preventDefault(); showModal('privacy'); });
    document.querySelector('[data-action="terms"]')
      ?.addEventListener('click', (e) => { e.preventDefault(); showModal('terms'); });
    // Cover fallback: dropping srcset lets the fallback src actually load.
    document.addEventListener('error', (e) => {
      const img = e.target;
      if (img instanceof HTMLImageElement && img.dataset.fallback && !img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.src = img.dataset.fallback;
      }
    }, true);
    this._setupLanguageToggle();
    this._setupDubToggle();
  },

  _applyRoute(route) {
    if (route.view === 'broadcast') { this.goBroadcast(); return true; }
    if (route.view === 'series') {
      const series = LIBRARY.series.find((x) => x.id === route.seriesId);
      if (series) { this.viewSeries(series.id); return true; }
    }
    if (route.view === 'video') {
      const series = LIBRARY.series.find((x) => x.id === route.seriesId);
      const ep = series?.episodes.find((x) => x.id === route.episodeId);
      if (series && (ep || series.seasons)) { if (route.time > 0) sessionStorage.setItem('darnafull_seek', String(route.time)); this.currentSeries = series; this.playEpisode(route.episodeId); return true; }
    }
    this.renderHome();
    return true;
  },

  _setRoute(route) {
    const hash = buildRoute(route);
    if (location.hash === hash) return;
    this._routing = true;
    location.hash = hash;
    setTimeout(() => { this._routing = false; }, 0);
  },

  _restoreState() {
    if (location.hash && location.hash !== '#/') { this._applyRoute(parseRoute(location.hash)); return; }
    try {
      const state = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.lastView) || 'null');
      if (state?.view === 'video') {
        this.currentSeries = LIBRARY.series.find((s) => s.id === state.seriesId) ?? null;
        if (this.currentSeries) { this.playEpisode(state.episodeId); return; }
      } else if (state?.view === 'broadcast') {
        this.goBroadcast();
        return;
      } else if (state?.view === 'series') {
        this.viewSeries(state.seriesId);
        return;
      }
    } catch { /* corrupted state falls through to home */ }
    this.renderHome();
  },

  _setupLanguageToggle() {
    const toggle = document.getElementById('langToggle');
    const menu = document.getElementById('langMenu');
    if (!toggle || !menu) return;
    const setOpen = (open) => {
      menu.classList.toggle('hidden', !open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) setOpen(false);
    });
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); }
    });
    menu.querySelectorAll('button[data-lang]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        setOpen(false);
        await I18n.changeLanguage(btn.dataset.lang, () => this._refreshTexts());
        this._syncLanguageMenu();
      });
    });
  },

  _syncLanguageMenu() {
    document.querySelectorAll('#langMenu button[data-lang]').forEach((btn) => {
      const active = btn.dataset.lang === I18n.language;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  },

  /**
   * Language change refreshes text only. In the watch view the player,
   * playback position and dub mode are deliberately left untouched.
   */
  _refreshTexts() {
    if (this.currentView === 'home') this.renderHome(false);
    else if (this.currentView === 'series' && this.currentSeries) this.viewSeries(this.currentSeries.id, false);
    else if (this.currentView === 'series') { this.renderHome(false); this.currentView = 'series'; this._setView('series'); }
    else if (this.currentView === 'broadcast') {
      const breadcrumb = document.getElementById('breadcrumbText');
      if (breadcrumb) { breadcrumb.dataset.i18n = 'navBroadcast'; }
      Broadcast?.refreshLanguage();
    }
    else if (this.currentView === 'video' && this.currentEpisode) {
      this._setWatchTexts();
      this._setupDubButtons(this.dubEngine?.state.currentMode ?? 'japanese');
      this._updateDubToggleUi();
        this.comments?.refreshLanguage();
    }
    I18n.translatePage();
    Enhancements.refresh();
    this._syncMeta();
  },

  _setupDubToggle() {
    const btn = document.getElementById('dubToggle');
    if (!btn) return;
    let longPressTimer = null;
    let longPressed = false;
    let pointerHandled = false;

    const clearTimer = () => { if (longPressTimer) clearTimeout(longPressTimer); longPressTimer = null; };
    btn.addEventListener('pointerdown', (e) => {
      if (this.currentView !== 'video' || e.button > 0) return;
      longPressed = false;
      pointerHandled = false;
      clearTimer();
      longPressTimer = setTimeout(() => {
        longPressed = true;
        this.toggleDubSelector();
      }, CONFIG.LONG_PRESS_DURATION_MS);
    });
    btn.addEventListener('pointerup', () => {
      clearTimer();
      if (this.currentView !== 'video') return;
      pointerHandled = true;
      if (!longPressed) this.toggleDub();
    });
    btn.addEventListener('pointercancel', clearTimer);
    btn.addEventListener('pointerleave', clearTimer);
    // Keyboard activation: handle Enter/Space explicitly so the toggle
    // works regardless of how the browser synthesizes click events.
    let keyboardHandledAt = 0;
    btn.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && this.currentView === 'video') {
        e.preventDefault();
        keyboardHandledAt = Date.now();
        this.toggleDub();
      }
    });
    btn.addEventListener('click', (e) => {
      if (e.detail === 0 && this.currentView === 'video' && !pointerHandled
          && Date.now() - keyboardHandledAt > 300) {
        // Assistive-tech click without pointer or key events.
        this.toggleDub();
      }
      pointerHandled = false;
    });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  toggleDub() {
    Utils.playHaptic();
    this.selectDubVersion(this.dubEnabled ? 'japanese' : (this.lastDubMode === 'japanese' ? 'arabic' : this.lastDubMode));
  },

  toggleDubSelector() {
    const selector = document.getElementById('dubSelector');
    if (!selector) return;
    this.dubSelectorVisible = !this.dubSelectorVisible;
    selector.style.display = this.dubSelectorVisible ? '' : 'none';
    document.getElementById('dubToggle')
      ?.setAttribute('aria-expanded', String(this.dubSelectorVisible));
    if (this.dubSelectorVisible) selector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },

  _setView(view) {
    document.body.dataset.view = view;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const active = link.dataset.nav === (view === 'home' ? 'home' : view === 'broadcast' ? 'broadcast' : 'series');
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  },

  _syncMeta() {
    const titles = {
      home: `Darnafull — ${I18n.t('library')}`,
      series: this.currentSeries ? `${I18n.t(this.currentSeries.titleKey)} — Darnafull` : 'Darnafull',
      video: this.currentEpisode ? `${epTitle(this.currentEpisode)} — Darnafull` : 'Darnafull',
      broadcast: `${I18n.t('broadcastChannel')} — ${I18n.t('liveBadge')}`,
    };
    Enhancements.setMeta({ title: titles[this.currentView] ?? 'Darnafull',
      description: I18n.t('metaDescription') });
    const announceKeys = { home: 'announceHome', series: 'announceSeries',
      broadcast: 'announceBroadcast', video: 'announceWatch' };
    Enhancements.announce(I18n.t(announceKeys[this.currentView] ?? 'announceHome'));
  },

  _leaveWatch() {
    if (this.currentView === 'video' && this.currentSeries && this.currentEpisode) {
      try { Enhancements.saveProgress(this.currentSeries.id, this.currentEpisode.id, this.dubEngine?.snapshot()); } catch {}
    }
    clearInterval(this._progressTimer); this._progressTimer = null;
    // Cleanup must never block navigation away from a view.
    for (const step of [
      () => this.comments?.leaveView(),
      () => this.dubEngine?.cleanup(),
      () => Broadcast?.leave(),
    ]) {
      try { step(); } catch (e) { console.error('View cleanup failed', e); }
    }
    this.dubEnabled = false;
    this.dubSelectorVisible = false;
  },

  _scrollTop() {
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    globalThis.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  },

  goLibrary() {
    this._playToken++;
    // «المسلسلات» must visibly navigate from every view. With a single
    // series it opens that series' episodes; with several it shows the
    // library grid. (Previously it re-rendered home and scrolled the hero
    // under the sticky header, so the click looked dead.)
    if (this.currentView === 'series' && this.currentSeries) { this._scrollTop(); return; }
    if (LIBRARY.series.length === 1) { this.viewSeries(LIBRARY.series[0].id); return; }
    this.renderHome();
    this.currentView = 'series';
    this._setView('series');
    document.getElementById('libraryGrid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  goHome() {
    if (this.currentView === 'video' && this.currentSeries) this.viewSeries(this.currentSeries.id);
    else this.renderHome();
  },

  async goBroadcast() {
    this._playToken++;
    if (this.currentView === 'broadcast') return; // keep joined state
    this._leaveWatch();
    document.getElementById('libraryView')?.classList.add('hidden');
    document.getElementById('videoView')?.classList.add('hidden');
    document.getElementById('broadcastView')?.classList.remove('hidden');
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.style.display = 'inline-flex';
    const breadcrumb = document.getElementById('breadcrumbText');
    if (breadcrumb) breadcrumb.dataset.i18n = 'navBroadcast';
    this.currentView = 'broadcast';
    this._setView('broadcast');
    this._setRoute({ view: 'broadcast' });
    this._syncMeta();
    sessionStorage.setItem(STORAGE_KEYS.lastView, JSON.stringify({ view: 'broadcast' }));
    I18n.translatePage();
    this._scrollTop();
    // View is already switched; a broadcast-module failure only degrades
    // the player, never navigation.
    const [broadcast] = await Promise.all([loadBroadcast(), Enhancements.loadBroadcastUI()]);
    if (this.currentView !== 'broadcast') return;
    if (broadcast) {
      try { broadcast.enter(); }
      catch (e) { console.error('Broadcast enter failed', e); }
    } else {
      const status = document.getElementById('broadcastStatus');
      if (status) status.textContent = I18n.t('broadcastError');
    }
  },

  _showLibraryChrome({ back, titleKey, subtitleKey, breadcrumbKey, titleText, subtitleText }) {
    document.getElementById('libraryView')?.classList.remove('hidden');
    document.getElementById('videoView')?.classList.add('hidden');
    document.getElementById('broadcastView')?.classList.add('hidden');
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.style.display = back ? 'inline-flex' : 'none';
    const set = (id, key, text) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (key) { el.dataset.i18n = key; I18n.translateElement(el); }
      else { delete el.dataset.i18n; el.textContent = text ?? ''; }
    };
    set('libraryTitle', titleKey, titleText);
    set('librarySubtitle', subtitleKey, subtitleText);
    set('breadcrumbText', breadcrumbKey, titleText);
  },

  renderHome(persist = true) {
    this._leaveWatch();
    this._showLibraryChrome({
      back: false, titleKey: 'library', subtitleKey: 'heroSubtitle', breadcrumbKey: 'library',
    });
    const grid = document.getElementById('libraryGrid');
    if (grid) {
      grid.innerHTML = LIBRARY.series.map((series) => {
        const dubCount = series.versionCount ?? Math.max(0, ...series.episodes.map((ep) => Object.keys(ep.versions ?? {}).length));
        const title = esc(I18n.t(series.titleKey));
        return `
        <button type="button" class="library-item" data-series="${esc(series.id)}" data-search="${title} ${esc(I18n.t(series.descriptionKey))} ${esc(series.searchText ?? '')}" aria-label="${title}">
          <span class="item-cover" style="--cover:url('${esc(`../../${series.cover}`)}')">
            <img src="${esc(series.cover)}" srcset="${esc(series.cover)} 800w, ${esc(series.coverLarge)} 1280w"
              sizes="(max-width: 768px) calc(100vw - 64px), 760px" width="800" height="450"
              alt="${title}" fetchpriority="high" decoding="async" draggable="false" data-fallback="${esc(series.coverFallback)}">
          </span>
          <span class="item-info">
            <span class="item-title">${title}</span>
            <span class="item-description">${esc(I18n.t(series.descriptionKey))}</span>
            <span class="card-meta">
              <span class="card-badge">${ICONS.episodes}<span>${esc(I18n.t('episodeCount', { count: series.episodeCount ?? series.episodes.length }))}</span></span>
              ${series.seasons?.length ? `<span class="card-badge"><span>${esc(I18n.t('eraCount', { count: series.seasons.length }))}</span></span>` : ''}
              <span class="card-badge">${ICONS.headphones}<span>${dubCount} ${esc(I18n.t('dubVersions'))}</span></span>
              <span class="card-badge">${ICONS.family}<span>${esc(I18n.t('badgeFamily'))}</span></span>
            </span>
            <span class="card-cta">${ICONS.play}<span>${esc(I18n.t('viewEpisodes'))}</span></span>
          </span>
        </button>`;
      }).join('');
      grid.querySelectorAll('[data-series]').forEach((el) =>
        el.addEventListener('click', () => this.viewSeries(el.dataset.series)));
    }
    this.currentView = 'home';
    this._setView('home');
    if (persist) { sessionStorage.removeItem(STORAGE_KEYS.lastView); this._scrollTop(); this._setRoute({ view: 'home' }); }
    I18n.translatePage();
    Enhancements.refresh();
    this._syncMeta();
  },

  viewSeries(seriesId, persist = true) {
    const series = LIBRARY.series.find((s) => s.id === seriesId);
    if (!series) { this.renderHome(); return; }
    this.currentSeries = series;
    this._leaveWatch();
    this._showLibraryChrome({
      back: true,
      titleText: I18n.t(series.titleKey),
      subtitleText: I18n.t(series.descriptionKey),
    });
    if (series.seasons?.length) { this._viewSeasonedSeries(series); return; }
    const grid = document.getElementById('libraryGrid');
    if (grid) {
      // Many episodes: one compact numbered row each (with a muted
      // row for numbers absent from the archive) instead of 51
      // full-size cards. Few episodes keep the featured cards.
      if (series.episodes.length > 8) {
        const present = new Map(series.episodes.map((ep) => [ep.n, ep]));
        const max = Math.max(...present.keys());
        const rows = [];
        for (let n = 1; n <= max; n++) {
          const ep = present.get(n);
          const num = String(n).padStart(2, '0');
          if (!ep) {
            rows.push(`<div class="episode-row is-missing" aria-disabled="true">
              <span class="episode-num">${num}</span>
              <span class="episode-row-title" dir="auto">${esc(I18n.t('episodeTitle', { n: num }))}</span>
              <span class="episode-row-meta">${esc(I18n.t('episodeUnavailable'))}</span>
            </div>`);
            continue;
          }
          const title = esc(epTitle(ep));
          rows.push(`<button type="button" class="episode-row" data-episode="${esc(ep.id)}"
              data-search="${title} ${esc(epDesc(ep))}" aria-label="${title}">
            <span class="episode-num">${num}</span>
            <span class="episode-row-title" dir="auto">${title}</span>
            <span class="episode-row-meta">${esc(ep.incomplete ? I18n.t('episodeIncomplete') : epDesc(ep))}</span>
            <span class="episode-row-play" aria-hidden="true">${ICONS.play}</span>
          </button>`);
        }
        grid.innerHTML = `<div class="episode-list">${rows.join('')}</div>`;
      } else {
        grid.innerHTML = series.episodes.map((ep) => {
          const title = esc(epTitle(ep));
          return `
          <button type="button" class="library-item" data-episode="${esc(ep.id)}" data-search="${title} ${esc(epDesc(ep))}" aria-label="${title}">
            <span class="item-cover episode" style="--cover:url('${esc(`../../${ep.cover}`)}')">
              <img src="${esc(ep.cover)}" srcset="${esc(ep.cover)} 800w, ${esc(ep.coverLarge)} 1280w"
                sizes="(max-width: 768px) calc(100vw - 64px), 760px" width="800" height="450"
                alt="${title}" loading="lazy" decoding="async" draggable="false" data-fallback="${esc(ep.coverFallback)}">
              <span class="play-icon" aria-hidden="true">${ICONS.play}</span>
            </span>
            <span class="item-info">
              <span class="item-title">${title}</span>
              <span class="item-description">${esc(epDesc(ep))}</span>
              <span class="card-meta">
                <span class="card-badge">${ICONS.headphones}<span>${Object.keys(ep.versions ?? {}).length} ${esc(I18n.t('dubVersions'))}</span></span>
                <span class="card-badge">${ICONS.mic}<span>${esc(I18n.t('badgeDub'))}</span></span>
              </span>
              <span class="card-cta">${ICONS.play}<span>${esc(I18n.t('watchNow'))}</span></span>
            </span>
          </button>`;
        }).join('');
      }
      grid.querySelectorAll('[data-episode]').forEach((el) =>
        el.addEventListener('click', () => this.playEpisode(el.dataset.episode)));
    }
    this.currentView = 'series';
    this._setView('series');
    document.getElementById('libraryGrid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // Seasoned series (Pokémon): one slim season-chip row, then the
  // selected season's episodes load as their own lazy chunk and
  // render as the same compact rows; search filters the loaded
  // season by title (all languages) / number via data-search.
  async _viewSeasonedSeries(series, seasonN) {
    const grid = document.getElementById('libraryGrid');
    if (!grid) return;
    // Default to the largest era, never the smallest first one: opening
    // on a partial era (34 of 597) read as "only 34 episodes exist".
    const largest = series.seasons.reduce((a, s) => ((s.count || 0) > (a.count || 0) ? s : a));
    const season = seasonN ?? series._season ?? largest.n;
    series._season = season;
    const token = ++this._playToken;
    const total = series.episodeCount
      ?? series.seasons.reduce((sum, s) => sum + (s.count || 0), 0);
    const chips = series.seasons.map((s) => `
      <button type="button" class="season-chip${s.n === season ? ' is-active' : ''}"
        data-season="${s.n}" aria-pressed="${s.n === season}"
        aria-label="${esc(s.label ? localText(s.label) : I18n.t('seasonLabel', { n: s.n }))} — ${esc(I18n.t('episodeCount', { count: s.count || 0 }))}">${esc(s.label ? localText(s.label) : I18n.t('seasonLabel', { n: s.n }))}<span class="season-chip-count">${s.count || 0}</span></button>`).join('');
    grid.innerHTML = `<div class="season-wrap">
      <p class="season-total">${esc(I18n.t('episodeCount', { count: total }))} · ${esc(I18n.t('eraCount', { count: series.seasons.length }))}</p>
      <div class="season-bar" role="group" aria-label="${esc(I18n.t('seasonSelectorLabel'))}">${chips}</div>
      ${season === 0 ? `<p class="season-total" role="note">${esc(I18n.t('originalSeasonSubtitleNote'))}</p>` : ''}
      <div class="episode-list"><p class="season-loading" role="status">${esc(I18n.t('loadingEpisodes'))}</p></div>
    </div>`;
    grid.querySelectorAll('[data-season]').forEach((el) =>
      el.addEventListener('click', () => this._viewSeasonedSeries(series, Number(el.dataset.season))));
    this.currentView = 'series';
    this._setView('series');
    let episodes = [];
    try { episodes = await series.loadSeason(season); }
    catch (e) { console.error('Season load failed', e); }
    if (token !== this._playToken || this.currentSeries !== series) return;
    series.episodes = episodes;
    const rows = episodes.map((ep) => {
      const num = String(ep.n).padStart(2, '0');
      const title = esc(epTitle(ep));
      if (ep.placeholder) return `<div class="episode-row is-missing" aria-disabled="true"
          data-search="${esc(ep.searchText ?? title)}">
        <span class="episode-num">${num}</span>
        <span class="episode-row-title" dir="auto">${title}</span>
        <span class="episode-row-meta">${esc(I18n.t('episodeUnavailable'))}</span>
      </div>`;
      return `<button type="button" class="episode-row" data-episode="${esc(ep.id)}"
          data-search="${title} ${esc(ep.searchText ?? '')} ${esc(epDesc(ep))}" aria-label="${title}">
        <span class="episode-num">${num}</span>
        <span class="episode-row-title" dir="auto">${title}</span>
        <span class="episode-row-meta">${esc(epDesc(ep))}</span>
        <span class="episode-row-play" aria-hidden="true">${ICONS.play}</span>
      </button>`;
    }).join('');
    const list = grid.querySelector('.episode-list');
    if (list) list.innerHTML = rows;
    grid.querySelectorAll('[data-episode]').forEach((el) =>
      el.addEventListener('click', () => this.playEpisode(el.dataset.episode)));
    Enhancements.refresh();
  },

  _setWatchTexts() {
    const ep = this.currentEpisode;
    if (!ep) return;
    const breadcrumb = document.getElementById('breadcrumbText');
    if (breadcrumb) { delete breadcrumb.dataset.i18n; breadcrumb.textContent = epTitle(ep); }
    const title = document.getElementById('videoTitle');
    if (title) title.textContent = epTitle(ep);
    const desc = document.getElementById('videoDescription');
    if (desc) desc.textContent = ep.incomplete
      ? `${epDesc(ep)} — ${I18n.t('episodeIncomplete')}`
      : epDesc(ep);
  },

  async playEpisode(episodeId) {
    let episode = this.currentSeries?.episodes.find((e) => e.id === episodeId);
    if (!episode && this.currentSeries?.seasons) {
      const season = Number(episodeId.match(/^s(\d+)ep/)?.[1]);
      if (season) {
        try {
          this.currentSeries.episodes = await this.currentSeries.loadSeason(season);
          this.currentSeries._season = season;
          episode = this.currentSeries.episodes.find((e) => e.id === episodeId);
        } catch (e) { console.error('Season load failed', e); }
      }
    }
    if (!episode || episode.placeholder) return;
    const token = ++this._playToken;
    const watch = await loadWatch();
    // Navigated away while the chunk loaded: do not yank the user back.
    if (token !== this._playToken) return;
    if (!watch) { Enhancements.toast(I18n.t('error')); return; }
    Broadcast?.leave();
    if (watch && !this._watchReady) {
      this._watchReady = true;
      this.dubEngine = watch.DubEngine;
      // Player reports the real track state (loading / available /
      // unavailable); the status line follows it instead of merely
      // echoing the selected version.
      this.dubEngine.onSubtitleState = (mode, state) => {
        if (mode === this._statusMode) this._updateStatusIndicator(mode, state);
      };
      this.comments = watch.Comments;
      try { watch.Comments.init(() => this.currentView === 'video'); }
      catch (e) { console.error('Comments init failed', e); }
      try { watch.initCommentForm(); watch.initDubKeys(); } catch (e) { console.error(e); }
    }
    this.currentEpisode = episode;
    document.getElementById('libraryView')?.classList.add('hidden');
    document.getElementById('videoView')?.classList.remove('hidden');
    document.getElementById('broadcastView')?.classList.add('hidden');
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.style.display = 'inline-flex';
    this._setWatchTexts();
    this.dubEnabled = false;
    this.dubSelectorVisible = true;
    this._setupDubButtons('japanese');
    this._updateDubToggleUi();
    this.dubEngine?.init(episode.versions, episode.playerCover ?? episode.cover);
    this.currentView = 'video';
    this._setView('video');
    this.comments?.enterView();
    sessionStorage.setItem(STORAGE_KEYS.lastView, JSON.stringify({
      view: 'video', seriesId: this.currentSeries.id, episodeId,
    }));
    this._setRoute({ view: 'video', seriesId: this.currentSeries.id, episodeId });
    document.getElementById('videoContainer')
      ?.style.setProperty('--ambient-cover',
        `url('../../${episode.playerCover ?? episode.cover}')`);
    clearInterval(this._progressTimer);
    this._progressTimer = setInterval(() => {
      if (this.currentView === 'video' && !document.hidden) {
        Enhancements.saveProgress(this.currentSeries.id, episodeId, this.dubEngine?.snapshot());
      }
    }, 5000);
    this._maybeResumeBanner(episodeId);
    I18n.translatePage();
    Enhancements.refresh();
    this._syncMeta();
    this._scrollTop();
  },

  _maybeResumeBanner(episodeId) {
    document.getElementById('resumeBanner')?.remove();
    const sharedAt = Number(sessionStorage.getItem('darnafull_seek')) || 0;
    if (sharedAt > 0) {
      sessionStorage.removeItem('darnafull_seek');
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        if (this.dubEngine?.state.isReady || tries > 20) { clearInterval(timer); this.dubEngine?.seekMain(sharedAt); }
      }, 400);
      return;
    }
    const saved = Enhancements.progressMap()[`${this.currentSeries.id}/${episodeId}`];
    if (!saved || saved.time < 10 || (saved.duration && saved.time > saved.duration - 15)) return;
    const banner = document.createElement('div');
    banner.id = 'resumeBanner';
    banner.className = 'resume-banner';
    banner.innerHTML = `<span>${esc(I18n.t('continueWatching'))}</span>
      <button type="button" class="tool-chip is-on" data-resume>${esc(I18n.t('resumeFrom', { time: formatClock(saved.time) }))}</button>
      <button type="button" class="tool-chip" data-restart>${esc(I18n.t('restartWatch'))}</button>`;
    document.getElementById('videoContainer')?.after(banner);
    const seekWhenReady = (target) => {
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        if (this.dubEngine?.state.isReady || tries > 20) {
          clearInterval(timer);
          this.dubEngine?.seekMain(target);
        }
      }, 400);
    };
    banner.querySelector('[data-resume]').addEventListener('click', () => { banner.remove(); seekWhenReady(saved.time); });
    banner.querySelector('[data-restart]').addEventListener('click', () => { banner.remove(); seekWhenReady(0); });
    if (sessionStorage.getItem('darnafull_resume') === '1') {
      sessionStorage.removeItem('darnafull_resume');
      banner.querySelector('[data-resume]').click();
    }
  },

  _setupDubButtons(activeMode) {
    const versions = this.currentEpisode?.versions ?? {};
    const wrap = document.getElementById('dubButtons');
    const selector = document.getElementById('dubSelector');
    if (!wrap || !selector) return;
    if (Object.keys(versions).length <= 1) { selector.style.display = 'none'; return; }
    selector.style.display = this.dubSelectorVisible ? '' : 'none';
    const shortKeys = { japanese: 'dubJapaneseShort', english: 'dubEnglishShort', arabic: 'dubArabicShort' };
    const entries = Object.entries(versions);
    wrap.style.setProperty('--segments', String(entries.length));
    wrap.style.setProperty('--active-i', String(Math.max(0, entries.findIndex(([k]) => k === activeMode))));
    wrap.innerHTML = '<span class="dub-indicator" aria-hidden="true"></span>' + entries.map(([key, version]) => `
      <button type="button" class="dub-btn${key === activeMode ? ' active' : ''}"
        data-dub="${esc(key)}" aria-pressed="${key === activeMode}" aria-label="${esc(I18n.t(version.nameKey))}">
        <span class="dub-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>${esc(I18n.t(shortKeys[key] ?? version.nameKey))}</span>
      </button>`).join('');
    wrap.querySelectorAll('[data-dub]').forEach((btn) =>
      btn.addEventListener('click', () => this.selectDubVersion(btn.dataset.dub)));
    this._updateStatusIndicator(activeMode);
  },

  _updateStatusIndicator(mode, subtitleState) {
    const el = document.getElementById('statusText');
    if (!el) return;
    // No explicit state: keep the known state when re-rendering the
    // same mode (e.g. interface-language switch); a fresh subtitle
    // mode starts at 'loading' until the player reports the track.
    const state = subtitleState
      ?? (mode === this._statusMode ? this._subtitleState
        : (this.currentEpisode?.versions?.[mode]?.subtitle ? 'loading' : 'none'));
    this._statusMode = mode;
    this._subtitleState = state;
    const icons = { japanese: ICONS.play, english: ICONS.language, arabic: ICONS.volume };
    el.innerHTML = `<span class="status-icon" aria-hidden="true">${icons[mode] ?? icons.japanese}</span> `
      + esc(I18n.t(subtitleStatusKey(mode, state)));
  },

  _updateDubToggleUi() {
    const btn = document.getElementById('dubToggle');
    const iconEl = btn?.querySelector('.icon');
    if (btn) {
      btn.classList.toggle('active', this.dubEnabled);
      btn.setAttribute('aria-pressed', String(this.dubEnabled));
      btn.setAttribute('aria-expanded', String(this.dubSelectorVisible));
      btn.setAttribute('aria-label', I18n.t('dubToggleLabel'));
      btn.title = I18n.t('dubMenuLabel');
    }
    if (iconEl) iconEl.innerHTML = this.dubEnabled ? ICONS.volume : ICONS.volumeOff;
  },

  selectDubVersion(versionKey) {
    Utils.playHaptic();
    this.dubEnabled = versionKey !== 'japanese';
    if (this.dubEnabled) {
      this.lastDubMode = versionKey;
      localStorage.setItem(STORAGE_KEYS.lastDub, versionKey);
    }
    const btns = [...document.querySelectorAll('.dub-btn')];
    btns.forEach((btn) => {
      const active = btn.dataset.dub === versionKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const wrap = document.getElementById('dubButtons');
    if (wrap) {
      wrap.style.setProperty('--active-i', String(Math.max(0, btns.findIndex((b) => b.dataset.dub === versionKey))));
    }
    this._updateStatusIndicator(versionKey);
    this._updateDubToggleUi();
    this.dubEngine?.setMode(versionKey);
  },

};

document.addEventListener('DOMContentLoaded', () => {
  App.init().catch((error) => console.error('App init failed', error));
});

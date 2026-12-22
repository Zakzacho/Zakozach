import { CONFIG, STORAGE_KEYS } from './config.js?v=20261221-2';
import { LIBRARY } from './data.js?v=20261221-2';
import { I18n } from './i18n.js?v=20261221-2';
import { ICONS, injectIconSprite } from './icons.js?v=20261221-2';
import { Utils } from './utils.js?v=20261221-2';
import { DubEngine } from './player.js?v=20261221-2';
import { Comments } from './comments.js?v=20261221-2';
// Broadcast and Modal are optional features: they are loaded lazily so a
// stale-cache or network failure in either can never kill navigation
// (a static import failure would prevent this whole module from running).
let Broadcast = null;
let broadcastLoad = null;
function loadBroadcast() {
  broadcastLoad ??= import('./broadcast.js?v=20261221-2')
    .then((m) => { Broadcast = m.Broadcast; return Broadcast; })
    .catch((error) => { console.error('Broadcast module failed to load', error); return null; });
  return broadcastLoad;
}
async function showModal(kind) {
  try {
    const { Modal } = await import('./modal.js?v=20261221-2');
    if (kind === 'privacy') showModal('privacy'); else showModal('terms');
  } catch (error) { console.error('Modal module failed to load', error); }
}

const esc = Utils.escapeHtml;

export const App = {
  currentView: 'home',
  currentSeries: null,
  currentEpisode: null,
  dubEnabled: false,
  lastDubMode: localStorage.getItem(STORAGE_KEYS.lastDub) || 'arabic',
  dubSelectorVisible: false,

  async init() {
    // Navigation first, and every optional step guarded: one failing
    // feature must never leave the nav buttons dead.
    this._bindStaticControls();
    try { injectIconSprite(); } catch (e) { console.error('Icon sprite failed', e); }
    try { Comments.init(() => this.currentView === 'video'); }
    catch (e) { console.error('Comments init failed', e); }
    try { await I18n.init(); } catch (e) { console.error('I18n init failed', e); }
    try { this._syncLanguageMenu(); } catch (e) { console.error('Language menu sync failed', e); }
    try { this._restoreState(); }
    catch (e) { console.error('State restore failed', e); this.renderHome(); }
  },

  _bindStaticControls() {
    document.querySelectorAll('[data-action="home"]').forEach((el) =>
      el.addEventListener('click', () => this.renderHome()));
    document.querySelector('[data-action="library"]')
      ?.addEventListener('click', () => this.goLibrary());
    document.querySelector('[data-action="broadcast"]')
      ?.addEventListener('click', () => this.goBroadcast());
    document.querySelector('[data-action="back"]')
      ?.addEventListener('click', () => this.goHome());
    document.querySelector('[data-action="privacy"]')
      ?.addEventListener('click', (e) => { e.preventDefault(); Modal.showPrivacy(); });
    document.querySelector('[data-action="terms"]')
      ?.addEventListener('click', (e) => { e.preventDefault(); Modal.showTerms(); });
    document.querySelectorAll('[data-adjust]').forEach((btn) => {
      btn.addEventListener('click', () => DubEngine.adjustTime(Number(btn.dataset.adjust)));
    });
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

  _restoreState() {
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
      this._setupDubButtons(DubEngine.state.currentMode);
      this._updateDubToggleUi();
      Comments.refreshLanguage();
    }
    I18n.translatePage();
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
    this.selectDubVersion(this.dubEnabled ? 'original' : this.lastDubMode);
  },

  toggleDubSelector() {
    const selector = document.getElementById('dubSelector');
    if (!selector) return;
    this.dubSelectorVisible = !this.dubSelectorVisible;
    selector.style.display = this.dubSelectorVisible ? 'block' : 'none';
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

  _leaveWatch() {
    // Cleanup must never block navigation away from a view.
    for (const step of [
      () => Comments.leaveView(),
      () => DubEngine.cleanup(),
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
    sessionStorage.setItem(STORAGE_KEYS.lastView, JSON.stringify({ view: 'broadcast' }));
    I18n.translatePage();
    this._scrollTop();
    // View is already switched; a broadcast-module failure only degrades
    // the player, never navigation.
    const broadcast = await loadBroadcast();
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
        const dubCount = Math.max(0, ...series.episodes.map((ep) => Object.keys(ep.versions ?? {}).length));
        const title = esc(I18n.t(series.titleKey));
        return `
        <button type="button" class="library-item" data-series="${esc(series.id)}" aria-label="${title}">
          <span class="item-cover" style="--cover:url('${esc(`../../${series.cover}`)}')">
            <img src="${esc(series.cover)}" srcset="${esc(series.cover)} 800w, ${esc(series.coverLarge)} 1280w"
              sizes="(max-width: 768px) calc(100vw - 64px), 760px" width="800" height="450"
              alt="${title}" fetchpriority="high" data-fallback="${esc(series.coverFallback)}">
          </span>
          <span class="item-info">
            <span class="item-title">${title}</span>
            <span class="item-description">${esc(I18n.t(series.descriptionKey))}</span>
            <span class="card-meta">
              <span class="card-badge">${ICONS.episodes}<span>${esc(I18n.t('episodeCount', { count: series.episodes.length }))}</span></span>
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
    if (persist) { sessionStorage.removeItem(STORAGE_KEYS.lastView); this._scrollTop(); }
    I18n.translatePage();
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
    const grid = document.getElementById('libraryGrid');
    if (grid) {
      grid.innerHTML = series.episodes.map((ep) => {
        const title = esc(I18n.t(ep.titleKey));
        return `
        <button type="button" class="library-item" data-episode="${esc(ep.id)}" aria-label="${title}">
          <span class="item-cover episode" style="--cover:url('${esc(`../../${ep.cover}`)}')">
            <img src="${esc(ep.cover)}" srcset="${esc(ep.cover)} 800w, ${esc(ep.coverLarge)} 1280w"
              sizes="(max-width: 768px) calc(100vw - 64px), 760px" width="800" height="450"
              alt="${title}" loading="lazy" data-fallback="${esc(ep.coverFallback)}">
            <span class="play-icon" aria-hidden="true">${ICONS.play}</span>
          </span>
          <span class="item-info">
            <span class="item-title">${title}</span>
            <span class="item-description">${esc(I18n.t(ep.descriptionKey))}</span>
            <span class="card-meta">
              <span class="card-badge">${ICONS.headphones}<span>${Object.keys(ep.versions ?? {}).length} ${esc(I18n.t('dubVersions'))}</span></span>
              <span class="card-badge">${ICONS.mic}<span>${esc(I18n.t('badgeDub'))}</span></span>
            </span>
            <span class="card-cta">${ICONS.play}<span>${esc(I18n.t('watchNow'))}</span></span>
          </span>
        </button>`;
      }).join('');
      grid.querySelectorAll('[data-episode]').forEach((el) =>
        el.addEventListener('click', () => this.playEpisode(el.dataset.episode)));
    }
    this.currentView = 'series';
    this._setView('series');
    if (persist) {
      sessionStorage.setItem(STORAGE_KEYS.lastView, JSON.stringify({ view: 'series', seriesId }));
      this._scrollTop();
    }
    I18n.translatePage();
  },

  _setWatchTexts() {
    const ep = this.currentEpisode;
    if (!ep) return;
    const breadcrumb = document.getElementById('breadcrumbText');
    if (breadcrumb) { delete breadcrumb.dataset.i18n; breadcrumb.textContent = I18n.t(ep.titleKey); }
    const title = document.getElementById('videoTitle');
    if (title) title.textContent = I18n.t(ep.titleKey);
    const desc = document.getElementById('videoDescription');
    if (desc) desc.textContent = I18n.t(ep.descriptionKey);
  },

  playEpisode(episodeId) {
    const episode = this.currentSeries?.episodes.find((e) => e.id === episodeId);
    if (!episode) return;
    this.currentEpisode = episode;
    document.getElementById('libraryView')?.classList.add('hidden');
    document.getElementById('videoView')?.classList.remove('hidden');
    document.getElementById('broadcastView')?.classList.add('hidden');
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.style.display = 'inline-flex';
    this._setWatchTexts();
    this.dubEnabled = false;
    this.dubSelectorVisible = true;
    this._setupDubButtons('original');
    this._updateDubToggleUi();
    DubEngine.init(episode.versions.original.id, episode.versions);
    this.currentView = 'video';
    this._setView('video');
    Comments.enterView();
    sessionStorage.setItem(STORAGE_KEYS.lastView, JSON.stringify({
      view: 'video', seriesId: this.currentSeries.id, episodeId,
    }));
    I18n.translatePage();
    this._scrollTop();
  },

  _setupDubButtons(activeMode) {
    const versions = this.currentEpisode?.versions ?? {};
    const wrap = document.getElementById('dubButtons');
    const selector = document.getElementById('dubSelector');
    if (!wrap || !selector) return;
    if (Object.keys(versions).length <= 1) { selector.style.display = 'none'; return; }
    selector.style.display = this.dubSelectorVisible ? 'block' : 'none';
    wrap.innerHTML = Object.entries(versions).map(([key, version]) => `
      <button type="button" class="dub-btn${key === activeMode ? ' active' : ''}"
        data-dub="${esc(key)}" aria-pressed="${key === activeMode}">
        <span class="dub-icon">${ICONS[version.icon] ?? ICONS.play}</span>
        <span>${esc(I18n.t(version.nameKey))}</span>
      </button>`).join('');
    wrap.querySelectorAll('[data-dub]').forEach((btn) =>
      btn.addEventListener('click', () => this.selectDubVersion(btn.dataset.dub)));
    this._updateStatusIndicator(activeMode);
  },

  _updateStatusIndicator(mode) {
    const el = document.getElementById('statusText');
    if (!el) return;
    const keys = { original: 'statusOriginal', arabic: 'statusArabic', japanese: 'statusJapanese' };
    const icons = { original: ICONS.play, arabic: ICONS.volume, japanese: ICONS.language };
    el.innerHTML = `<span class="status-icon" aria-hidden="true">${icons[mode] ?? icons.original}</span> `
      + esc(I18n.t(keys[mode] ?? keys.original));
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
    document.getElementById('preDubNotice')?.classList.toggle('hidden', this.dubEnabled);
    document.getElementById('dubControls')?.classList.toggle('hidden', !this.dubEnabled);
  },

  selectDubVersion(versionKey) {
    Utils.playHaptic();
    this.dubEnabled = versionKey !== 'original';
    if (this.dubEnabled) {
      this.lastDubMode = versionKey;
      localStorage.setItem(STORAGE_KEYS.lastDub, versionKey);
    }
    document.querySelectorAll('.dub-btn').forEach((btn) => {
      const active = btn.dataset.dub === versionKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    this._updateStatusIndicator(versionKey);
    this._updateDubToggleUi();
    DubEngine.setMode(versionKey);
  },
};

document.addEventListener('DOMContentLoaded', () => {
  App.init().catch((error) => console.error('App init failed', error));
});

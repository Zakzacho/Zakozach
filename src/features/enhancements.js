// Darnafull enhancements (eager core): toasts, search/favorites,
// continue-watching, PWA, offline awareness, ambient day-phase and
// keyboard shortcuts. Heavier surfaces live in lazy chunks loaded on
// first use: broadcast chrome (features/broadcast-ui.js), dialogs
// (ui/dialogs.js) and the watch route (features/watch.js).
// The watch view intentionally has no extra control buttons.
// Everything here is progressive enhancement: failures degrade quietly
// and never block navigation, dubbing or the broadcast.
import { I18n, loadLanguageFont } from '../data/i18n.js';
import { ICONS } from '../ui/icons.js';
import { STORAGE_KEYS } from '../core/config.js';
import {
  formatClock, progressPercent, matchesQuery, dayPhase, escapeHtml,
} from '../core/logic.js';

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
  saveProgress(seriesId, episodeId, snap) {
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
      () => this._libraryTools(), () => this._langMenuKeys(),
      () => this._keyboard(), () => this._pwa(),
      () => this._breadcrumb(),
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
  },

  // --- lazy surfaces: loaded on first use, identical behaviour ---
  _dialogsLoad: null,
  _loadDialogs() {
    this._dialogsLoad ??= import('../ui/dialogs.js')
      .then((m) => { m.Dialogs.init(this); return m.Dialogs; })
      .catch((e) => { console.error('Dialogs failed to load', e); this._dialogsLoad = null; return null; });
    return this._dialogsLoad;
  },
  async openShortcuts() { (await this._loadDialogs())?.openShortcuts(); },
  async openPalette() { (await this._loadDialogs())?.openPalette(); },

  _broadcastUiLoad: null,
  loadBroadcastUI() {
    this._broadcastUiLoad ??= import('./broadcast-ui.js')
      .then((m) => { m.BroadcastUI.init(this); return m.BroadcastUI; })
      .catch((e) => { console.error('Broadcast UI failed to load', e); this._broadcastUiLoad = null; return null; });
    return this._broadcastUiLoad;
  },
  async surfChannel(dir) { (await this.loadBroadcastUI())?.surfChannel(dir); },

  // --- chrome: scroll progress, back-to-top, header state ---
  // Passive listener + rAF throttle: at most one DOM update per frame,
  // classes toggle only on state change, and the header shrink uses
  // hysteresis (on > 24px, off < 8px) so it never flickers at the edge.
  _scrollChrome() {
    const bar = document.getElementById('scrollProgress');
    const top = document.getElementById('backToTop');
    const header = document.querySelector('.site-header');
    let ticking = false;
    let scrolled = false;
    let topShown = false;
    let lastPct = -1;
    const update = () => {
      ticking = false;
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const ratio = max > 0 ? Math.min(1, y / max) : 0;
      if (bar) {
        bar.style.transform = `scaleX(${ratio})`;
        const pct = Math.round(ratio * 100);
        if (pct !== lastPct) { lastPct = pct; bar.setAttribute('aria-valuenow', String(pct)); }
      }
      const showTop = y > 700;
      if (showTop !== topShown) { topShown = showTop; top?.classList.toggle('show', showTop); }
      const next = scrolled ? y >= 8 : y > 24;
      if (next !== scrolled) { scrolled = next; header?.classList.toggle('is-scrolled', scrolled); }
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    this._pauseOffscreenAnimations();
    top?.addEventListener('click', () => scrollTo({
      top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }));
  },

  // Decorative infinite animations (guide RGB border, CRT overlay,
  // player sheen) pause while offscreen so they never steal frames
  // from scrolling; look is unchanged when visible.
  _pauseOffscreenAnimations() {
    if (!('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll(
      '#broadcastGuideList, #broadcastFrame, #videoContainer');
    if (!targets.length) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle('anim-paused', !e.isIntersecting);
    }, { rootMargin: '80px' });
    targets.forEach((el) => io.observe(el));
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
    grid.querySelectorAll('.library-item, .episode-row').forEach((card) => {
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
          <span class="continue-meta"><strong>${esc(ep.titleKey ? I18n.t(ep.titleKey)
            : (ep.title?.[I18n.language]
              ?? (I18n.language === 'ar'
                ? I18n.t('episodeTitle', { n: String(ep.n).padStart(2, '0') })
                : ep.title?.en ?? '')))}</strong>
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

  _langMenuKeys() {
    document.getElementById('shortcutsBtn')
      ?.addEventListener('click', () => this.openShortcuts());
    const menu = document.getElementById('langMenu');
    const toggle = document.getElementById('langToggle');
    if (!menu || !toggle) return;
    // Warm the other font families on intent so switching language
    // never flashes fallback glyphs.
    toggle.addEventListener('pointerenter', () => {
      loadLanguageFont('en'); loadLanguageFont('ja');
    }, { once: true });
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
      } else if (e.key === '[' && view === 'broadcast') this.surfChannel(-1);
      else if (e.key === ']' && view === 'broadcast') this.surfChannel(1);
      else if ((e.key === 'd' || e.key === 'D') && view === 'video') this.app.toggleDub();
      else if ((e.key === 'k' || e.key === 'K') && view === 'video') {
        const dub = this.app.dubEngine; const snap = dub?.snapshot();
        if (snap?.state === 1) dub.pauseMain(); else dub?.playMain?.();
      } else if (e.key === 'ArrowRight' && view === 'video') {
        const dub = this.app.dubEngine; const snap = dub?.snapshot(); if (snap) dub.seekMain(snap.time + (document.dir === 'rtl' ? -10 : 10));
      } else if (e.key === 'ArrowLeft' && view === 'video') {
        const dub = this.app.dubEngine; const snap = dub?.snapshot(); if (snap) dub.seekMain(snap.time + (document.dir === 'rtl' ? 10 : -10));
      }
    });
  },

  // The APK ships in this same repository as base64 parts under
  // android/apk/ (permanent, no external host). The button fetches the
  // parts, reassembles the exact bytes, verifies SHA-256, then saves
  // Darnafull.apk. Progress shows on the button itself.
  async _downloadApp() {
    const btn = document.getElementById('downloadAppBtn');
    const label = btn?.querySelector('span');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    try {
      const man = await (await fetch('android/apk/manifest.json', { cache: 'no-cache' })).json();
      let done = 0;
      const texts = await Promise.all(man.parts.map(async (p) => {
        const t = await (await fetch(`android/apk/${p}`)).text();
        done += 1;
        if (label) label.textContent = I18n.t('downloadAppPreparing', { percent: Math.round((done / man.parts.length) * 100) });
        return t;
      }));
      const bytes = new Uint8Array(man.size);
      let off = 0;
      for (const t of texts) {
        const bin = atob(t.trim());
        for (let i = 0; i < bin.length; i += 1) bytes[off + i] = bin.charCodeAt(i);
        off += bin.length;
      }
      if (off !== man.size) throw new Error('size mismatch');
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hex !== man.sha256) throw new Error('sha256 mismatch');
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.android.package-archive' }));
      const a = document.createElement('a');
      a.href = url; a.download = man.file || 'Darnafull.apk';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) {
      console.error('App download failed', e);
      this.toast(I18n.t('downloadAppError'), 'error');
    } finally {
      btn.disabled = false;
      if (label) { label.dataset.i18n = 'downloadApp'; label.textContent = I18n.t('downloadApp'); }
    }
  },

  // --- App download replaces PWA install: never show the browser
  // install prompt; the footer button downloads the Android APK. ---
  _pwa() {
    addEventListener('beforeinstallprompt', (e) => e.preventDefault());
    document.getElementById('downloadAppBtn')?.addEventListener('click', () => this._downloadApp());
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

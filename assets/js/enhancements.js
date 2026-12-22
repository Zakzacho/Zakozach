// Darnafull enhancements: toasts, search/favorites, continue-watching,
// shortcuts + command palette, PWA, offline awareness, ambient day-phase,
// and the broadcast control bar (CRT, keep-awake, CH+/CH- behind one toggle).
// The watch view intentionally has no extra control buttons.
// Everything here is progressive enhancement: failures degrade quietly
// and never block navigation, dubbing or the broadcast.
import { I18n } from './i18n.js?v=20261222-16';
import { ICONS } from './icons.js?v=20261222-16';
import { STORAGE_KEYS } from './config.js?v=20261222-16';
import { DubEngine } from './player.js?v=20261222-16';
import {
  formatClock, progressPercent, matchesQuery, dayPhase, escapeHtml,
} from './logic.js?v=20261222-16';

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
  _wakeLock: null,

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
      () => this._libraryTools(), () => this._broadcastControlBar(),
      () => this._commentForm(), () => this._langMenuKeys(), () => this._dubKeys(),
      () => this._dialogs(), () => this._keyboard(), () => this._pwa(),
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

  // --- broadcast: one «التحكم» toggle, thin bar below the frame ---
  // Zakaria's choice: CRT filter, keep-screen-awake and CH+/CH- live in a
  // thin bar directly below the video frame, in the black space, so it never
  // covers the picture; shown/hidden by one small toggle in the corner,
  // plus one small square fullscreen button in the opposite bottom corner.
  // Every other broadcast control button is removed, and the watch view has
  // no extra controls at all.
  _barButton(icon, key, shortLabel, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'broadcast-bar-btn';
    btn.dataset.enhAria = key;
    btn.setAttribute('aria-label', I18n.t(key));
    btn.title = I18n.t(key);
    btn.innerHTML = `${icon}<span class="broadcast-bar-label" dir="ltr" aria-hidden="true">${shortLabel}</span>`;
    btn.addEventListener('click', onClick);
    return btn;
  },

  _broadcastControlBar() {
    const frame = document.getElementById('broadcastFrame');
    if (!frame || document.getElementById('broadcastControlBar')) return;
    const wrap = document.createElement('div');
    wrap.id = 'broadcastControlBar';
    wrap.className = 'broadcast-control-bar';
    wrap.setAttribute('role', 'group');
    wrap.dataset.enhAria = 'broadcastControlsLabel';
    wrap.setAttribute('aria-label', I18n.t('broadcastControlsLabel'));
    wrap.setAttribute('aria-hidden', 'true');
    wrap.inert = true;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'broadcastControlsToggle';
    toggle.className = 'broadcast-controls-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'broadcastControlBar');
    toggle.innerHTML = `${ICONS.sliders}<span data-enh-i18n="broadcastControls">${I18n.t('broadcastControls')}</span>`;
    // Slot below the frame: animated height so opening the bar grows the
    // black space smoothly instead of jumping the layout.
    const slot = document.createElement('div');
    slot.className = 'broadcast-bar-slot';
    slot.append(wrap);

    toggle.addEventListener('click', () => {
      const open = wrap.classList.toggle('is-open');
      slot.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('is-on', open);
      wrap.setAttribute('aria-hidden', String(!open));
      wrap.inert = !open;
    });

    const crtBtn = this._barButton(ICONS.tvRetro, 'crtLabel', 'CRT', (e) => {
      const on = frame.classList.toggle('crt-mode');
      localStorage.setItem(STORAGE_KEYS.crt, on ? '1' : '0');
      e.currentTarget.classList.toggle('is-on', on);
      e.currentTarget.setAttribute('aria-pressed', String(on));
    });
    crtBtn.id = 'broadcastCrtBtn';
    const crtOn = localStorage.getItem(STORAGE_KEYS.crt) === '1';
    if (crtOn) frame.classList.add('crt-mode');
    crtBtn.classList.toggle('is-on', crtOn);
    crtBtn.setAttribute('aria-pressed', String(crtOn));

    const wakeBtn = this._barButton(ICONS.spark, 'wakeLock', I18n.t('wakeShort'), async (e) => {
      const btn = e.currentTarget;
      try {
        if (this._wakeLock) {
          await this._wakeLock.release(); this._wakeLock = null;
          btn.classList.remove('is-on');
          btn.setAttribute('aria-pressed', 'false');
          this.toast(I18n.t('wakeLockOff'));
        } else if ('wakeLock' in navigator) {
          this._wakeLock = await navigator.wakeLock.request('screen');
          btn.classList.add('is-on');
          btn.setAttribute('aria-pressed', 'true');
          this.toast(I18n.t('wakeLockOn'), 'success');
          this._wakeLock.addEventListener('release', () => {
            this._wakeLock = null;
            btn.classList.remove('is-on');
            btn.setAttribute('aria-pressed', 'false');
          });
        } else this.toast(I18n.t('wakeLockOff'), 'error');
      } catch { this.toast(I18n.t('wakeLockOff'), 'error'); }
    });
    wakeBtn.id = 'broadcastWakeBtn';
    wakeBtn.querySelector('.broadcast-bar-label').dataset.enhI18n = 'wakeShort';
    wakeBtn.setAttribute('aria-pressed', 'false');

    const upBtn = this._barButton(ICONS.chevronForward, 'channelUp', 'CH+', () => this.surfChannel(1));
    upBtn.id = 'broadcastChannelUpBtn';
    const downBtn = this._barButton(ICONS.chevronBackward, 'channelDown', 'CH−', () => this.surfChannel(-1));
    downBtn.id = 'broadcastChannelDownBtn';

    wrap.append(crtBtn, wakeBtn, upBtn, downBtn);

    // Small square fullscreen button in the frame's bottom corner.
    // Fullscreen target is the whole stage (frame + bar below it + toggle),
    // so CH/CRT stay usable while the video fills the phone screen.
    const stage = document.getElementById('broadcastStage') || frame.parentElement;
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.id = 'broadcastFullscreenBtn';
    fsBtn.className = 'broadcast-fullscreen-btn';
    const syncFs = () => {
      const on = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      const key = on ? 'fullscreenExit' : 'fullscreenEnter';
      fsBtn.dataset.enhAria = key;
      fsBtn.setAttribute('aria-label', I18n.t(key));
      fsBtn.title = I18n.t(key);
      fsBtn.setAttribute('aria-pressed', String(on));
      fsBtn.innerHTML = on ? ICONS.compress : ICONS.expand;
    };
    fsBtn.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
        } else {
          // Prefer the whole stage (keeps CH/CRT usable); if the browser
          // refuses element fullscreen, fall back to the video itself.
          try {
            if (stage?.requestFullscreen) await stage.requestFullscreen();
            else if (stage?.webkitRequestFullscreen) stage.webkitRequestFullscreen();
            else throw new Error('no element fullscreen');
          } catch {
            const video = frame.querySelector('.broadcast-video.is-active')
              || frame.querySelector('.broadcast-video');
            if (video?.requestFullscreen) await video.requestFullscreen();
            else if (video?.webkitEnterFullscreen) video.webkitEnterFullscreen();
            else this.toast(I18n.t('fullscreenUnsupported'), 'error');
          }
        }
      } catch { this.toast(I18n.t('fullscreenUnsupported'), 'error'); }
      syncFs();
    });
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    syncFs();

    frame.append(toggle, fsBtn);
    frame.after(slot);
    this._channelOsd(); // OSD slot sits below the bar, ready before first CH
    // Fill labels immediately (deep-link entry may not refresh first).
    try { this.refresh(); } catch {}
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
    let meta = document.getElementById('commentMeta');
    if (!meta) {
      meta = document.createElement('div');
      meta.className = 'comment-form-meta';
      meta.innerHTML = `<span data-enh-i18n="ctrlEnterHint"></span>
        <span id="draftState" role="status"></span>
        <output id="commentCounter" dir="ltr" aria-label=""></output>`;
      text.after(meta);
    }
    const counter = meta.querySelector('#commentCounter');
    const grow = () => {
      text.style.height = 'auto';
      text.style.height = `${Math.min(text.scrollHeight, 96)}px`;
    };
    const sync = () => {
      grow();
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

  /**
   * Green channel OSD element, in its own animated slot directly
   * below the button bar (below the frame when the bar is hidden),
   * so it never overlaps the picture. Created once, reused.
   */
  _channelOsd() {
    let osd = document.getElementById('channelOsd');
    if (osd) return osd;
    const frame = document.getElementById('broadcastFrame');
    if (!frame) return null;
    const slot = document.createElement('div');
    slot.className = 'channel-osd-slot';
    const wrap = document.createElement('div');
    wrap.className = 'channel-osd-wrap';
    osd = document.createElement('div');
    osd.id = 'channelOsd';
    osd.className = 'channel-osd';
    osd.setAttribute('role', 'status');
    osd.setAttribute('aria-live', 'polite');
    wrap.append(osd);
    slot.append(wrap);
    const barSlot = frame.parentElement?.querySelector('.broadcast-bar-slot');
    (barSlot ?? frame).after(slot);
    return osd;
  },

  /**
   * CH+/CH- really change the channel now: Broadcast.changeChannel
   * jumps playback to the next/previous program under old-TV static.
   * This layer only adds the OSD + guide marking. The guide list
   * scrolls internally only — the page itself never moves.
   */
  async surfChannel(dir) {
    let info = null;
    try {
      const { Broadcast } = await import('./broadcast.js?v=20261222-16');
      info = Broadcast.changeChannel(dir);
    } catch { /* broadcast module unavailable: fall through to marking */ }
    const items = [...document.querySelectorAll('#broadcastGuideList .guide-item')];
    if (!items.length && !info) return;
    let item = items.find((li) => li.classList.contains('is-surfed'))
      ?? items.find((li) => li.classList.contains('is-live'));
    if (!info && items.length) {
      // Fallback (module failed): old guide-marking behaviour only.
      const current = items.findIndex((li) => li.classList.contains('is-live'));
      this._surfIndex = ((this._surfIndex ?? (current >= 0 ? current : 0)) + dir + items.length) % items.length;
      item = items[this._surfIndex];
    }
    if (item) {
      items.forEach((li) => li.classList.toggle('is-surfed', li === item));
      const list = document.getElementById('broadcastGuideList');
      if (list) {
        const delta = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
        const target = list.scrollTop + delta - (list.clientHeight - item.offsetHeight) / 2;
        list.scrollTop = Math.max(0, Math.min(target, list.scrollHeight - list.clientHeight));
      }
    }
    const osd = this._channelOsd();
    if (!osd) return;
    const title = info?.title ?? item?.querySelector('.guide-title')?.textContent ?? '';
    const time = item?.querySelector('.guide-time')?.textContent ?? '';
    const channelNo = item ? items.indexOf(item) + 1 : (info ? info.index + 1 : 0);
    osd.textContent = `CH ${String(channelNo).padStart(2, '0')} · ${time} ${title}`;
    osd.closest('.channel-osd-slot')?.classList.add('is-open');
    osd.classList.add('show');
    clearTimeout(this._osdTimer);
    this._osdTimer = setTimeout(() => {
      osd.classList.remove('show');
      osd.closest('.channel-osd-slot')?.classList.remove('is-open');
    }, 2600);
  },

  // --- dialogs: shortcuts + command palette ---
  _dialogs() {
    if (document.getElementById('shortcutsDialog')) return;
    const shortcuts = document.createElement('dialog');
    shortcuts.id = 'shortcutsDialog';
    shortcuts.className = 'enh-dialog';
    const rows = [
      ['1 / 2 / 3', 'scNav'], ['/', 'scSearch'], ['Ctrl/⌘ + K', 'scCommand'],
      ['?', 'scHelp'], ['D', 'scDub'], ['K', 'scPlayPause'], ['← →', 'scSeek'], ['[ ]', 'scSurf'], ['Esc', 'scClose'],
    ];
    shortcuts.innerHTML = `<div class="enh-dialog-head"><h2><span class="dialog-mark" aria-hidden="true"><svg class="icon" focusable="false"><use href="#i-keyboard"></use></svg></span><span data-enh-i18n="shortcutsTitle"></span></h2>
      <button type="button" class="dialog-close" data-close data-enh-aria="close" aria-label="Close">${ICONS.close}</button></div>
      <p class="enh-dialog-hint" data-enh-i18n="shortcutsHint"></p>
      <dl class="shortcut-list">${rows.map(([k, label]) =>
        `<div><dt><kbd dir="ltr">${esc(k)}</kbd></dt><dd data-enh-i18n="${label}"></dd></div>`).join('')}</dl>`;
    const palette = document.createElement('dialog');
    palette.id = 'commandDialog';
    palette.className = 'enh-dialog command-dialog';
    palette.innerHTML = `<div class="enh-dialog-head"><h2><span class="dialog-mark" aria-hidden="true"><svg class="icon" focusable="false"><use href="#i-search"></use></svg></span><span data-enh-i18n="commandTitle"></span></h2>
      <button type="button" class="dialog-close" data-close data-enh-aria="close" aria-label="Close">${ICONS.close}</button></div>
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
      { label: I18n.t('shortcutsTitle'), run: () => this.openShortcuts() },
      { label: I18n.t('favoritesOnly'), run: () => { app.renderHome(); setTimeout(() => document.getElementById('favoritesOnly')?.click(), 80); } },
      { label: I18n.t('continueWatching'), run: () => app.renderHome() },
      { label: I18n.t('crtLabel'), run: () => { app.goBroadcast(); setTimeout(() => document.getElementById('broadcastCrtBtn')?.click(), 120); } },
      { label: I18n.t('wakeLock'), run: () => { app.goBroadcast(); setTimeout(() => document.getElementById('broadcastWakeBtn')?.click(), 120); } },
      { label: I18n.t('channelUp'), run: () => { app.goBroadcast(); setTimeout(() => this.surfChannel(1), 150); } },
      { label: I18n.t('channelDown'), run: () => { app.goBroadcast(); setTimeout(() => this.surfChannel(-1), 150); } },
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
      } else if (e.key === '[' && view === 'broadcast') this.surfChannel(-1);
      else if (e.key === ']' && view === 'broadcast') this.surfChannel(1);
      else if ((e.key === 'd' || e.key === 'D') && view === 'video') this.app.toggleDub();
      else if ((e.key === 'k' || e.key === 'K') && view === 'video') {
        const snap = DubEngine.snapshot();
        if (snap?.state === 1) DubEngine.pauseMain(); else DubEngine.playMain?.();
      } else if (e.key === 'ArrowRight' && view === 'video') {
        const snap = DubEngine.snapshot(); if (snap) DubEngine.seekMain(snap.time + (document.dir === 'rtl' ? -10 : 10));
      } else if (e.key === 'ArrowLeft' && view === 'video') {
        const snap = DubEngine.snapshot(); if (snap) DubEngine.seekMain(snap.time + (document.dir === 'rtl' ? 10 : -10));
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

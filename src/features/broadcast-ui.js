// Broadcast chrome, loaded with the broadcast route only: the
// «التحكم» toggle + thin bar below the frame (CRT, keep-awake,
// CH+/CH-), the fullscreen square, and the green channel OSD.
// Behaviour and appearance are identical to the pre-split code;
// it simply no longer downloads/parses on the home route.
import { I18n } from '../data/i18n.js';
import { ICONS } from '../ui/icons.js';
import { STORAGE_KEYS } from '../core/config.js';
import { PROGRAMMES } from '../data/programmes.js';

export const BroadcastUI = {
  ctx: null,
  _wakeLock: null,
  _osdTimer: null,

  init(ctx) {
    this.ctx = ctx;
    this._broadcastControlBar();
    this._programmesCrumb();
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
          this.ctx.toast(I18n.t('wakeLockOff'));
        } else if ('wakeLock' in navigator) {
          this._wakeLock = await navigator.wakeLock.request('screen');
          btn.classList.add('is-on');
          btn.setAttribute('aria-pressed', 'true');
          this.ctx.toast(I18n.t('wakeLockOn'), 'success');
          this._wakeLock.addEventListener('release', () => {
            this._wakeLock = null;
            btn.classList.remove('is-on');
            btn.setAttribute('aria-pressed', 'false');
          });
        } else this.ctx.toast(I18n.t('wakeLockOff'), 'error');
      } catch { this.ctx.toast(I18n.t('wakeLockOff'), 'error'); }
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
            else this.ctx.toast(I18n.t('fullscreenUnsupported'), 'error');
          }
        }
      } catch { this.ctx.toast(I18n.t('fullscreenUnsupported'), 'error'); }
      syncFs();
    });
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    syncFs();

    frame.append(toggle, fsBtn);
    frame.after(slot);
    this._channelOsd(); // OSD slot sits below the bar, ready before first CH
    // Fill labels immediately (deep-link entry may not refresh first).
    try { this.ctx.refresh(); } catch {}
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
      const { Broadcast } = await import('./broadcast.js');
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

  // --- programmes: mirrored twin of the back element, opposite side ---
  // Exactly the same design as «الرجوع / البث», mirrored: «البرامج»
  // where «البث» sits, «القائمة» pill where «الرجوع» sits, arrow flipped.
  _programmeLogo(id) {
    if (id === 'spies') {
      // Recognisable mini badge drawn in site style (pink heart +
      // spy shades), no downloaded artwork.
      return `<svg class="programme-logo programme-logo-spies" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path d="M24 42S6 30.5 6 17.8C6 10.9 11 6 17.2 6c3 0 5.4 1.4 6.8 3.6C25.4 7.4 27.8 6 30.8 6 37 6 42 10.9 42 17.8 42 30.5 24 42 24 42Z" fill="#ec2e7e"/>
        <path d="M11 19h26l-2.2 7.2a4 4 0 0 1-3.8 2.8h-3.4a4 4 0 0 1-3.8-2.8L24 25l-.8 1.2a4 4 0 0 1-3.8 2.8H16a4 4 0 0 1-3.8-2.8L11 19Z" fill="#14161c"/>
        <circle cx="17.5" cy="22.5" r="1.7" fill="#fff"/><circle cx="30.5" cy="22.5" r="1.7" fill="#fff"/>
      </svg>`;
    }
    return `<svg class="programme-logo programme-logo-house" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M8 22 24 8l16 14v16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V22Z" fill="none" stroke="#f5f7fa" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M11 34c4-3 8 2 13-1s8 1 13-2v7a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-4Z" fill="#d92323"/>
      <path d="m21 19 8 5-8 5v-10Z" fill="#f5f7fa"/>
    </svg>`;
  },

  _programmesCrumb() {
    const crumb = document.getElementById('breadcrumb');
    if (!crumb || document.getElementById('programmesCrumb')) return;
    const wrap = document.createElement('div');
    wrap.className = 'breadcrumb programmes-crumb';
    wrap.id = 'programmesCrumb';
    wrap.innerHTML = `
      <span data-enh-i18n="programmes">${I18n.t('programmes')}</span>
      <button type="button" class="back-btn programmes-btn" id="programmesBtn"
        aria-haspopup="dialog" aria-expanded="false">
        <span class="back-btn-label" data-enh-i18n="programmesMenu">${I18n.t('programmesMenu')}</span>
        <span class="back-btn-chip" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>
        </span>
      </button>`;
    // Row: back element at start, programmes twin at the opposite end.
    const row = document.createElement('div');
    row.className = 'breadcrumb-row';
    crumb.replaceWith(row);
    row.append(crumb, wrap);
    wrap.querySelector('#programmesBtn')
      .addEventListener('click', () => this._openProgrammesMenu());
    try { this.ctx.refresh(); } catch {}
  },

  async _openProgrammesMenu() {
    const btn = document.getElementById('programmesBtn');
    let currentId = 'classic';
    try {
      const { Broadcast } = await import('./broadcast.js');
      currentId = Broadcast.programme?.id ?? 'classic';
    } catch {}
    document.getElementById('programmesDialog')?.remove();
    const dlg = document.createElement('dialog');
    dlg.id = 'programmesDialog';
    dlg.className = 'enh-dialog programmes-dialog';
    dlg.setAttribute('aria-label', I18n.t('chooseProgramme'));
    dlg.innerHTML = `
      <div class="enh-dialog-head">
        <span class="dialog-mark"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-broadcast"></use></svg></span>
        <h2>${I18n.t('programmes')}</h2>
        <button type="button" class="dialog-close" data-close aria-label="Close">${ICONS.close ?? '×'}</button>
      </div>
      <div class="programme-list" role="listbox" aria-label="${I18n.t('chooseProgramme')}">
        ${PROGRAMMES.map((p) => `
          <button type="button" class="programme-item${p.id === currentId ? ' is-active' : ''}"
            role="option" aria-selected="${p.id === currentId}" data-programme="${p.id}">
            ${this._programmeLogo(p.logo)}
            <span class="programme-item-main">
              <span class="programme-item-title">${I18n.t(p.titleKey)}</span>
              <span class="programme-item-meta">${p.episodes} ${I18n.t('programmeEpisodes')}</span>
            </span>
            ${p.main ? `<span class="programme-main-badge">${I18n.t('mainProgramme')}</span>` : ''}
            ${p.id === currentId ? `<span class="programme-live-dot" aria-hidden="true"></span>` : ''}
          </button>`).join('')}
      </div>`;
    document.body.append(dlg);
    const close = () => { dlg.close(); dlg.remove(); btn?.setAttribute('aria-expanded', 'false'); btn?.focus(); };
    dlg.querySelector('[data-close]').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.querySelectorAll('[data-programme]').forEach((item) => {
      item.addEventListener('click', async () => {
        const id = item.dataset.programme;
        close();
        if (id === currentId) return;
        try {
          const { Broadcast } = await import('./broadcast.js');
          await Broadcast.switchProgramme(id);
        } catch {}
      });
    });
    btn?.setAttribute('aria-expanded', 'true');
    dlg.showModal();
    dlg.querySelector('.programme-item.is-active')?.focus();
  },
};

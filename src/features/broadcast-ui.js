// Broadcast chrome, loaded with the broadcast route only: the
// «التحكم» toggle + thin bar below the frame (CRT, keep-awake,
// CH+/CH-), the fullscreen square, and the green channel OSD.
// Behaviour and appearance are identical to the pre-split code;
// it simply no longer downloads/parses on the home route.
import { I18n } from '../data/i18n.js';
import { ICONS } from '../ui/icons.js';
import { STORAGE_KEYS } from '../core/config.js';

export const BroadcastUI = {
  ctx: null,
  _wakeLock: null,
  _osdTimer: null,

  init(ctx) {
    this.ctx = ctx;
    this._broadcastControlBar();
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
};

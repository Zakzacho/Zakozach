import { STORAGE_KEYS } from './config.js?v=20261222-13';
import { escapeHtml } from './logic.js?v=20261222-13';
import { I18n } from './i18n.js?v=20261222-13';

export const Utils = {
  escapeHtml,

  timeAgo(ts) {
    const time = Number(ts);
    if (!Number.isFinite(time)) return '';
    const minutes = Math.floor((Date.now() - time) / 60_000);
    if (minutes < 1) return I18n.t('justNow');
    if (minutes < 60) return I18n.t('minutesAgo', { count: minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return I18n.t('hoursAgo', { count: hours });
    return I18n.t('daysAgo', { count: Math.floor(hours / 24) });
  },

  clientId() {
    let id = localStorage.getItem(STORAGE_KEYS.clientId);
    if (!id) {
      id = globalThis.crypto?.randomUUID?.()
        ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(STORAGE_KEYS.clientId, id);
    }
    return id;
  },

  status(message, type = 'info') {
    const el = document.getElementById('statusMessage');
    if (!el) return;
    el.textContent = message;
    el.className = `status-message ${type} show`;
    clearTimeout(this._statusTimer);
    this._statusTimer = setTimeout(() => el.classList.remove('show'), 4000);
  },

  playHaptic() {
    navigator.vibrate?.(30);
  },
};

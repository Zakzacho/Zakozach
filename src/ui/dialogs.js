// Shortcuts help + command palette dialogs, loaded on first use
// (? / Ctrl+K / footer button) instead of on every page load.
import { I18n } from '../data/i18n.js';
import { ICONS } from './icons.js';
import { escapeHtml, matchesQuery } from '../core/logic.js';

const esc = escapeHtml;

export const Dialogs = {
  ctx: null,

  init(ctx) {
    this.ctx = ctx;
    this._dialogs();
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
    const app = this.ctx.app;
    const cmds = [
      { label: I18n.t('navHome'), run: () => app.renderHome() },
      { label: I18n.t('navSeries'), run: () => app.goLibrary() },
      { label: I18n.t('navBroadcast'), run: () => app.goBroadcast() },
      { label: I18n.t('shortcutsTitle'), run: () => this.openShortcuts() },
      { label: I18n.t('favoritesOnly'), run: () => { app.renderHome(); setTimeout(() => document.getElementById('favoritesOnly')?.click(), 80); } },
      { label: I18n.t('continueWatching'), run: () => app.renderHome() },
      { label: I18n.t('crtLabel'), run: async () => { await app.goBroadcast(); document.getElementById('broadcastCrtBtn')?.click(); } },
      { label: I18n.t('wakeLock'), run: async () => { await app.goBroadcast(); document.getElementById('broadcastWakeBtn')?.click(); } },
      { label: I18n.t('channelUp'), run: async () => { await app.goBroadcast(); this.ctx.surfChannel(1); } },
      { label: I18n.t('channelDown'), run: async () => { await app.goBroadcast(); this.ctx.surfChannel(-1); } },
    ];
    for (const series of app.library.series) {
      cmds.push({ label: `${I18n.t(series.titleKey)} — ${I18n.t('viewEpisodes')}`,
        run: () => app.viewSeries(series.id) });
      for (const ep of series.episodes) {
        cmds.push({ label: `${ep.titleKey ? I18n.t(ep.titleKey) : I18n.t('episodeTitle', { n: String(ep.n).padStart(2, '0') })} — ${I18n.t('watchNow')}`,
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
    this.ctx.refresh();
    const dlg = document.getElementById('shortcutsDialog');
    if (dlg && !dlg.open) dlg.showModal();
  },
  openPalette() {
    this.ctx.refresh();
    const dlg = document.getElementById('commandDialog');
    const input = document.getElementById('commandInput');
    if (input) { input.value = ''; input.placeholder = I18n.t('commandPlaceholder'); }
    this._renderCommands('');
    if (dlg && !dlg.open) dlg.showModal();
    input?.focus();
  },
};

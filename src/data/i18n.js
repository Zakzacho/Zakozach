// Darnafull translator. One language dictionary is loaded at a time
// (dynamic import per language); the other three never download until
// the visitor switches. Interpolation is {{var}} and plurals use
// Intl.PluralRules with _zero/_one/_two/_few/_many/_other suffixes —
// everything the UI needs, with no third-party i18n library.
import { STORAGE_KEYS } from '../core/config.js';

export const SUPPORTED_LANGUAGES = Object.freeze(['ar', 'en', 'fr', 'ja']);
const RTL_LANGUAGES = new Set(['ar']);
const LOADERS = {
  ar: () => import('./i18n/ar.js'),
  en: () => import('./i18n/en.js'),
  fr: () => import('./i18n/fr.js'),
  ja: () => import('./i18n/ja.js'),
};
// Font families per language: Cairo ships in the initial stylesheet;
// Inter / Noto Sans JP load on first use so Arabic-first visitors never
// pay for them. Same families/weights as before — appearance unchanged.
const FONT_CSS = {
  en: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap',
  fr: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap',
  ja: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;600;700&display=swap',
};
const loadedFonts = new Set();

export function loadLanguageFont(lang) {
  const href = FONT_CSS[lang];
  if (!href || loadedFonts.has(href)) return;
  loadedFonts.add(href);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.append(link);
}

export const I18n = {
  language: 'ar',
  _langToken: 0,
  _dict: null,
  _cache: new Map(),

  async _load(lang) {
    if (!this._cache.has(lang)) {
      const mod = await LOADERS[lang]();
      this._cache.set(lang, mod.default);
    }
    return this._cache.get(lang);
  },

  async init() {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    this.language = SUPPORTED_LANGUAGES.includes(saved) ? saved : 'ar';
    loadLanguageFont(this.language);
    try { this._dict = await this._load(this.language); }
    catch (e) {
      console.error('Language load failed, falling back to Arabic', e);
      this.language = 'ar';
      this._dict = await this._load('ar').catch(() => ({}));
    }
    this.translatePage();
  },

  t(key, options = {}) {
    if (!this._dict) return ''; // before init resolves; refreshed after
    const dict = this._dict;
    let text = dict[key];
    if (text == null && typeof options.count === 'number') {
      const category = new Intl.PluralRules(this.language).select(options.count);
      text = dict[`${key}_${category}`] ?? dict[`${key}_other`] ?? dict[key];
    }
    if (text == null) {
      console.error(`Translation key not found: "${key}"`);
      return key;
    }
    return String(text).replace(/\{\{(\w+)\}\}/g, (_, name) =>
      options[name] != null ? String(options[name]) : '');
  },

  translateElement(element) {
    if (!element) return;
    const contentKey = element.getAttribute('data-i18n-content');
    if (contentKey) element.setAttribute('content', this.t(contentKey));

    const key = element.getAttribute('data-i18n');
    if (key && element.tagName !== 'INPUT' && element.tagName !== 'TEXTAREA') {
      const count = element.getAttribute('data-i18n-count');
      element.textContent = this.t(key, count ? { count: Number(count) } : {});
    }
    const placeholderKey = element.getAttribute('data-i18n-placeholder');
    if (placeholderKey) element.placeholder = this.t(placeholderKey);
    const titleKey = element.getAttribute('data-i18n-title');
    if (titleKey) element.title = this.t(titleKey);
    const ariaKey = element.getAttribute('data-i18n-aria');
    if (ariaKey) element.setAttribute('aria-label', this.t(ariaKey));
  },

  translatePage() {
    document
      .querySelectorAll('[data-i18n], [data-i18n-content], [data-i18n-placeholder], [data-i18n-title], [data-i18n-aria]')
      .forEach((el) => this.translateElement(el));
    const root = document.documentElement;
    root.lang = this.language;
    root.dir = RTL_LANGUAGES.has(this.language) ? 'rtl' : 'ltr';
    root.dataset.lang = this.language;
  },

  /** Change language and refresh text only; never rebuild the player. */
  async changeLanguage(lang, onChanged) {
    if (!SUPPORTED_LANGUAGES.includes(lang) || lang === this.language) {
      this.translatePage();
      return;
    }
    loadLanguageFont(lang);
    const token = ++this._langToken;
    let dict;
    try { dict = await this._load(lang); }
    catch (e) { console.error('Language load failed', e); return; }
    if (token !== this._langToken) return; // a newer switch won
    this._dict = dict;
    this.language = lang;
    localStorage.setItem(STORAGE_KEYS.language, lang);
    this.translatePage();
    onChanged?.(lang);
  },
};

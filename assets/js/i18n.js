import { i18nResources } from './translations.js?v=20261222-13';
import { STORAGE_KEYS } from './config.js?v=20261222-13';

export const SUPPORTED_LANGUAGES = Object.freeze(['ar', 'en', 'fr', 'ja']);
const RTL_LANGUAGES = new Set(['ar']);

/**
 * Thin wrapper around i18next (loaded from CDN) with a small built-in
 * fallback so the interface still renders if the CDN is unreachable.
 * Plurals use i18next v23 suffixes (_one/_other/...).
 */
export const I18n = {
  language: 'ar',
  _ready: false,

  async init() {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    this.language = SUPPORTED_LANGUAGES.includes(saved) ? saved : 'ar';
    const lib = globalThis.i18next;
    if (lib && !lib.isInitialized) {
      try {
        await lib.init({
          lng: this.language,
          fallbackLng: 'ar',
          supportedLngs: SUPPORTED_LANGUAGES,
          resources: i18nResources,
          interpolation: { escapeValue: false },
        });
      } catch (error) {
        console.error('i18next init failed, using fallback translator', error);
      }
    }
    this._ready = true;
    this.translatePage();
  },

  t(key, options = {}) {
    const lib = globalThis.i18next;
    if (lib?.isInitialized && lib.exists(key, options)) {
      return lib.t(key, options);
    }
    return this._fallbackT(key, options);
  },

  _fallbackT(key, options) {
    const dict = i18nResources[this.language]?.translation
      ?? i18nResources.ar.translation;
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
    this.language = lang;
    localStorage.setItem(STORAGE_KEYS.language, lang);
    const lib = globalThis.i18next;
    if (lib?.isInitialized) {
      try { await lib.changeLanguage(lang); } catch (e) { console.error(e); }
    }
    this.translatePage();
    onChanged?.(lang);
  },
};

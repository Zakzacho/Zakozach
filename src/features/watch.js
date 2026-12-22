// Watch-route chunk: dub player, comments and their form/keyboard
// ergonomics. Loaded when an episode opens (or prefetched on intent),
// so the home route never pays for it.
import { I18n } from '../data/i18n.js';
import { STORAGE_KEYS } from '../core/config.js';

export { DubEngine } from './player.js';
export { Comments } from './comments.js';

// --- comment form ergonomics ---
export function initCommentForm() {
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
}

export function initDubKeys() {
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
}

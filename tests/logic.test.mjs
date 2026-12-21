// Run with: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import {
  escapeHtml, dubSyncDecision, validateComment, resolvePendingComment, commentFlags,
} from '../assets/js/logic.js';
import { i18nResources } from '../assets/js/translations.js';

// Escaping covers attributes too.
assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');

// Dub sync: pause when main is not playing, seek only beyond threshold.
assert.deepEqual(
  dubSyncDecision({ mainState: 2, mainTime: 10, audioTime: 10, audioState: 1 }),
  { action: 'pause' });
assert.deepEqual(
  dubSyncDecision({ mainState: 3, mainTime: 10, audioTime: 10, audioState: 1 }),
  { action: 'pause' });
assert.deepEqual(
  dubSyncDecision({ mainState: 1, mainTime: 10, audioTime: 10.2, audioState: 1 }),
  { action: 'none' });
assert.deepEqual(
  dubSyncDecision({ mainState: 1, mainTime: 10, audioTime: 12, audioState: 1 }),
  { action: 'seek', time: 10 });
assert.deepEqual(
  dubSyncDecision({ mainState: 1, mainTime: 10, audioTime: 11.5, audioState: 2, manualOffset: 1.5 }),
  { action: 'play' });

// Comment validation.
assert.equal(validateComment({ text: '  ' }).ok, false);
assert.equal(validateComment({ name: 'x'.repeat(51), text: 'hi' }).errorKey, 'nameTooLong');
assert.equal(validateComment({ text: 'x'.repeat(501) }).errorKey, 'commentTooLong');
assert.deepEqual(validateComment({ name: ' ', text: ' hi ' }),
  { ok: true, name: null, text: 'hi' });

// Pending lock survives absence from the list, clears once approved.
assert.deepEqual(resolvePendingComment('7', []), { pendingId: '7', approvedId: null });
assert.deepEqual(resolvePendingComment('7', [{ commentId: 7 }]),
  { pendingId: null, approvedId: '7' });

// Admin badge trusts server flags only, never a client-sent id.
assert.equal(commentFlags({ clientId: 'anything' }, null).isAdmin, false);
assert.equal(commentFlags({ isAdmin: true }, null).isAdmin, true);
assert.equal(commentFlags({ commentId: '9' }, '9').isMine, true);
assert.equal(commentFlags({ isMine: true }, null).isMine, true);

// All four languages expose exactly the same keys.
const languages = Object.entries(i18nResources);
const base = new Set(Object.keys(languages[0][1].translation));
for (const [lang, resource] of languages) {
  const keys = new Set(Object.keys(resource.translation));
  assert.deepEqual([...keys].filter((k) => !base.has(k)), [], `${lang} extra keys`);
  assert.deepEqual([...base].filter((k) => !keys.has(k)), [], `${lang} missing keys`);
}

console.log('logic tests: all passed');

// Spatial navigation geometry: nearest element in the physical
// direction, RTL layouts included (no key flipping anywhere).
import assert from 'node:assert/strict';
import { pickNext, isBackKey, arrowDirection } from '../src/features/spatial-nav.js';

const rect = (id, left, top, width = 100, height = 50) => ({
  id, left, top, right: left + width, bottom: top + height, width, height,
});

// Episode list: full-width rows stacked vertically.
{
  const rows = [rect('r1', 0, 0, 800, 56), rect('r2', 0, 64, 800, 56),
    rect('r3', 0, 128, 800, 56), rect('footer', 0, 900, 120, 44)];
  assert.equal(pickNext(rows[0], rows.slice(1), 'down').id, 'r2');
  assert.equal(pickNext(rows[2], rows.slice(0, 2), 'up').id, 'r2');
  assert.equal(pickNext(rows[0], rows.slice(1), 'up'), null);
}

// RTL season chips: first chip is physically rightmost. ArrowLeft
// must reach the next chip (to its left), ArrowRight the previous.
{
  const chips = [rect('s5', 700, 0, 90, 40), rect('s4', 600, 0, 90, 40),
    rect('s3', 500, 0, 90, 40)];
  assert.equal(pickNext(chips[0], chips.slice(1), 'left').id, 's4');
  assert.equal(pickNext(chips[1], [chips[0], chips[2]], 'right').id, 's5');
  assert.equal(pickNext(chips[1], [chips[0], chips[2]], 'left').id, 's3');
}

// Grid: Down prefers the aligned card below over a nearer diagonal.
{
  const cards = [rect('a', 0, 0, 300, 200), rect('b', 320, 0, 300, 200),
    rect('c', 0, 220, 300, 200), rect('d', 320, 220, 300, 200)];
  assert.equal(pickNext(cards[0], cards.slice(1), 'down').id, 'c');
  assert.equal(pickNext(cards[0], cards.slice(1), 'right').id, 'b');
  assert.equal(pickNext(cards[3], cards.slice(0, 3), 'up').id, 'b');
  assert.equal(pickNext(cards[3], cards.slice(0, 3), 'left').id, 'c');
}

// Player dock: seek bar above, buttons below; Up from play reaches
// the seek bar, Right walks the button row.
{
  const seek = rect('seek', 20, 0, 760, 26);
  const play = rect('play', 20, 40, 48, 48);
  const mute = rect('mute', 80, 40, 48, 48);
  const fs = rect('fs', 732, 40, 48, 48);
  assert.equal(pickNext(play, [seek, mute, fs], 'up').id, 'seek');
  assert.equal(pickNext(play, [seek, mute, fs], 'right').id, 'mute');
  assert.equal(pickNext(seek, [play, mute, fs], 'down').id, 'play');
}

// Back / arrow key recognition, including TV remote codes.
assert.equal(isBackKey({ key: 'Escape' }), true);
assert.equal(isBackKey({ key: 'BrowserBack' }), true);
assert.equal(isBackKey({ key: 'Unidentified', keyCode: 461 }), true); // webOS
assert.equal(isBackKey({ key: 'Unidentified', keyCode: 10009 }), true); // Tizen
assert.equal(isBackKey({ key: 'Enter' }), false);
assert.equal(arrowDirection({ key: 'ArrowLeft' }), 'left');
assert.equal(arrowDirection({ key: 'Unidentified', keyCode: 40 }), 'down');
assert.equal(arrowDirection({ key: 'a' }), null);

console.log('spatial-nav tests passed');

// Direction cone: Left from the leftmost card must not jump
// diagonally to a header button; no candidate means stay put.
{
  const pokemon = rect('pokemon', 100, 300, 500, 300);
  const doraemon = rect('doraemon', 640, 300, 500, 300);
  const nav = rect('nav', 800, 0, 100, 40);
  assert.equal(pickNext(pokemon, [doraemon, nav], 'left'), null);
  assert.equal(pickNext(pokemon, [doraemon, nav], 'right').id, 'doraemon');
  // Down from a card with nothing below in its column reaches the
  // footer link aligned under it.
  const privacy = rect('privacy', 700, 900, 140, 30);
  assert.equal(pickNext(doraemon, [pokemon, privacy], 'down').id, 'privacy');
}

// Wide element above the cards must not steal ArrowLeft from the
// right card: the neighbouring card wins by edge geometry.
{
  const search = rect('search', 100, 100, 1040, 48);
  const doraemon = rect('doraemon', 640, 180, 500, 300);
  const pokemon = rect('pokemon', 100, 180, 500, 300);
  assert.equal(pickNext(doraemon, [search, pokemon], 'left').id, 'pokemon');
  assert.equal(pickNext(pokemon, [search, doraemon], 'right').id, 'doraemon');
  assert.equal(pickNext(doraemon, [search, pokemon], 'up').id, 'search');
}

// Darnafull simulated 24/7 broadcast — schedule engine.
// Pure logic, no DOM: given a fixed epoch and an ordered list of blocks
// (each with a direct file URL and its exact duration in seconds), it tells
// every visitor the same thing: which block is "on air" now and at what
// second to join it. When the archive ends it loops from the start.
// Adapted from the prepared engine in
// ~/workspace/proactivity/darnafull-broadcast/broadcast-schedule.js.

export function totalDuration(blocks) {
  return blocks.reduce((sum, b) => sum + b.durationSeconds, 0);
}

// Position in the broadcast at a given moment.
// epochMs: when block 0 started for the first time (fixed forever).
// Returns { index, offsetSec, remainingSec, nextIndex, cycle,
//           startMs, endMs } or null if the archive is empty.
export function positionAt(blocks, epochMs, nowMs = Date.now()) {
  const total = totalDuration(blocks);
  if (!blocks.length || total <= 0) return null;
  let elapsed = (nowMs - epochMs) / 1000;
  if (elapsed < 0) elapsed = 0;
  const cycle = Math.floor(elapsed / total);
  let pos = elapsed - cycle * total;
  for (let i = 0; i < blocks.length; i++) {
    const d = blocks[i].durationSeconds;
    if (pos < d) {
      return {
        index: i,
        offsetSec: pos,
        remainingSec: d - pos,
        nextIndex: (i + 1) % blocks.length,
        cycle,
        startMs: nowMs - pos * 1000,
        endMs: nowMs + (d - pos) * 1000,
      };
    }
    pos -= d;
  }
  // Floating-point edge: exactly at the end of the archive = start again.
  return {
    index: 0,
    offsetSec: 0,
    remainingSec: blocks[0].durationSeconds,
    nextIndex: 1 % blocks.length,
    cycle: cycle + 1,
    startMs: nowMs,
    endMs: nowMs + blocks[0].durationSeconds * 1000,
  };
}

// Every block slot intersecting [fromMs, toMs), in order, with real clock
// start/end times. Used for the schedule guide (past / live / upcoming).
// Each slot: { index, startMs, endMs, state: 'past'|'live'|'upcoming' }.
export function guideSlots(blocks, epochMs, fromMs, toMs, nowMs = Date.now()) {
  const total = totalDuration(blocks);
  if (!blocks.length || total <= 0 || toMs <= fromMs) return [];
  // Anchor on the slot containing fromMs, then walk forward.
  const anchor = positionAt(blocks, epochMs, fromMs);
  if (!anchor) return [];
  const out = [];
  let i = anchor.index;
  let t = anchor.startMs;
  // Safety cap: a tiny archive repeated over a long window.
  const maxSlots = Math.ceil((toMs - fromMs) / 1000 / Math.min(...blocks.map((b) => b.durationSeconds))) + 2;
  while (t < toMs && out.length <= maxSlots) {
    const endMs = t + blocks[i].durationSeconds * 1000;
    out.push({
      index: i,
      startMs: t,
      endMs,
      state: endMs <= nowMs ? 'past' : (t <= nowMs ? 'live' : 'upcoming'),
    });
    t = endMs;
    i = (i + 1) % blocks.length;
  }
  return out;
}

// The blocks airing in the next `hours`, starting from the one on air now.
export function upcoming(blocks, epochMs, nowMs = Date.now(), hours = 24) {
  const cur = positionAt(blocks, epochMs, nowMs);
  if (!cur) return [];
  return guideSlots(blocks, epochMs, cur.startMs, nowMs + hours * 3600 * 1000, nowMs);
}

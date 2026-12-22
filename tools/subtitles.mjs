// Darnafull subtitle sync tooling (offline, no dependencies).
//
//   node tools/subtitles.mjs convert <in.srt|in.vtt> <out.vtt>
//        [--offset <seconds>] [--scale <factor>] [--duration <seconds>]
//   node tools/subtitles.mjs validate <file.vtt> [--duration <seconds>]
//   node tools/subtitles.mjs template <archive-item> <mkv-file> <out.vtt>
//        [--stream <n>]
//
// convert:  SRT/VTT -> WebVTT, applying a constant offset (seconds,
//           may be negative, e.g. --offset -7.6 for S4E12/E14) and/or
//           a linear drift scale (cue times x factor, for a subtitle
//           authored against a slightly faster/slower cut). Cues that
//           would start before 0 are clamped/dropped with a warning.
// validate: cue count, overlaps, ordering, empty cues, first/last
//           cue and coverage against the episode duration.
// template: extract the embedded subtitle track's CUE TIMINGS ONLY
//           from an Archive MKV (ffmpeg over HTTPS, no full download)
//           and emit a WebVTT skeleton with the same timings and a
//           placeholder per cue — fill in the Arabic text 1:1 and
//           sync is exact by construction. Dialogue text is never
//           copied into the template.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function parseTimestamp(value) {
  const m = String(value).trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})$/);
  if (!m) return null;
  const [, h, min, s, ms] = m;
  return Number(h ?? 0) * 3600 + Number(min) * 60 + Number(s)
    + Number(ms.padEnd(3, '0')) / 1000;
}

export function formatTimestamp(seconds) {
  const totalMs = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(totalMs / 3600000);
  const min = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `${pad(h)}:${pad(min)}:${pad(s)}.${pad(ms, 3)}`;
}

// Parse SRT or WebVTT into [{ start, end, text }] (seconds).
export function parseCues(source) {
  const text = String(source).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const cues = [];
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n').filter((l) => l.trim() !== '');
    const timingAt = lines.findIndex((l) => l.includes('-->'));
    if (timingAt < 0) continue; // WEBVTT header, NOTE, cue ids handled below
    const [rawStart, rawEnd] = lines[timingAt].split('-->');
    const start = parseTimestamp(rawStart);
    const end = parseTimestamp(rawEnd.trim().split(/\s+/)[0]);
    if (start === null || end === null) continue;
    const body = lines.slice(timingAt + 1).join('\n').trim();
    cues.push({ start, end, text: body });
  }
  return cues;
}

// Shift/scale cue times; drop cues ending at/before 0, clamp starts.
export function alignCues(cues, { offset = 0, scale = 1 } = {}) {
  const warnings = [];
  const out = [];
  for (const cue of cues) {
    let start = cue.start * scale + offset;
    let end = cue.end * scale + offset;
    if (end <= 0) { warnings.push(`dropped cue ending at ${end.toFixed(3)}s (before 0)`); continue; }
    if (start < 0) { warnings.push(`clamped cue start ${start.toFixed(3)}s -> 0`); start = 0; }
    if (end <= start) end = start + 0.5;
    out.push({ start, end, text: cue.text });
  }
  return { cues: out, warnings };
}

export function toVtt(cues) {
  const body = cues.map((cue) =>
    `${formatTimestamp(cue.start)} --> ${formatTimestamp(cue.end)}\n${cue.text}`)
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

export function validateCues(cues, durationSeconds = null) {
  const problems = [];
  if (!cues.length) problems.push('no cues found');
  let overlaps = 0;
  let empty = 0;
  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    if (!cue.text) empty += 1;
    if (cue.end <= cue.start) problems.push(`cue ${i + 1}: end <= start`);
    if (i > 0 && cue.start < cues[i - 1].start) problems.push(`cue ${i + 1}: out of order`);
    if (i > 0 && cue.start < cues[i - 1].end) overlaps += 1;
  }
  if (empty) problems.push(`${empty} empty cue(s)`);
  const first = cues[0]?.start ?? null;
  const last = cues.length ? cues[cues.length - 1].end : null;
  if (durationSeconds && last !== null && last > durationSeconds + 1) {
    problems.push(`last cue ends ${last.toFixed(2)}s, beyond duration ${durationSeconds}s`);
  }
  return {
    ok: problems.length === 0,
    problems,
    count: cues.length,
    overlaps,
    first,
    last,
    coverage: durationSeconds && last !== null ? last / durationSeconds : null,
  };
}

function reportValidation(label, cues, duration) {
  const v = validateCues(cues, duration);
  console.log(`${label}: ${v.count} cues, first ${v.first?.toFixed(2)}s, `
    + `last end ${v.last?.toFixed(2)}s, overlaps ${v.overlaps}`
    + (v.coverage !== null ? `, coverage ${(v.coverage * 100).toFixed(1)}% of ${duration}s` : ''));
  for (const p of v.problems) console.log(`  ! ${p}`);
  return v;
}

function flagValue(args, name) {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

function cmdConvert(args) {
  const [input, output] = args.filter((a) => !a.startsWith('--')
    && a !== flagValue(args, '--offset') && a !== flagValue(args, '--scale')
    && a !== flagValue(args, '--duration'));
  if (!input || !output) throw new Error('usage: convert <in> <out.vtt> [--offset s] [--scale f] [--duration s]');
  const offset = Number(flagValue(args, '--offset') ?? 0);
  const scale = Number(flagValue(args, '--scale') ?? 1);
  const duration = flagValue(args, '--duration') ? Number(flagValue(args, '--duration')) : null;
  const parsed = parseCues(readFileSync(input, 'utf8'));
  const { cues, warnings } = alignCues(parsed, { offset, scale });
  for (const w of warnings) console.log(`  ! ${w}`);
  writeFileSync(output, toVtt(cues));
  console.log(`converted ${input} -> ${output} (offset ${offset}s, scale ${scale})`);
  const v = reportValidation('result', cues, duration);
  if (!v.ok) process.exitCode = 1;
}

function cmdValidate(args) {
  const [input] = args.filter((a) => !a.startsWith('--') && a !== flagValue(args, '--duration'));
  if (!input) throw new Error('usage: validate <file.vtt> [--duration s]');
  const duration = flagValue(args, '--duration') ? Number(flagValue(args, '--duration')) : null;
  const v = reportValidation(input, parseCues(readFileSync(input, 'utf8')), duration);
  if (!v.ok) process.exitCode = 1;
}

// Timings-only skeleton from an Archive MKV's embedded subtitle track.
function cmdTemplate(args) {
  const positional = args.filter((a) => !a.startsWith('--') && a !== flagValue(args, '--stream'));
  const [item, file, output] = positional;
  if (!item || !file || !output) {
    throw new Error('usage: template <archive-item> <mkv-file> <out.vtt> [--stream n]');
  }
  const stream = flagValue(args, '--stream') ?? '0:s:0';
  const url = `https://archive.org/download/${item}/${encodeURIComponent(file)}`;
  console.log(`extracting cue timings from ${url} (streams the MKV; may take minutes)…`);
  const run = spawnSync('ffmpeg', ['-nostdin', '-v', 'error',
    '-reconnect', '1', '-reconnect_streamed', '1', '-reconnect_delay_max', '5',
    '-i', url, '-map', stream, '-f', 'srt', '-'],
  { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (run.status !== 0) {
    throw new Error(`ffmpeg failed (is ffmpeg installed?): ${run.stderr?.slice(0, 400)}`);
  }
  const cues = parseCues(run.stdout);
  if (!cues.length) throw new Error(`no subtitle cues found in ${file} stream ${stream}`);
  const skeleton = cues.map((cue, i) => ({
    start: cue.start, end: cue.end, text: `…${i + 1}`,
  }));
  writeFileSync(output, 'WEBVTT\nNOTE Timing template: cue times copied 1:1 from the '
    + 'embedded track of the Archive file. Replace each placeholder with the '
    + `Arabic line; keep timings unchanged.\n\n${toVtt(skeleton).slice('WEBVTT\n\n'.length)}`);
  console.log(`template ${output}: ${cues.length} cue timings from ${item}/${file}`);
  reportValidation('template', skeleton, null);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const [command, ...args] = process.argv.slice(2);
  try {
    if (command === 'convert') cmdConvert(args);
    else if (command === 'validate') cmdValidate(args);
    else if (command === 'template') cmdTemplate(args);
    else {
      console.error('usage: subtitles.mjs convert|validate|template ...');
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

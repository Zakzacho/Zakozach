#!/usr/bin/env python3
"""Balance VTT cue segmentation/timing across subtitles/.

Same balance applied to Pokémon Original ep001 (110 merged
mega-cues, median 10.2s -> ~2.2s median): a cue is re-segmented
only when it breaks the balance, everything else is left exactly
as authored, so sync that already works is not churned.

A cue breaks the balance when it stays on screen > 6s (signs and
songs merged into 10-535s cues) or carries > 84 characters (more
than two full lines). Such cues are split on sentence/comma/word
boundaries into <=42-char pieces, timed inside the original
window at a readable speed (ar 14 cps, en 16 cps, 1.1-4.5s each,
stretched at most x1.6, never > 6s); leftover window time becomes
a silence gap. Flash cues (< 0.8s) borrow following silence up to
1.1s when the next cue leaves room. Text is preserved word for
word; output cues are sorted by start time.

Usage: python3 tools/balance-vtt.py [--check] [--trim-ends] [dir ...]
  --check      report violations without writing (exit 1 if any)
  --trim-ends  also cap each cue's display time at its reading
               time (clamp(chars/cps, 1.2, 4) * 1.25 + 0.3s) so
               text disappears during silence instead of hanging
               until the next cue; dirs limit the run (default:
               every subtitles/*/ directory)
"""
import re, sys, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAX_CHARS = 42

def parse(text):
    cues = []
    for block in re.split(r"\n{2,}", text):
        lines = [l for l in block.split("\n") if l.strip()]
        ti = [i for i, l in enumerate(lines) if "-->" in l]
        if not ti:
            continue
        m = re.findall(r"(?:(\d+):)?(\d+):(\d+)\.(\d+)", lines[ti[0]])
        if len(m) != 2:
            continue
        f = lambda x: int(x[0] or 0) * 3600 + int(x[1]) * 60 + int(x[2]) + int(x[3]) / 1000
        cues.append([f(m[0]), f(m[1]), "\n".join(lines[ti[0] + 1:])])
    return cues

def split_long(seg):
    seg = seg.strip()
    if len(seg) <= MAX_CHARS:
        return [seg] if seg else []
    best = None
    for m in re.finditer(r"[,،;:]\s+|\s+[—–-]\s+", seg):
        left, right = seg[:m.start() + 1].strip(), seg[m.end():].strip()
        if left and right:
            score = abs(len(left) - len(seg) / 2)
            if best is None or score < best[0]:
                best = (score, left, right)
    if best and max(len(best[1]), len(best[2])) < len(seg):
        return split_long(best[1]) + split_long(best[2])
    words, pieces, cur = seg.split(), [], ""
    # A single unbroken token (laughter, a scream) longer than a
    # cue is chunked by characters.
    words = [chunk for w in words
             for chunk in ([w[i:i + MAX_CHARS] for i in range(0, len(w), MAX_CHARS)]
                           if len(w) > MAX_CHARS else [w])]
    for w in words:
        if cur and len(cur) + 1 + len(w) > MAX_CHARS:
            pieces.append(cur); cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        pieces.append(cur)
    return pieces

def segment(text):
    text = " ".join(text.split())
    parts = re.findall(r"[^.!?؟…]+(?:[.!?؟…]+[\"'»)]*)?\s*", text)
    pieces = []
    for p in parts:
        pieces += split_long(p.strip())
    if not pieces:
        pieces = split_long(text)
    lead = re.match(r"^\s*(\.{3}|…)\s*", text)
    if lead and pieces and not pieces[0].startswith((".", "…")):
        pieces[0] = f"{lead.group(1)}{pieces[0]}"
    merged, i = [], 0
    while i < len(pieces):
        cur = pieces[i]
        while i + 1 < len(pieces) and len(cur) < 14 and len(cur) + 1 + len(pieces[i + 1]) <= 48:
            cur = f"{cur} {pieces[i + 1]}"; i += 1
        merged.append(cur); i += 1
    if len(merged) > 1 and len(merged[-1]) < 10 and len(merged[-2]) + 1 + len(merged[-1]) <= 52:
        merged[-2] = f"{merged[-2]} {merged[-1]}"; merged.pop()
    return [p.replace(" “", "“").replace(" ”", "”") for p in merged]

def wrap(text, width=26):
    if len(text) <= width:
        return text
    words, best = text.split(), None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = abs(len(a) - len(b))
        if best is None or score < best[0]:
            best = (score, a, b)
    return f"{best[1]}\n{best[2]}" if best else text

def fmt(t):
    ms = int(round(t * 1000))
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d}.{ms%1000:03d}"

def balance(cues, cps, trim_ends=False):
    """Return (new_cues, stats). Only violating cues change."""
    stats = collections.Counter()
    out = []
    starts = [c[0] for c in cues]
    for idx, (start, end, text) in enumerate(cues):
        flat = " ".join(text.split())
        dur = end - start
        next_start = min((s for s in starts if s > start), default=None)
        if dur > 6 or len(flat) > 84:
            stats["resegmented"] += 1
            pieces = segment(flat)
            desired = [min(max(len(p) / cps, 1.1), 4.5) for p in pieces]
            total = sum(desired) + 0.08 * (len(pieces) - 1)
            # Dense cue in a short window may borrow following silence.
            eff_end = end
            if total > dur and next_start and next_start - 0.08 > end:
                eff_end = min(next_start - 0.08, start + total)
            window = max(eff_end - start, 0.5)
            if total < window:
                scale = min(window / total, 1.6) if total else 1
                desired = [min(d * scale, 6.0) for d in desired]
            elif total > window:
                desired = [max(d * window / total, 0.7) for d in desired]
                total = sum(desired) + 0.08 * (len(pieces) - 1)
                if total > window:
                    desired = [d * window / total for d in desired]
            t = start
            for p, d in zip(pieces, desired):
                out.append([t, min(t + d, eff_end), wrap(p)])
                t += d + 0.08
            stats["pieces"] += len(pieces)
        elif dur < 0.8 and next_start:
            new_end = min(start + 1.1, next_start - 0.08)
            if new_end - end >= 0.25:
                stats["flash_extended"] += 1
                out.append([start, new_end, text])
            else:
                out.append([start, end, text])
        else:
            if trim_ends:
                cap = min(max(len(flat) / cps, 1.2), 4.0) * 1.25 + 0.3
                if dur > cap + 0.01:
                    stats["ends_trimmed"] += 1
                    end = start + cap
            out.append([start, end, text])
    out.sort(key=lambda c: c[0])
    return out, stats

def main():
    check = "--check" in sys.argv
    trim_ends = "--trim-ends" in sys.argv
    dirs = [a for a in sys.argv[1:] if not a.startswith("--")]
    totals = collections.Counter()
    changed_files = 0
    paths = []
    for d in dirs or [str(ROOT / "subtitles")]:
        paths += sorted(pathlib.Path(d).glob("*.vtt")) if dirs else \
            sorted(pathlib.Path(d).glob("*/*.vtt"))
    for path in paths:
        lang = path.name.split(".")[-2]
        cps = 14 if lang == "ar" else 16
        cues = parse(path.read_text())
        # Iterate to a fixed point: re-segmentation can leave a
        # flash piece that then borrows following silence.
        new, stats = cues, collections.Counter()
        for _ in range(3):
            new, round_stats = balance(new, cps, trim_ends)
            if not round_stats:
                break
            stats.update(round_stats)
        if not stats:
            continue
        changed_files += 1
        totals.update(stats)
        if check:
            continue
        # Same letters/digits overall (segmentation may insert a
        # space after punctuation; sorting may reorder overlaps).
        chars = lambda cs: collections.Counter(
            re.sub(r"[^\w]", "", "".join(c[2] for c in cs), flags=re.UNICODE))
        assert chars(cues) == chars(new), f"{path}: text changed"
        body = "\n\n".join(f"{fmt(s)} --> {fmt(e)}\n{t}" for s, e, t in new)
        path.write_text(f"WEBVTT\n\n{body}\n")
    print(f"{'would change' if check else 'changed'} {changed_files} files: "
          f"{totals['resegmented']} cues re-segmented into {totals['pieces']}, "
          f"{totals['flash_extended']} flash cues extended, "
          f"{totals['ends_trimmed']} cue ends trimmed")
    if check and changed_files:
        sys.exit(1)

if __name__ == "__main__":
    main()

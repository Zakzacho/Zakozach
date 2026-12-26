#!/usr/bin/env python3
"""Generate English .en.vtt siblings from Arabic .ar.vtt files.

Used for PPG/Spies, which shipped Arabic MT subtitles only, so
every subtitled episode carries both Arabic and English tracks
like Doraemon/Pokémon. Translation is offline Argos ar->en
(ctranslate2 + sentencepiece from the mt venv); cue timings are
copied unchanged, then tools/balance-vtt.py re-segments any
English cue that breaks the balance limits.

Model dir: $ARGOS_AR_EN or ~/workspace/tmp/ar_en/ar_en
(the unzipped translate-ar_en .argosmodel package).
Usage: mt-venv/bin/python tools/translate-ar-en.py subtitles/ppg subtitles/spies
"""
import os, re, sys, pathlib

BASE = pathlib.Path(os.environ.get(
    "ARGOS_AR_EN", pathlib.Path.home() / "workspace/tmp/ar_en/ar_en"))

# Pre-MT name substitution: Argos copies Latin names through,
# while transliterated Arabic names get mangled or dropped.
NAMES = [
    ("فتيات القوة", "Powerpuff Girls"),
    ("المادة إكس", "Chemical X"),
    ("موجو جوجو", "Mojo Jojo"),
    ("بلوسوم", "Blossom"),
    ("بابلز", "Bubbles"),
    ("باتركاب", "Buttercup"),
    ("يوتونيوم", "Utonium"),
    ("تاونزفيل", "Townsville"),
    ("موجو", "Mojo"),
    ("كلوفر", "Clover"),
    ("أليكس", "Alex"),
    ("ووب", "WOOHP"),
]

# Post-MT glossary: names/terms Argos mangles.
FIXES = [
    (r"\bYotonium\b", "Utonium"),
    (r"\b(?:Article|Substance|Matter|Material) X\b", "Chemical X"),
    (r"\bgirls of power\b", "Powerpuff Girls"),
    (r"\bPower Girls\b", "Powerpuff Girls"),
    (r"\bBharrat\b", "Spice"),
    (r"\bBlossoms\b", "Blossom"),
    (r"\bButtercup's\b", "Buttercup's"),
    (r"\bMojo Jojo\b", "Mojo Jojo"),
    (r"\bTownesville\b", "Townsville"),
    (r"\bWohp\b", "WOOHP"),
    (r"\bWhoop\b", "WOOHP"),
]

def parse(text):
    cues = []
    for block in re.split(r"\n{2,}", text):
        lines = [l for l in block.split("\n") if l.strip()]
        ti = [i for i, l in enumerate(lines) if "-->" in l]
        if ti:
            cues.append((lines[ti[0]], " ".join(lines[ti[0] + 1:])))
    return cues

def wrap(text, width=42):
    if len(text) <= width:
        return text
    words, best = text.split(), None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = abs(len(a) - len(b))
        if best is None or score < best[0]:
            best = (score, a, b)
    return f"{best[1]}\n{best[2]}" if best else text

def main():
    import ctranslate2
    import sentencepiece as spm
    sp = spm.SentencePieceProcessor(model_file=str(BASE / "sentencepiece.model"))
    tr = ctranslate2.Translator(str(BASE / "model"), device="cpu",
                                inter_threads=2, intra_threads=2,
                                compute_type="int8")
    files = []
    for arg in sys.argv[1:]:
        p = pathlib.Path(arg)
        files += sorted(p.glob("*.ar.vtt")) if p.is_dir() else [p]

    # Translate each unique Arabic cue once.
    per_file = {f: parse(f.read_text()) for f in files}
    unique = sorted({t for cues in per_file.values() for _, t in cues
                     if re.search(r"[\u0600-\u06FF]", t)})
    print(f"{len(files)} files, {len(unique)} unique Arabic cues")
    translated = {}
    for i in range(0, len(unique), 256):
        batch = unique[i:i + 256]
        prepared = []
        for t in batch:
            for ar, en in NAMES:
                t = t.replace(ar, en)
            prepared.append(t)
        tok = [sp.encode(t, out_type=str) for t in prepared]
        out = tr.translate_batch(tok, beam_size=4, max_decoding_length=160,
                                 repetition_penalty=1.1)
        for t, o in zip(batch, out):
            en = sp.decode(o.hypotheses[0]).strip() if o.hypotheses else ""
            for pat, rep in FIXES:
                en = re.sub(pat, rep, en)
            translated[t] = en or t
        print(f"  {min(i + 256, len(unique))}/{len(unique)}", flush=True)

    for f, cues in per_file.items():
        body = "\n\n".join(
            f"{timing}\n{wrap(translated.get(t, t))}" for timing, t in cues)
        out_path = f.with_name(f.name.replace(".ar.vtt", ".en.vtt"))
        out_path.write_text(f"WEBVTT\n\n{body}\n")
    print(f"wrote {len(files)} .en.vtt files")

if __name__ == "__main__":
    main()

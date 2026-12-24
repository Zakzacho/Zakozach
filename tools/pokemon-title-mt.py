#!/usr/bin/env python3
"""Offline EN->AR title MT for tools/pokemon-manifest.mjs.

Reads a JSON list of English titles on stdin, writes a JSON list of
Arabic translations on stdout. Uses the Argos en_ar model + venv from
the Pokémon data phase (~/workspace/pokemon/later/tools); exits 2 if
that phase is absent so the converter can fail loudly instead of
emitting Latin titles into the Arabic UI.
"""
import json, os, sys

TOOLS = os.path.expanduser('~/workspace/pokemon/later/tools')
if not os.path.isdir(TOOLS):
    print('argos phase missing', file=sys.stderr)
    sys.exit(2)
sys.path.insert(0, TOOLS)
from mt_argos import ensure_model  # noqa: E402
import ctranslate2  # noqa: E402
import sentencepiece as spm_lib  # noqa: E402

titles = json.load(sys.stdin)
model_path, spm_path = ensure_model()
sp = spm_lib.SentencePieceProcessor(model_file=spm_path)
tr = ctranslate2.Translator(model_path, device='cpu', inter_threads=1,
                            intra_threads=2, compute_type='int8')
tok = [sp.encode(t, out_type=str) for t in titles]
out = tr.translate_batch(tok, beam_size=4, max_decoding_length=128,
                         repetition_penalty=1.1)
print(json.dumps([sp.decode(o.hypotheses[0]) if o.hypotheses else ''
                  for o in out], ensure_ascii=False))

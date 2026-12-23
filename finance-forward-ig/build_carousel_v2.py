#!/usr/bin/env python3
"""Finance Forward Instagram carousel builder.
Usage: python3 build_carousel_v2.py piece.json outdir
The slides are drawn by ../finance-forward-design (Node and Playwright). piece.json keys:
  k  column name, e.g. "THE WATCHLIST"
  t  headline as a list of short lines
  d  one-sentence dek
  n  EITHER three [number, label] pairs (first is the hero stat) ...
  l  ... OR a list of 3-7 short items, with lk = title for that slide
  v  the author's view, at most 30 words
  vk optional label for slide 3 (default "My view")
  date  optional publication date, YYYY-MM-DD, which sets the color (default today, Pacific time)
  src   optional source line for slide 2
If a story file has the same article headline, its checked card, numbers, view and color are used instead.
Writes 1.png, 2.png, 3.png (1080x1350) into outdir. Exits with an error if a check fails; look at all three slides.
"""
import pathlib, subprocess, sys

if len(sys.argv) != 3:
    sys.exit(__doc__)
tool = pathlib.Path(__file__).resolve().parents[1] / "finance-forward-design" / "classic.mjs"
sys.exit(subprocess.run(["node", str(tool), "carousel", sys.argv[1], sys.argv[2]]).returncode)

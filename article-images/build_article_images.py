#!/usr/bin/env python3
"""Finance Forward article image builder (cover + bar chart), 1456 px wide.
Usage: python3 build_article_images.py <folder>/spec.json <folder>
The images are drawn by ../finance-forward-design (Node and Playwright). New pieces should use a story file there.
spec.json keys:
  prefix   file prefix, e.g. "bricks"
  kicker   column name
  title    list of 1-2 headline lines
  dek      list of 1-2 short lines under the headline
  stats    exactly four [number, label line 1, label line 2]; the first is the big one
  sources  one short sources line
  date     optional publication date, YYYY-MM-DD, which sets the color (default: the date in the folder name, then today)
  chart    optional: {"name", "title", "subtitle", "note",
            "rows": [[label, value, text, "blue"|"gold"|"grey"], ...]}  (3 to 6 rows; the "gold" row is highlighted)
Writes <prefix>-cover.png (1456x816) and <prefix>-<chart name>.png.
Every number must come from the piece's numbers ledger. Open both PNGs and check nothing is cut off.
"""
import pathlib, subprocess, sys

if len(sys.argv) != 3:
    sys.exit(__doc__)
tool = pathlib.Path(__file__).resolve().parents[1] / "finance-forward-design" / "classic.mjs"
sys.exit(subprocess.run(["node", str(tool), "article", sys.argv[1], sys.argv[2]]).returncode)

# Finance Forward image system

Approved by Abhi on December 23, 2026. Abhi still approves each piece before it posts.

- `brand.json` holds every color, font and size. No other file contains a color value, except the original seal files in `artwork/`.
- Colors rotate by week. `rotation` in `brand.json` lists the seven colors, and a story's `date` decides which one its column wears. Change the list or the step there.
- Never show the rotation colors side by side as a strip. One column color per image; shared items such as the email banner use navy.
- `stories/*.json` holds one story each: publication date, column, headline, big idea, split, drawing, carousel slides, numbers with source and as-of date, alt text. Text refers to numbers as `{{id}}`, so correcting a number once corrects every image. `status` marks a story made before its article was written.
- `art/*.mjs` holds the drawings. `page.mjs` holds the layouts and the check that runs on every image. `chart.mjs` draws in-article bar charts, solid for actual and hatched for expected.
- The Substack cover is 3:2 (1456x970), the shape Substack's homepage uses, and keeps everything that matters in the middle 762 pixels so the wider link preview does not cut it.
- `node render.mjs` renders the card, Substack cover, link preview, carousel slides 2 and 3, figures, chart data and alt text into `out/`. `node render.mjs five-gates` renders one story.
- `node classic.mjs carousel piece.json outdir` and `node classic.mjs article spec.json outdir` take the older input files. If a story file has the same article headline, the carousel opens with its drawn card and uses its color. Otherwise the headline fills the first slide.

Rendering stops on a missing source or date, a number typed by hand, an em dash, advice wording, or contrast under 4.5 to 1. It reports text that is cut off, overlapping or too small, and exits with an error. It cannot judge whether the drawing is clear, so look at each image at full size and at 360 pixels wide.

Leave the split out unless the article states a real disagreement, and leave `slides.view` out until the article has a view to quote. Needs Node and Playwright.

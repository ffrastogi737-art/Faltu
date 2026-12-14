# New topic / brand style template
Copy `_template.json` -> `<name>.json` and this file -> `<name>.md`, edit, then in `Raw Footage/Project N/project.json` write `{"style": "<name>"}`. Without a style the neutral `brand-kit.md` is used.

## Fill in (delete what you do not need)
- **Name / topic:** 
- **Look:** caption colour + highlight colour, font (Archivo Black is bundled; others need a font file in `editor/remotion/fonts/`), card colour (glass fill), sizes: change the matching keys in `<name>.json` (`captions`, `glass_card`, `colors`).
- **Highlight words:** `highlight_words` list in the JSON (brand words that get the highlight colour).
- **End CTA (only if the owner wants one):** set `cta` in the JSON (`text`, `highlight`, `highlight_color`, `fill`, `size_px`, `y_pct`). Leave `null` for none.
- **Forbidden words:** `forbidden.price_words` (cut automatically from the video, e.g. when a no-price rule exists), `forbidden.claim_words` (flagged as warnings).
- **Standing rules of this brand (text):** 
- **Language:** spoken / on-screen:

Universal rules in `brand-kit.md` section 7 always apply on top.

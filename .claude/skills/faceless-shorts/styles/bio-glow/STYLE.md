# bio-glow: one person, and the inside of their own body, 9:16 (built 25 Dec 2026 for 102-sunburn-delay-v2)
Body topics. The topic must be readable with the sound off: the first frame is the person with the problem on them (red back, tan lines), then the camera goes into the skin.
- **Engine:** plain 2D canvas, no WebGL: gradients, `lighter` glows, Voronoi cells (`CELLS`), 20 s renders in about 30 s without a GPU.
- **World (`src/shots.js`):** `sky(d)` day to night, `person({b burn, d daylight, front, glasses, ouch})`, `skin(cam, {hurt, chem, wide, guard, uv})` = sky strip, cells, dermis, vessel in one drawing, `dna`, `hill` (a curve over real hours, the sky behind it shows day and night). `CUTS` = the film; scenes change by a round opening from the middle.
- **Every line changes the body:** rays hit, DNA breaks, cells leak, the vessel widens, white cells climb out. No label on a still picture, no icons in circles, no boxes.
- **Caption:** Bricolage Grotesque, sentence case, two centred lines at y 1400, the spoken word glows amber. Never a third line (the subscribe pill starts at 1625).
- **Loop:** the last half second is the first scene again.
- **New script:** keep the engine, draw the new organ and the new person pose. Do NOT reuse the back / skin / DNA set: the look check compares frames.
- **Render:** without Chrome `NODE_CANVAS=<folder of @napi-rs/canvas> node tools/render_node.mjs video renders/raw.mp4` (no sound).

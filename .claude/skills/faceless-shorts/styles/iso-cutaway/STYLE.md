# iso-cutaway: one isometric 3D machine the camera travels through, 9:16 (built 24 Dec 2026 for 101-salty-thirst-v2)
Body or machine topics where something moves from place to place. No cuts, no wipes, no icons in circles, no title box: one continuous camera through rooms that stay where they are.
- **Engine:** plain 2D canvas (`src/iso.js`: camera with a small yaw, `prism`, `box`, `cube`, `cyl`, `ball`, `extrude`, standing 3D `letters`, `plane` / `paint` for text on walls). No WebGL, so it is fast: 20 s renders in about 30 s without a GPU.
- **World (`src/shots.js`):** each room is one function drawn back to front; the story is a few pure functions of time (`salt`, `shrunk`, `alarm`, `water`) set on the spoken words with `Wd()`. Camera = the list `M` in `camera()`: from, to, x, y, z, zoom, yaw. Every line has one physical action (a block crushes the wrong claim, cells shrink, a valve turns), never a label on a still picture.
- **Colour:** soft two-colour backdrop that changes with the room (cream, coral, lilac, red alarm, mint, sky). Three-tone shading, no black outlines.
- **Caption:** sentence at the TOP LEFT, dark ink, the spoken word on a red tile (`src/main.js`). Nothing else may stand above y 420.
- **Loop:** first and last room are the same, with new letters.
- **New script:** keep `iso.js` and `main.js`, write new rooms. Do NOT reuse this kitchen / blood / brain set for another topic: the look check compares frames.
- **QA pitfalls:** letters wider than 7 units leave the screen; the channel wall hides anything low behind it; `eob` must return 0 at 0 or things show too early.
- **Render:** `tools/capture.mjs` as in every style; without Chrome `NODE_CANVAS=<folder of @napi-rs/canvas> node tools/render_node.mjs video renders/raw.mp4` (no sound).

# timeline-rail: one vertical rail, every script line is a node, the camera scrolls down it, 9:16

Built 21 Dec 2026 on the comic-pop engine (port_style.sh timeline-rail comic-pop) for the solo growth pivot (LOOP.md rule 7b: a new style must change layout and motion, not only colours).
Best for: stories with dates / steps / a sequence ("What if ...", history, how a thing unfolds). Example: `example/` = "What If You Never Slept For 11 Days" (Randy Gardner, 264 h).

## Look rules
- Cream graph-paper background that scrolls with the rail (no sunburst, no colour gradient). Left rail: thick ink line, grey ahead, green behind the current node.
- Each line = numbered node + connector + a sticker card at x 620 (icon disc on top, headline, sub chip; `S` = burst + big number + label). A `tag` chip (DEC 1963, DAY 3, 1996) sits on the card's top edge.
- MOTION: no cuts and no comic wipes. At every line the whole scene scrolls up one STEP (0.45 s ease) so the new node lands at y 780 while earlier nodes slide up dimmed. Camera drift is tiny (zoom 0.02).
- Kinds I, Q, S work (vis keys as comic-pop plus optional `tag`). C / V not implemented here (use I).
## QA
- Headline must fit 660 px (`pop` shrinks it); keep heads under 20 characters. Cards sit between y 300 and 1400, the caption owns y ~1600.

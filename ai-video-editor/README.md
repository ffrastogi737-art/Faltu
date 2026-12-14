# AI Video Editor

Separate workspace for the owner's own content (not the solo hype / Rich Habits factory). Set up 14 Dec 2026. First brand: KLAYO.
Folder names match the owner's guide (WORKFLOW.md) so its prompts work as written.

| Folder | Use |
|---|---|
| References | style references (ref-01..04 sent by owner) |
| Raw Footage | `Project N/ARoll.mp4`, `Project N/Assets/` (product PNGs, B-roll, Music.mp3) |
| Brand Kit | `brand-kit.md` = neutral default editing style; `klayo.md` = optional KLAYO style (only when named); `_template.md` = start a new topic style |
| Storyboards | per-project interactive review dashboard (HTML) |
| Exports | final 1080x1920 mp4, only after owner approval |
| tools | installer + toolchain (`bash tools/setup.sh`) |
| editor | the edit pipeline (see editor/README.md; `python editor/edit.py all --project 1`) |
| WORKFLOW.md | owner's step-by-step guide + the 4 prompts |

## References stays open (owner, 14 Dec 2026)
Accepts any time, any number: video files, YouTube/Instagram links (`References/links.md` or pasted in chat; downloaded with yt-dlp for study only), screenshots (`References/Screenshots/`, font/card/layout looks). After new ones arrive the owner says "update the style from the new references" and `Brand Kit/brand-kit.md` is extended; old references are never removed.

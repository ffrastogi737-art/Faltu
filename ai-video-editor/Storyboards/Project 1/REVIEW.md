# Project 1 storyboard (v1, 14 Dec 2026) - WAITING FOR OWNER APPROVAL

Dashboard (private Artifact, plays the proxy clips): https://claude.ai/artifact/PxgyXXo3Q3WecSCDBQw1wt  (local copy: index.html; media/ and work/ are git-ignored, rebuild with `python ai-video-editor/editor/edit.py all --project 1`).

Clip: ARoll.mp4 1080x1920, 17.1 s, a finished AI ad (dialogue + SFX + end jingle), so the cutter ran in **finished mode**. Style: neutral, no CTA, no assets, no Music.mp3.

## Transcript (whisper small, English detected; word starts snapped to voice onsets)

- 0.10-0.60 s: Ugh,  (whisper said 0.09)
- 0.60-0.96 s: not  (whisper said 0.60)
- 0.96-1.12 s: this  (whisper said 0.96)
- 1.41-1.92 s: mess  (whisper said 1.44)
- 1.92-2.61 s: again.  (whisper said 1.92)
- 2.71-2.91 s: Oh,  (whisper said 2.98)
- 3.68-4.02 s: what's  (whisper said 3.40)
- 4.25-4.74 s: this?  (whisper said 4.03)
- 10.30-10.73 s: Hmm.  (whisper said 10.38)

## Cuts

- none (0.0 s removed)

## Pauses NOT cut

- 2.96-3.65 s: not cut: sound effect / music, scene change, on-screen action (motion 17.2)
- 4.79-10.27 s: not cut: sound effect / music, scene change, on-screen action (motion 7.0)
- 10.3-10.73 s: kept: isolated reaction sound in a finished clip 'Hmm.'
- 10.78-17.1 s: not cut: sound effect / music, scene change, on-screen action (motion 7.7)

## Scenes

- B1 0.0-2.7 s: Ugh not this mess again
- B2 2.7-4.8 s: Oh what's this
- B3 4.8-10.2 s: (no speech: picture / sound only)
- B4 10.2-11.8 s: Hmm
- B5 11.8-17.1 s: (no speech: picture / sound only)

Captions: UGH, NOT, THIS, MESS*, AGAIN, OH, WHAT'S, THIS, HMM (* = yellow highlight). Zoom: 1.12x at 1.36 s on 'mess'.
Audio: no Music.mp3, so no ducking; clip's own track (dialogue + SFX + jingle) loudness-normalised, measured -14.7 LUFS integrated, peak -3.9 dBTP.

Changes: 'We need changes in B2: ...' -> overrides.json + `edit.py revise --project 1`. Final only after: 'Scenes are approved, create the final video.'

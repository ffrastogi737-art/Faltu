# Project 1 storyboard (v1.1, 14 Dec 2026) - WAITING FOR OWNER APPROVAL

Dashboard (private Artifact, plays the proxy clips): https://claude.ai/artifact/PxgyXXo3Q3WecSCDBQw1wt  (local copy: index.html; media/ and work/ are git-ignored, rebuild with `python ai-video-editor/editor/edit.py all --project 1`).

Clip: ARoll.mp4 1080x1920, 17.1 s, a finished AI ad (dialogue + SFX + end jingle), so the cutter ran in **finished mode**. Style: neutral, no CTA, no assets, no Music.mp3.

## Transcript (faster-whisper medium for word times, whisper.cpp small added 'Hmm' that medium skipped; times checked by transcribing short slices)

- 1.00-1.62 s: Ugh,  (faster-whisper)
- 1.78-1.90 s: not  (faster-whisper)
- 1.90-2.10 s: this  (faster-whisper)
- 2.10-2.22 s: mess  (faster-whisper)
- 2.22-2.66 s: again.  (faster-whisper)
- 3.74-3.94 s: Oh,  (faster-whisper)
- 4.24-4.56 s: what's  (faster-whisper)
- 4.56-5.12 s: this?  (faster-whisper)
- 10.38-10.74 s: Hmm.  (whisper.cpp)

Non-speech (slice check): 0-1.0 s intro music, ~2.7 s sigh, 3.0-3.65 s chimes (product slides in).

## Cuts

- none (0.0 s removed)

## Pauses NOT cut

- 0.0-0.97 s: not cut: sound effect / music, on-screen action (motion 3.6)
- 2.71-3.71 s: not cut: sound effect / music, scene change, on-screen action (motion 15.4)
- 5.17-10.35 s: not cut: sound effect / music, scene change, on-screen action (motion 6.8)
- 10.38-10.739 s: kept: isolated reaction sound in a finished clip 'Hmm.'
- 10.79-17.1 s: not cut: sound effect / music, scene change, on-screen action (motion 7.7)

## Scenes

- B1 0.0-3.2 s: Ugh not this mess again
- B2 3.2-4.6 s: Oh what's this
- B3 4.6-10.3 s: (no speech: picture / sound only)
- B4 10.3-11.8 s: Hmm
- B5 11.8-17.1 s: (no speech: picture / sound only)

Captions: UGH, NOT, THIS, MESS*, AGAIN, OH, WHAT'S, THIS, HMM (* = yellow highlight). Zoom: 1.12x at 0.95 s on 'Ugh'.
Audio: no Music.mp3, so no ducking; clip's own track (dialogue + SFX + jingle) loudness-normalised, measured -14.7 LUFS integrated, peak -3.9 dBTP.

Changes: 'We need changes in B2: ...' -> overrides.json + `edit.py revise --project 1`. Final only after: 'Scenes are approved, create the final video.'

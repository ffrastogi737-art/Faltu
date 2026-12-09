# Night Feeds Guide: Instagram plan (owner OK 6 Dec 2026: "tu khud style chun, new insta kal jodunga")
Product: PDF "Easier Night Feeds, More Sleep for You" (70 pp, 15 chapters, newborn to 4 months, English, US/UK/CA/AU). Goal: leads (free checklist) then sales (PDF). This is a NEW niche + NEW account: the 5 Jan 2027 freeze does not apply to it (owner's call).
## Brand (owner 6 Dec: "branding nahi hai, tu decide kar")
Name **Nightlight Notes** (handle try @nightlightnotes; backups @sleepyparentnotes, @moonlightfeeds; handle availability NOT verified: Instagram is not searchable from here, owner checks in the app). Why: the dim nightlight is in the guide's own night-feed advice; "notes" = short teasers; no medical-clinic or sleep-promise sound; distinct from the "The Night Feed" podcast and Usborne's "Night Feed Club". Profile pic: `profile-pic.png`.
Profile name: `Nightlight Notes | Newborn Nights` (max 30)
Bio: `🌙 Calmer night feeds, more sleep for you` / `👶 Newborn to 4 months` / `📖 Free guide ↓` / `Not medical advice`
Link: free sample chapter (the sample PDF = cover + index + full Chapter 1 + CTA page); later the full guide.
## Teaser rule (owner 6 Dec: "poori PDF har din slide/reel mein mat daal, log laana hai, ye curiosity ki kahani hai")
Each post = ONE hook + 2 real, useful tips + the #1 mistake / safety line (safety info is always free) + an end slide saying how many more steps and what else is inside the chapter. Never a whole chapter in one post. Funnel: any post -> free sample chapter (lead) -> full guide (sale, link when owner gives it).
Sample PDF bug to fix before it goes out: its last page says the guide covers "night weaning", but none of the 15 chapters is about night weaning.
## Style decision (mine)
1. **Carousels first** (1080x1350, `carousel.mjs`, JSON in `posts/`): the PDF's own look (night indigo = sleep, coral = feeding, cream, Bitter + DM Sans). Saves/shares drive reach, and they cost no voice/render time.
2. **Reels second**: same posts as 15-25 s faceless reels (calm voice, big text, night gradient, one idea each). Built with the factory once the account is live.
3. Post mix: 50% problem -> fix, 30% "#1 mistake" / myth vs fact, 20% "you're not failing" POV. 4 value posts : 1 soft product post.
## Hard rules (health niche)
- Facts ONLY from the PDF (sources: AAP, NHS, CDC, NICE, Lullaby Trust); no cure/guarantee words; every post ends "General information, not medical advice". Red flags always point to doctor / IBCLC.
- Never show a baby unsafe (sofa, pillow, wedge, tilt, loose blanket). No bed-sharing promotion. No brand names (Snoo etc). No prices/stats from the PDF without re-check.
- PDF "In your words" quotes are composites: never show them as real testimonials.
- Say it when the guide is paid. Leads: free chapter checklist (1 page) for DM/email, sales link in bio only.
## Files
`posts/NN-slug.json` -> `node carousel.mjs [id]` -> `out/<id>/01.png.. + caption.txt`. First 4 are built (cluster feeding, pump supply, reflux mattress, contact naps).
## Next 10 (from the PDF)
day-night confusion (13) · bottle refusal (10) · 20-min naps / put the clock away (14) · formula guilt (12) · split the night shift (11) · painful latch (2) · safe sleep ABC (6) · swaddle stop-by-rolling (15) · wake windows (14) · mum's mental health + helplines (end).
## Needed from owner
PDF link + price + brand name; target country first (US/UK suggested); handle; which tool posts (Superprofile / Composio / Windsor: check which one sees the new account after connect).

## CONTENT RULE (owner 7 Dec: "ebook ki zyada info bahar nahi jaani chahiye, warna free mein jaayegi to lega kaun")
- Topics = the 15 chapters. Each post uses AT MOST ONE small detail from the ebook (a teaser, e.g. "Chapter 13 has a 10-step plan"); the rest of the post comes from my OWN research of official sources (NHS, AAP, CDC, Lullaby Trust, NICE) on the same topic, with `src` shown on the slide. Never copy a chapter's step list, tables, checklist or wording.
- The ebook's value stays inside: full step lists, the 1-page checklists, #1-mistake pages, shift plans, handoff notes, the red-flag page. Free = general official advice + a hook.
- Only use a researched fact when two sources agree or it is on an official page; if sources conflict (e.g. hours of newborn sleep) leave it out.
- Posts 01-04 were built from the ebook before this rule: they show 2 steps + the mistake only; before posting, re-check each against its official source and add `src`.
## FUNNEL (owner 7 Dec)
1. Every post ends: "Comment NIGHT for your free guide" (end-slide button, caption, last line of reel voice).
2. Comment -> DM with free guide PDF (by hand until SuperProfile plan upgrades). DM text: "Hi! Here's your free Night Feed Guide — 7 things that actually make night feeds easier. Hope it helps tonight 🌙 Not medical advice."
3. If they reply or ask for more -> send the selling link + price ONCE. At most 1 follow-up; never mass DMs, never DM people who did not comment.
## FOLLOW CTA RULE (owner 7 Dec: "same for other channel or page")
Every piece of content across ALL channels/accounts ends with a follow CTA:
- **LittleNest carousels**: auto-inserted last slide (@littlenest.studioo, "Every week — one new thing that makes nights easier") — `carousel.mjs` handles this automatically
- **LittleNest reels**: last 2-3 seconds text overlay + TTS: "Follow @littlenest.studioo for a free guide every week"
- **solo hype / fin posts & reels** (after 5 Jan 2027 freeze ends): last overlay/slide says "Follow @solohype_1 / @richhabitsdaily for more" — same pattern
- Hook formula: benefit-first ("free guides every week") + FOMO ("don't miss it") — no "please follow", always value-first

## RULES added 9 Dec 2026 (audit)
- Post at most ONE LittleNest carousel a day (5 in 15 minutes on 7 Dec looked like spam). Account: instagram_elapse-ramous only.
- Owner 9 Dec: the free-guide DMs after "Comment NIGHT" are done BY THE OWNER BY HAND (no automation, no paid plan). Runs never reply or DM. The daily post is back on: ONE carousel a day, run by the 21:00 IST analytics tick, procedure in `DAILY.md`, log in `posted.txt`.

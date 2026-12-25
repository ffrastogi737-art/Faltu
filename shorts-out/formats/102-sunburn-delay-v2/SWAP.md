# Swap the sunburn reel, 25 Dec 2026, after 13:30 IST and before 18:30 IST (owner, 24 Dec: a coding look on a sunburn reel is wrong)
New = 102-sunburn-delay-v2.mp4, "Why Sunburn Only Hurts Hours Later". Old = fgtMOEFoApA, "Why Sunburn Hurts Hours Later", private with a publish time 25 Dec 13:30Z.
Account in every call: Composio `youtube_maimon-mealy`, Windsor `119622`. Never public by hand, never delete, no proxy_execute.
0. Last line here says DONE: stop. Else read the OLD one (YOUTUBE_GET_VIDEO_DETAILS_BATCH, parts status). Not private, or its publish time gone or other than 13:30Z = the owner changed it himself: touch it no more, tell him, and upload the new one only if the old one is not going out.
1. Upload the new one: Composio with JOB='formats/102-sunburn-delay-v2/upload.json' (it looks for the title first, so it cannot go up twice), then its time 2026-12-25T13:30:00Z by Windsor youtube_update_video_details. Composio out: Windsor youtube_upload_video, private, publish_at 2026-12-25T13:30:00Z, category 27.
2. READ the new one back: private AND publishAt 13:30Z. Not both = stop here, the old one stays as it is and goes out.
3. Only then the old one: Windsor youtube_update_video_details privacy_status "unlisted", at once again "private" (that drops the time). Read back: private, no publishAt.
4. perf.csv: video_id of 102-sunburn-delay-v2 = the new id. publish-queue.txt: new PENDING line; old line HELD (stays private, no publish time, never deleted). README: both statuses. FACTORY.md: delete the ONE-OFF line. Push.
5. Not possible by 18:30 IST: leave the old one, put perf.csv back to 102-sunburn-delay / terminal, and tell the owner before 19:00.
State: DONE

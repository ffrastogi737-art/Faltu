# Posting a LittleNest reel (read-only research 9 Dec 2026, nothing posted)
# TESTED 10 Dec 2026: Superprofile video CDN link works with Instagram REELS container; published OK (container FINISHED in ~22 s).
1. Host the MP4: Superprofile `prepare_asset_upload` accepts kind "video" (kind enum image|video|audio|pdf). Limit: audio/video 25 MiB (size max 26214400 bytes), images/PDF 8 MiB. A 22 s reel is ~10 MB: fine.
2. Flow is identical to the slides: prepare_asset_upload {kind:"video", name, size, sha256, idempotencyKey} -> PUT bytes with the returned headers (Content-Type: application/octet-stream, If-None-Match: *) -> get_operation until state ready -> `https://media-cdn.cosmofeed.com/...` URL (not yet test-played by Instagram for video: if the container goes ERROR, fall back to Composio `video_file` {name, mimetype video/mp4, s3key}).
3. Composio account `instagram_elapse-ramous`, ig_user_id 29746155301647259 (always pass `account`, several are connected).
4. Create the Reel container: INSTAGRAM_POST_IG_USER_MEDIA {ig_user_id, video_url, caption, media_type:"REELS", share_to_feed:true, thumb_offset (ms, optional), cover_url (optional)}. video_url alone defaults to REELS. The URL must be a direct HTTPS MP4 with no redirects.
5. Publish: INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH {ig_user_id, creation_id, max_wait_seconds: 120} (videos take 30-120 s to process; the default 60 may be short; error 9007 = still processing).
6. Verify: INSTAGRAM_GET_IG_MEDIA {ig_media_id} (media_product_type should be REELS). Never publish the same creation_id twice (409); on ERROR make a NEW container.
7. Caption hashtags: plain `#` worked in the carousel posts; the tool text says URL-encode, only needed if a hashtag goes missing.
8. Quota check before bursts: INSTAGRAM_GET_IG_USER_CONTENT_PUBLISHING_LIMIT.

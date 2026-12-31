"""One upload = one short script, no thinking (owner 23 Dec 2026). Runs inside COMPOSIO_REMOTE_WORKBENCH; paste only the loader from FACTORY.md UPLOAD.
JOB = path under shorts-out/ of upload.json: {"channel": "solo", "file": "98-stomach-drop.mp4", "title", "description", "tags": [], "publish_at": "2026-12-24T04:30:00Z"}
Prints ONE line:  DONE;<id>;<publishAt or NONE>;<new|already there>   QUOTA;composio;<text>   FAILED;<text>
Self-check: python3 shorts-out/yt_upload.py --test
Run it again after ANY error, or after a Windsor upload that ended in an error: it looks for the title on the channel first, so the same reel never goes up twice.
It cannot set the publish time (prints NONE): next route = yt_route.py pick time. No proxy_execute here: that goes to Composio's DEFAULT YouTube account, which since 23 Dec is the owner's shop channel."""
import datetime as dt, json, time
CHANNELS = {'solo': ('youtube_maimon-mealy', 'UCNtzvOyrcKhdA1HiM8frvkg')}                       # the only channel this system may write to
QUOTA_WORDS = ('quota', 'uploadlimit', 'upload limit', 'rate-limit', 'ratelimit')

def review_problem(review, sha):
    """'' = a separate viewer passed this exact file. review = formats/<name>/review.json, written by manager.py review (owner 31 Dec 2026: no reel goes up before its frames passed)."""
    if review and review.get('verdict') == 'PASS' and review.get('sha256') == sha: return ''
    why = 'has no review' if not review else 'was changed after its review' if review.get('sha256') != sha else 'got FAIL: ' + str(review.get('reason'))[:80]
    return f'NOT REVIEWED: this file {why}. git pull, then FACTORY.md REVIEW GATE (manager.py frames, separate viewer, manager.py review), push, upload again'

def upload_once(job, call, fetch, wait=time.sleep):
    """call(tool, args, account) -> (data dict, error text); fetch(file) -> s3key."""
    if job['channel'] not in CHANNELS: return f"FAILED;{job['channel']} is stopped or not ours (CLAUDE.md): nothing uploaded"
    acct, cid = CHANNELS[job['channel']]
    quota = lambda t: any(w in str(t).lower() for w in QUOTA_WORDS)
    def read(tool, args):                                        # the quota answer comes and goes within seconds (seen 23 Dec): a read may ask again
        for n in range(4):
            d, e = call(tool, args, acct)
            if not (e and quota(e)): break
            if n < 3: wait(15)
        return d, e
    def find():
        d, e = read('YOUTUBE_LIST_PLAYLIST_ITEMS', {'playlistId': 'UU' + cid[2:], 'maxResults': 50, 'part': 'snippet'})
        if e or 'items' not in d: raise RuntimeError('cannot read the channel, so nothing is uploaded: ' + ('quotaExceeded ' if quota(e) else '') + str(e or d)[:150])
        return next((i['snippet']['resourceId']['videoId'] for i in d['items'] if i['snippet']['title'].strip() == job['title'].strip()), None)
    sent = False
    try:
        vid, how = find(), 'already there'
        for n in range(0 if vid else 3):
            how, sent = 'new', True
            d, e = call('YOUTUBE_MULTIPART_UPLOAD_VIDEO', {'title': job['title'], 'description': job['description'], 'tags': job['tags'], 'categoryId': str(job.get('category', '27')),
                        'privacyStatus': 'private', 'videoFile': {'name': job['file'].split('/')[-1], 'mimetype': 'video/mp4', 's3key': fetch(job['file'])}}, acct)
            vid = d.get('id')
            if not vid:
                wait(25); vid = find()                       # an error after the bytes arrived: the reel is there, do not send it again
                if not vid and quota(e or d) and n < 2: continue        # refused, and seen not to be there: ask again
                if not vid: return ('QUOTA;composio;' if quota(e or d) else 'FAILED;') + str(e or d)[:200].replace('\n', ' ')
            break
        d, e = read('YOUTUBE_GET_VIDEO_DETAILS_BATCH', {'id': [vid], 'parts': ['status']})
        s = (d.get('items') or [{}])[0].get('status', {}); at = s.get('publishAt') or 'NONE'
        if s.get('privacyStatus') == 'public' and how == 'already there': return f'DONE;{vid};already public;{how}'
        return f'DONE;{vid};{at};{how}'
    except Exception as x: return ('QUOTA;composio;' if quota(x) and not sent else 'FAILED;') + str(x)[:200].replace('\n', ' ')

def _test():
    job = {'channel': 'solo', 'file': 'a.mp4', 'title': 'T', 'description': '', 'tags': [], 'publish_at': '2026-12-24T04:30:00Z'}
    class YT:                                                     # a pretend channel; mode = what the upload call does
        def __init__(s, mode='ok', have=(), busy=0): s.mode, s.videos, s.sent, s.busy = mode, list(have), 0, busy      # busy = so many calls answer 'quota' first
        def call(s, tool, a, acct):
            assert acct == 'youtube_maimon-mealy'
            if s.mode == 'dead': return {}, 'connected account expired'
            if s.busy: s.busy -= 1; return {}, getattr(s, 'busy_text', '403 quotaExceeded')
            if tool == 'YOUTUBE_LIST_PLAYLIST_ITEMS': return {'items': [{'snippet': {'title': t, 'resourceId': {'videoId': 'id' + t}}} for t in s.videos]}, ''
            if tool == 'YOUTUBE_GET_VIDEO_DETAILS_BATCH': return {'items': [{'status': {'privacyStatus': 'private'}}]}, ''
            s.sent += 1
            if s.mode == 'quota': return {}, 'quotaExceeded'
            if s.mode == 'nothing arrived': return {}, 'timeout'
            s.videos.insert(0, a['title']); return ({}, 'timeout') if s.mode == 'timeout after upload' else ({'id': 'id' + a['title']}, '')
    run = lambda y, j=job: upload_once(j, y.call, lambda f: 'key', lambda s: None)
    y = YT(); assert run(y) == 'DONE;idT;NONE;new' and run(y) == 'DONE;idT;NONE;already there' and y.sent == 1             # a second run sends nothing
    y = YT('timeout after upload'); assert run(y) == 'DONE;idT;NONE;new' and run(y).endswith('already there') and y.sent == 1  # the error lied: found, not sent again
    y = YT('nothing arrived'); assert run(y).startswith('FAILED;timeout'); y.mode = 'ok'; assert run(y).startswith('DONE') and y.videos == ['T']
    y = YT('quota'); assert run(y).startswith('QUOTA;composio;') and y.sent == 3; y.videos.insert(0, 'T'); assert run(y) == 'DONE;idT;NONE;already there' and y.sent == 3   # Windsor took it over: Composio does not send it again
    y = YT('dead'); assert run(y).startswith('FAILED;cannot read the channel') and y.sent == 0                             # channel unreadable: never upload blind
    y = YT(busy=3); assert run(y) == 'DONE;idT;NONE;new' and y.sent == 1                                                  # quota flickers: asked again, uploaded once
    y = YT(busy=99); y.busy_text = '{ error: { code: 403, message: ' + 'x' * 200 + ' quotaExceeded';                      # the word stands far into the real answer (24 Dec)
    assert run(y).startswith('QUOTA;composio;cannot read') and y.sent == 0                               # quota really gone: Composio sends nothing, Windsor's turn
    ok = {'verdict': 'PASS', 'sha256': 'a'}
    assert not review_problem(ok, 'a') and 'changed after' in review_problem(ok, 'b') and 'has no review' in review_problem(None, 'a') and 'got FAIL' in review_problem(ok | {'verdict': 'FAIL', 'reason': 'x'}, 'a')
    def unreviewed(f): raise RuntimeError(review_problem(None, 'a'))
    y = YT(); assert upload_once(job, y.call, unreviewed, lambda s: None).startswith('FAILED;NOT REVIEWED') and y.sent == 0                # no PASS: nothing is sent
    for ch in ('fin', 'shop'): y = YT(); assert run(y, job | {'channel': ch}).startswith('FAILED;' + ch) and y.sent == 0   # never another channel
    print('yt_upload.py: self-check OK')

if 'JOB' in globals():                                            # inside the workbench
    import hashlib, urllib.error, urllib.request
    _B = globals().get('BASE', 'https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/shorts-out/')
    def _call(tool, args, acct):
        r, e = run_composio_tool(tool, args, account=acct, print_schema_for_tool=False); d = (r or {}).get('data', {}); d = d.get('data', d)
        return (d if isinstance(d, dict) else {}), e or ((r or {}).get('error') or '')
    def _fetch(f):
        p = '/tmp/' + f.split('/')[-1]; urllib.request.urlretrieve(_B + f, p)
        try: rev = json.loads(urllib.request.urlopen(_B + 'formats/' + f.split('/')[-1][:-4] + '/review.json').read())
        except urllib.error.HTTPError as x:
            if x.code != 404: raise
            rev = None
        if bad := review_problem(rev, hashlib.sha256(open(p, 'rb').read()).hexdigest()): raise RuntimeError(bad)
        r, e = upload_local_file(p); return r['s3key']
    print(upload_once(json.loads(urllib.request.urlopen(_B + JOB).read()), _call, _fetch))
elif __name__ == '__main__': _test()

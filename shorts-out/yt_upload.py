"""One upload = one short script, no thinking (owner 23 Dec 2026). Runs inside COMPOSIO_REMOTE_WORKBENCH; paste only the loader from FACTORY.md UPLOAD.
JOB = path under shorts-out/ of upload.json: {"channel": "solo|fin", "file": "98-stomach-drop.mp4", "title", "description", "tags": [], "publish_at": "2026-12-24T04:30:00Z"}
Prints ONE line:  DONE;<id>;<publishAt or NONE>;<new|already there>   QUOTA;composio;<text>   FAILED;<text>
Self-check: python3 shorts-out/yt_upload.py --test
Run it again after ANY error, or after a Windsor upload that ended in an error: it looks for the title on the channel first, so the same reel never goes up twice.
publishAt works here only for the channel that is Composio's default YouTube account (today fin). For the other channel it prints NONE: next route = yt_route.py pick time."""
import datetime as dt, json, time
CHANNELS = {'solo': ('youtube_maimon-mealy', 'UCNtzvOyrcKhdA1HiM8frvkg'), 'fin': ('youtube_volt-equal', 'UCO8lnJFO1TLtHPkn9cCNPng')}
QUOTA_WORDS = ('quota', 'uploadlimit', 'upload limit', 'rate-limit', 'ratelimit')

def upload_once(job, call, proxy, fetch, wait=time.sleep):
    """call(tool, args, account) -> (data dict, error text); proxy(method, url, body) -> dict; fetch(file) -> s3key."""
    acct, cid = CHANNELS[job['channel']]
    def find():
        d, e = call('YOUTUBE_LIST_PLAYLIST_ITEMS', {'playlistId': 'UU' + cid[2:], 'maxResults': 50, 'part': 'snippet'}, acct)
        if e or 'items' not in d: raise RuntimeError('cannot read the channel, so nothing is uploaded: ' + str(e or d)[:150])
        return next((i['snippet']['resourceId']['videoId'] for i in d['items'] if i['snippet']['title'].strip() == job['title'].strip()), None)
    try:
        vid, how = find(), 'already there'
        if not vid:
            how = 'new'
            d, e = call('YOUTUBE_MULTIPART_UPLOAD_VIDEO', {'title': job['title'], 'description': job['description'], 'tags': job['tags'], 'categoryId': str(job.get('category', '27')),
                        'privacyStatus': 'private', 'videoFile': {'name': job['file'].split('/')[-1], 'mimetype': 'video/mp4', 's3key': fetch(job['file'])}}, acct)
            vid = d.get('id')
            if not vid:
                wait(25); vid = find()                       # an error after the bytes arrived: the reel is there, do not send it again
                if not vid: return ('QUOTA;composio;' if any(w in str(e or d).lower() for w in QUOTA_WORDS) else 'FAILED;') + str(e or d)[:200].replace('\n', ' ')
        at = 'NONE'
        if job.get('publish_at') and ((proxy('GET', 'https://www.googleapis.com/youtube/v3/channels?part=id&mine=true', None).get('items') or [{}])[0].get('id') == cid):
            proxy('PUT', 'https://www.googleapis.com/youtube/v3/videos?part=status', {'id': vid, 'status': {'privacyStatus': 'private', 'publishAt': job['publish_at'],
                  'selfDeclaredMadeForKids': False, 'embeddable': True, 'license': 'youtube', 'publicStatsViewable': True}})
        d, e = call('YOUTUBE_GET_VIDEO_DETAILS_BATCH', {'id': [vid], 'parts': ['status']}, acct)
        s = (d.get('items') or [{}])[0].get('status', {}); at = s.get('publishAt') or at
        if s.get('privacyStatus') == 'public' and how == 'already there': return f'DONE;{vid};already public;{how}'
        return f'DONE;{vid};{at};{how}'
    except Exception as x: return 'FAILED;' + str(x)[:200].replace('\n', ' ')

def _test():
    job = {'channel': 'solo', 'file': 'a.mp4', 'title': 'T', 'description': '', 'tags': [], 'publish_at': '2026-12-24T04:30:00Z'}
    class YT:                                                     # a pretend channel; mode = what the upload call does
        def __init__(s, mode='ok', default='UCO8lnJFO1TLtHPkn9cCNPng', have=()): s.mode, s.default, s.videos, s.at, s.sent = mode, default, list(have), {}, 0
        def call(s, tool, a, acct):
            if s.mode == 'dead': return {}, 'connected account expired'
            if tool == 'YOUTUBE_LIST_PLAYLIST_ITEMS': return {'items': [{'snippet': {'title': t, 'resourceId': {'videoId': 'id' + t}}} for t in s.videos]}, ''
            if tool == 'YOUTUBE_GET_VIDEO_DETAILS_BATCH': return {'items': [{'status': {'privacyStatus': 'private', **({'publishAt': s.at[a['id'][0]]} if a['id'][0] in s.at else {})}}]}, ''
            s.sent += 1
            if s.mode == 'quota': return {}, 'quotaExceeded'
            if s.mode == 'nothing arrived': return {}, 'timeout'
            s.videos.insert(0, a['title']); return ({}, 'timeout') if s.mode == 'timeout after upload' else ({'id': 'id' + a['title']}, '')
        def proxy(s, m, url, body):
            if m == 'GET': return {'items': [{'id': s.default}]}
            s.at[body['id']] = body['status']['publishAt']; return {}
    run = lambda y, j=job: upload_once(j, y.call, y.proxy, lambda f: 'key', lambda s: None)
    y = YT(); assert run(y) == 'DONE;idT;NONE;new' and run(y) == 'DONE;idT;NONE;already there' and y.sent == 1             # solo is not the default account: no publishAt; a second run sends nothing
    y = YT('timeout after upload'); assert run(y) == 'DONE;idT;NONE;new' and run(y).endswith('already there') and y.sent == 1  # the error lied: found, not sent again
    y = YT('nothing arrived'); assert run(y).startswith('FAILED;timeout'); y.mode = 'ok'; assert run(y).startswith('DONE') and y.videos == ['T']
    y = YT('quota'); assert run(y).startswith('QUOTA;composio;'); y.videos.insert(0, 'T'); assert run(y) == 'DONE;idT;NONE;already there' and y.sent == 1   # Windsor took it over: Composio does not send it again
    y = YT('dead'); assert run(y).startswith('FAILED;cannot read the channel') and y.sent == 0                             # channel unreadable: never upload blind
    assert run(YT(), job | {'channel': 'fin'}) == 'DONE;idT;2026-12-24T04:30:00Z;new' and run(YT(default='UCNtzvOyrcKhdA1HiM8frvkg')) == 'DONE;idT;2026-12-24T04:30:00Z;new'
    print('yt_upload.py: self-check OK')

if 'JOB' in globals():                                            # inside the workbench
    import urllib.request
    _B = globals().get('BASE', 'https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/shorts-out/')
    def _call(tool, args, acct):
        r, e = run_composio_tool(tool, args, account=acct, print_schema_for_tool=False); d = (r or {}).get('data', {}); d = d.get('data', d)
        return (d if isinstance(d, dict) else {}), e or ((r or {}).get('error') or '')
    def _fetch(f): p = '/tmp/' + f.split('/')[-1]; urllib.request.urlretrieve(_B + f, p); r, e = upload_local_file(p); return r['s3key']
    print(upload_once(json.loads(urllib.request.urlopen(_B + JOB).read()), _call, lambda m, u, b: proxy_execute(m, u, 'youtube', **({'body': b} if b else {}))[0] or {}, _fetch))
elif __name__ == '__main__': _test()

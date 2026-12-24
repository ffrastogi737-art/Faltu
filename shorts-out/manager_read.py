# The manager's one read of YouTube. Runs inside COMPOSIO_REMOTE_WORKBENCH; the run pastes only the 2-line loader in MANAGER.md, never this file.
# Prints only what manager.py needs (changed videos), because every printed line is paid for twice in tokens. Read-only: it never writes to YouTube.
#   ch|id|privacy|publishAt|publishedAt|views|likes|title     not public, new, or views moved
#   MISSING;id   HOOK;id;views;stay;hold3;hold6;pct;secs;subs   NEWCOMMENT;ch;commentId;text   SKIPPED;where;what   COUNT;solo;n
# YouTube unreadable: ERROR;where;why and FEED|... lines (public feed) only. Cost: about 8 of the 10,000 daily units; uploads have their own bucket (100 a day)
import contextlib, csv, io, re, time, datetime as dt, urllib.request
_B = globals().get('BASE', 'https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/shorts-out/')
def _raw(name):
    try: return urllib.request.urlopen(_B + name, timeout=30).read().decode()
    except Exception as e: print('ERROR;record ' + name + ';' + str(e)[:80]); return ''
_now = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
_t = lambda s: dt.datetime.strptime(s[:16], '%Y-%m-%dT%H:%M')
_perf = {r['video_id']: r for r in csv.DictReader(io.StringIO(_raw('perf.csv')))}
_hooks = [r for r in csv.DictReader(io.StringIO(_raw('hooks.csv')))]
# solo hype only (owner 23 Dec): Rich Habits is disconnected, and Composio's DEFAULT account is his shop channel, which this system never touches. So: always name the account, never proxy_execute
_ACCT, _CID = 'youtube_maimon-mealy', 'UCNtzvOyrcKhdA1HiM8frvkg'
_bad = []                                                      # a read the check cannot do without failed
def _run(tool, args, need=True):
    for n in range(4):                                         # Composio's quota answer comes and goes within seconds (seen 23 Dec), so ask again before giving up
        with contextlib.redirect_stdout(io.StringIO()): r, e = run_composio_tool(tool, args, account=_ACCT, print_schema_for_tool=False)      # its error dumps would be paid for as tokens
        d = (r or {}).get('data', {}); d = d.get('data', d); err = e or (r or {}).get('error') or (d.get('message') if isinstance(d, dict) and d.get('http_error') else '') or ('' if isinstance(d, dict) else d)
        if not err: return d
        if not re.search('quota|forbidden', str(err), re.I) or (_bad and need): break        # some tools word the quota refusal as "Access forbidden"
        if n < 3: time.sleep(15)
    why = 'quota' if 'quota' in str(err).lower() else str(err)[:160].replace('\n', ' ')
    if need: _bad.append(why)
    _out.append(('ERROR;' if need else 'SKIPPED;') + tool + ';' + why); return {}
_seen, _out = {}, []
ids, tok = [], None
for _ in range(6):
    d = _run('YOUTUBE_LIST_PLAYLIST_ITEMS', {'playlistId': 'UU' + _CID[2:], 'maxResults': 50, 'part': 'contentDetails', **({'pageToken': tok} if tok else {})})
    ids += [i['contentDetails']['videoId'] for i in d.get('items', [])]; tok = d.get('nextPageToken')
    if not tok: break
# YouTube's own upload list drops a video now and then (jmmAuqkCDrc, 23 Dec): ask for ours by id before calling one missing
ids += [i for i, r in _perf.items() if i not in ('', 'TBD', *ids) and r['channel'] == 'solo' and r.get('public_ist', '')[:10] > (_now - dt.timedelta(days=14)).isoformat()[:10]]
for k in range(0, len(ids), 50):
    if _bad: break
    for v in _run('YOUTUBE_GET_VIDEO_DETAILS_BATCH', {'id': ids[k:k + 50], 'parts': ['snippet', 'statistics', 'status']}).get('items', []):
        s, p, x = v['statistics'], v['status'], v['snippet']; views = int(s.get('viewCount', 0)); _seen[v['id']] = 1
        old = (_perf.get(v['id']) or {}).get('views') or ''; pub = _t(x['publishedAt'])
        moved = old.isdigit() and abs(views - int(old)) >= max(5, .03 * int(old))
        fresh = pub > _now - dt.timedelta(days=14); hidden = p['privacyStatus'] != 'public'
        wrong = x['title'].upper().startswith('KLAYO') and (not hidden or p.get('publishAt'))                    # KLAYO must stay private with no date
        if wrong or p.get('publishAt') or (hidden and fresh and not x['title'].upper().startswith('KLAYO')) or pub > _now - dt.timedelta(days=4) or moved or (v['id'] not in _perf and fresh and not hidden):
            _out.append('|'.join(['solo', v['id'], p['privacyStatus'], p.get('publishAt', '')[:16], x['publishedAt'][:16], str(views), s.get('likeCount', '0'), x['title'][:45].replace('|', ' ')]))
if _bad:                                                       # unread: nothing half-read may look like a finding. The public feed (last 15 public videos, no quota) still tells what is out
    _out = [l for l in _out if l.startswith('ERROR;')]
    try:
        x = urllib.request.urlopen(urllib.request.Request('https://www.youtube.com/feeds/videos.xml?channel_id=' + _CID, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read().decode()
        for v in re.findall(r'<yt:videoId>(.*?)</yt:videoId>.*?<title>(.*?)</title>.*?<published>(.{16}).*?starRating count="(\d+)".*?views="(\d+)"', x, re.S):
            _out.append('|'.join(['FEED', v[0], 'public', '', v[2], v[4], v[3], v[1][:45].replace('|', ' ')]))
    except Exception as e: _out.append('SKIPPED;public feed;' + str(e)[:80])
else:
    for c in _run('YOUTUBE_LIST_COMMENT_THREADS2', {'allThreadsRelatedToChannelId': _CID, 'part': 'snippet', 'order': 'time', 'maxResults': 20}, need=False).get('items', []):
        top = c['snippet']['topLevelComment']; cs = top['snippet']
        if c['snippet'].get('totalReplyCount', 0) == 0 and _t(cs['publishedAt']) > _now - dt.timedelta(hours=26) and (cs.get('authorChannelId') or {}).get('value') != _CID:
            _out.append(';'.join(['NEWCOMMENT', 'solo', top['id'], ' '.join(cs.get('textOriginal', cs.get('textDisplay', '')).split())[:160].replace(';', ',').replace('|', ' ')]))
for _id, r in _perf.items():
    if not _bad and r['channel'] == 'solo' and _id not in ('', 'TBD', *_seen) and r.get('public_ist', '')[:10] > (_now - dt.timedelta(days=14)).isoformat()[:10]: _out.append('MISSING;' + _id)
# hook numbers, once per reel, 3 days after it went public (Analytics API: its own limit, it still answers when the Data API says quota, seen 24 Dec)
def _an(**a): return _run('YOUTUBE_QUERY_ANALYTICS', dict(ids='channel==MINE', startDate='2026-11-01', endDate=_now.date().isoformat(), **a), need=False).get('rows') or []
_due = [r['video_id'] for r in _hooks if r['video_id'] not in ('', 'TBD') and (_bad or r['video_id'] in _seen) and not r['stay'] and (_perf.get(r['video_id'], {}).get('public_ist') or '9')[:16] < (_now + dt.timedelta(hours=5.5 - 72)).strftime('%Y-%m-%d %H:%M')]
_base = {x[0]: x[1:] for x in _an(metrics='views,engagedViews,averageViewDuration,averageViewPercentage,subscribersGained', dimensions='video', filters='video==' + ','.join(_due))} if _due else {}
for v, (vw, en, sec, pct, sub) in _base.items():
    if vw < 100 or not pct: continue
    length = sec * 100 / pct; c = _an(metrics='audienceWatchRatio', dimensions='elapsedVideoTimeRatio', filters='video==' + v)
    at = lambda s: next((x[1] / c[0][1] for x in c if x[0] * length >= s), None) if c and c[0][1] else None
    f = lambda x: '' if x is None else f'{x:.3f}'
    _out.append(';'.join(['HOOK', v, str(vw), f(en / vw), f(at(3)), f(at(6)), f'{pct:.0f}', f'{length:.0f}', str(sub)]))
print('\n'.join(_out + ([] if _bad else [f'COUNT;solo;{len(_seen)}'])))

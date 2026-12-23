# The manager's one read of YouTube. Runs inside COMPOSIO_REMOTE_WORKBENCH; the run pastes only the 2-line loader in MANAGER.md, never this file.
# Prints only what manager.py needs (changed videos), because every printed line is paid for twice in tokens. Read-only: it never writes to YouTube.
#   ch|id|privacy|publishAt|publishedAt|views|likes|title     not public, new, or views moved
#   MISSING;id   HOOK;id;views;stay;hold3;hold6;pct;secs;subs   NEWCOMMENT;ch;commentId;text   ERROR;where;what   COUNT;solo;n;fin;n
import csv, io, datetime as dt, urllib.request
_B = globals().get('BASE', 'https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/shorts-out/')
def _raw(name):
    try: return urllib.request.urlopen(_B + name, timeout=30).read().decode()
    except Exception as e: print('ERROR;record ' + name + ';' + str(e)[:80]); return ''
_now = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
_t = lambda s: dt.datetime.strptime(s[:16], '%Y-%m-%dT%H:%M')
_perf = {r['video_id']: r for r in csv.DictReader(io.StringIO(_raw('perf.csv')))}
_hooks = [r for r in csv.DictReader(io.StringIO(_raw('hooks.csv')))]
def _run(tool, args, acct):
    r, e = run_composio_tool(tool, args, account=acct, print_schema_for_tool=False)
    d = (r or {}).get('data', {}); d = d.get('data', d)
    if e or not isinstance(d, dict) or d.get('http_error'): print('ERROR;' + tool + ' ' + acct + ';' + str(e or d)[:160].replace('\n', ' ')); return {}
    return d
_seen, _out, _count = {}, [], []
for _ch, _acct, _cid in (('solo', 'youtube_maimon-mealy', 'UCNtzvOyrcKhdA1HiM8frvkg'), ('fin', 'youtube_volt-equal', 'UCO8lnJFO1TLtHPkn9cCNPng')):
    ids, tok = [], None
    for _ in range(6):
        d = _run('YOUTUBE_LIST_PLAYLIST_ITEMS', {'playlistId': 'UU' + _cid[2:], 'maxResults': 50, 'part': 'contentDetails', **({'pageToken': tok} if tok else {})}, _acct)
        ids += [i['contentDetails']['videoId'] for i in d.get('items', [])]; tok = d.get('nextPageToken')
        if not tok: break
    # YouTube's own upload list drops a video now and then (jmmAuqkCDrc, 23 Dec): ask for ours by id before calling one missing
    ids += [i for i, r in _perf.items() if i not in ('', 'TBD', *ids) and (r['channel'] == 'solo') == (_ch == 'solo') and r.get('public_ist', '')[:10] > (_now - dt.timedelta(days=14)).isoformat()[:10]]
    n = 0
    for k in range(0, len(ids), 50):
        for v in _run('YOUTUBE_GET_VIDEO_DETAILS_BATCH', {'id': ids[k:k + 50], 'parts': ['snippet', 'statistics', 'status']}, _acct).get('items', []):
            s, p, x = v['statistics'], v['status'], v['snippet']; views = int(s.get('viewCount', 0)); n += 1; _seen[v['id']] = 1
            old = (_perf.get(v['id']) or {}).get('views') or ''; pub = _t(x['publishedAt'])
            moved = old.isdigit() and abs(views - int(old)) >= max(5, .03 * int(old))
            fresh = pub > _now - dt.timedelta(days=14); hidden = p['privacyStatus'] != 'public'
            wrong = x['title'].upper().startswith('KLAYO') and (not hidden or p.get('publishAt'))                    # KLAYO must stay private with no date
            if wrong or p.get('publishAt') or (hidden and fresh and not x['title'].upper().startswith('KLAYO')) or pub > _now - dt.timedelta(days=4) or moved or (v['id'] not in _perf and fresh and not hidden):
                _out.append('|'.join([_ch, v['id'], p['privacyStatus'], p.get('publishAt', '')[:16], x['publishedAt'][:16], str(views), s.get('likeCount', '0'), x['title'][:45].replace('|', ' ')]))
    _count += [_ch, str(n)]
    if _ch == 'fin': continue                                                    # stopped channel (owner 23 Dec): only its privacy and dates are read
    for c in _run('YOUTUBE_LIST_COMMENT_THREADS2', {'allThreadsRelatedToChannelId': _cid, 'part': 'snippet', 'order': 'time', 'maxResults': 20}, _acct).get('items', []):
        top = c['snippet']['topLevelComment']; cs = top['snippet']
        if c['snippet'].get('totalReplyCount', 0) == 0 and _t(cs['publishedAt']) > _now - dt.timedelta(hours=26) and (cs.get('authorChannelId') or {}).get('value') != _cid:
            _out.append(';'.join(['NEWCOMMENT', _ch, top['id'], ' '.join(cs.get('textOriginal', cs.get('textDisplay', '')).split())[:160].replace(';', ',').replace('|', ' ')]))
for _id, r in _perf.items():
    if _id not in ('', 'TBD', *_seen) and r.get('public_ist', '')[:10] > (_now - dt.timedelta(days=14)).isoformat()[:10]: _out.append('MISSING;' + _id)
# hook numbers, once per reel, 3 days after it went public
def _an(**a): return _run('YOUTUBE_QUERY_ANALYTICS', dict(ids='channel==MINE', startDate='2026-11-01', endDate=_now.date().isoformat(), **a), 'youtube_maimon-mealy').get('rows') or []
_due = [r['video_id'] for r in _hooks if r['video_id'] in _seen and not r['stay'] and (_perf.get(r['video_id'], {}).get('public_ist') or '9')[:16] < (_now + dt.timedelta(hours=5.5 - 72)).strftime('%Y-%m-%d %H:%M')]
_base = {x[0]: x[1:] for x in _an(metrics='views,engagedViews,averageViewDuration,averageViewPercentage,subscribersGained', dimensions='video', filters='video==' + ','.join(_due))} if _due else {}
for v, (vw, en, sec, pct, sub) in _base.items():
    if vw < 100 or not pct: continue
    length = sec * 100 / pct; c = _an(metrics='audienceWatchRatio', dimensions='elapsedVideoTimeRatio', filters='video==' + v)
    at = lambda s: next((x[1] / c[0][1] for x in c if x[0] * length >= s), None) if c and c[0][1] else None
    f = lambda x: '' if x is None else f'{x:.3f}'
    _out.append(';'.join(['HOOK', v, str(vw), f(en / vw), f(at(3)), f(at(6)), f'{pct:.0f}', f'{length:.0f}', str(sub)]))
print('\n'.join(_out + ['COUNT;' + ';'.join(_count)]))

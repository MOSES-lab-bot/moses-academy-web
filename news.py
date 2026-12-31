"""Shared news cache. No private academy state or model access."""
import concurrent.futures
import email.utils
import json
import os
import threading
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from urllib import request, parse, error

RSS = [('OpenAI', 'https://openai.com/news/rss.xml'),
       ('Hugging Face', 'https://huggingface.co/blog/feed.xml')]
INTERVAL = max(600, int(os.environ.get('NEWS_INTERVAL', '600')))
lock = threading.Lock()
state = {'items': [], 'sources': [], 'checked_at': None, 'refreshing': False,
         'x_configured': bool(os.environ.get('X_BEARER_TOKEN'))}
last_attempt = 0

def timestamp(value):
    try:
        return email.utils.parsedate_to_datetime(value).astimezone(timezone.utc).isoformat()
    except (TypeError, ValueError):
        try:
            return datetime.fromisoformat(value.replace('Z', '+00:00')).astimezone(timezone.utc).isoformat()
        except (ValueError, AttributeError):
            return None

def fetch(url, token=None):
    headers = {'User-Agent': 'MosesAcademy/0.3 (+news-reader)'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    with request.urlopen(request.Request(url, headers=headers), timeout=15) as response:
        return response.read(2_000_000)

def rss(source):
    name, url = source
    root = ET.fromstring(fetch(url))
    results = []
    for item in root.findall('.//item')[:25]:
        link = item.findtext('link', '')
        title = item.findtext('title', '').strip()
        if parse.urlsplit(link).scheme == 'https' and title:
            results.append(dict(title=title, url=link, source=name, kind='official',
                                published_at=timestamp(item.findtext('pubDate'))))
    return results

def x_posts():
    token = os.environ['X_BEARER_TOKEN']
    query = os.environ.get('X_NEWS_QUERY', '(from:OpenAI OR from:AnthropicAI OR from:GoogleDeepMind OR from:huggingface) -is:retweet')
    url = 'https://api.x.com/2/tweets/search/recent?' + parse.urlencode(
        {'query': query, 'max_results': 10, 'tweet.fields': 'created_at'})
    data = json.loads(fetch(url, token))
    # Link cards keep full post rendering on X.
    return [dict(title='查看 X 原帖', url='https://x.com/i/web/status/'+item['id'],
                 source='X', kind='x', published_at=timestamp(item.get('created_at')))
            for item in data.get('data', []) if item.get('id', '').isdigit()]

def refresh():
    global last_attempt
    with lock:
        if state['refreshing'] or time.time()-last_attempt < 60:
            return
        last_attempt = time.time()
        state['refreshing'] = True
    sources = [('official:'+s[0], lambda s=s: rss(s)) for s in RSS]
    if state['x_configured']:
        sources.append(('X', x_posts))
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        tasks = [(name, pool.submit(fn)) for name, fn in sources]
        statuses = []
        with lock:
            old = list(state['items'])
        for name, task in tasks:
            try:
                items = task.result()
                names = {name.split(':')[-1]}
                old = [i for i in old if i['source'] not in names] + items
                statuses.append({'name': name, 'ok': True})
            except Exception as exc:
                code = exc.code if isinstance(exc, error.HTTPError) else None
                statuses.append({'name': name, 'ok': False,
                                 'message': 'HTTP '+str(code) if code else '本次获取失败，稍后重试'})
        unique = {i['url']: i for i in old}
        items = sorted(unique.values(), key=lambda i:i.get('published_at') or '', reverse=True)[:60]
        with lock:
            state.update(items=items, sources=statuses, checked_at=datetime.now(timezone.utc).isoformat(),
                         refreshing=False)

def snapshot():
    with lock:
        return json.loads(json.dumps(state))

def request_refresh():
    with lock:
        elapsed = time.time()-last_attempt
    if elapsed >= 60:
        threading.Thread(target=refresh, daemon=True).start()
    return snapshot()

def schedule():
    while True:
        refresh()
        time.sleep(INTERVAL)

"""Public course and news portal. Run separately from the private academy."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json
import os
import threading
import news

ROOT = Path(__file__).resolve().parent
FILES = {'/app.js': ('app.js','text/javascript'),'/': ('public.html', 'text/html; charset=utf-8'),
         '/news': ('public.html', 'text/html; charset=utf-8'),
         '/public.css': ('public.css', 'text/css'),
         '/public.js': ('public.js', 'text/javascript'),
         '/learn.html': ('learn.html', 'text/html; charset=utf-8'),
         '/learn.js': ('learn.js', 'text/javascript'),
         '/learn.css': ('learn.css', 'text/css')}
class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        status, kind = 200, 'application/json; charset=utf-8'
        if path in ('/api/news', '/api/news/refresh'):
            result = news.request_refresh()
            payload = json.dumps(result, ensure_ascii=False).encode()
        elif path == '/health':
            payload = b'{"service":"moses-public","version":"0.3"}'
        elif path in FILES:
            name, kind = FILES[path]
            payload = (ROOT/name).read_bytes()
        else:
            payload, status = b'{"error":"not found"}', 404
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https: http://127.0.0.1:* http://localhost:*; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(payload)

if __name__ == '__main__':
    threading.Thread(target=news.schedule, daemon=True).start()
    port = int(os.getenv('PORT', '8770'))
    host = os.getenv('PUBLIC_HOST', '127.0.0.1')
    print(f'Moses public portal on {host}:{port}', flush=True)
    ThreadingHTTPServer((host, port), Handler).serve_forever()

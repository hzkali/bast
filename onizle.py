"""Siteyi yerelde önizlemek için küçük sunucu.

Kullanım:  python onizle.py   ->  http://localhost:8000
Uzantısız adresleri (ör. /hakkimda) ilgili .html dosyasından sunar,
.html ile gelen adresleri temiz adrese yönlendirir (.htaccess ile aynı davranış).
"""
import http.server
import os
import socketserver
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_GET(self):
        parts = urllib.parse.urlsplit(self.path)
        path = urllib.parse.unquote(parts.path)

        # .html ile gelen adresi temiz adrese yönlendir
        if path.endswith(".html"):
            clean = path[:-5]
            if clean.endswith("/index"):
                clean = clean[:-5]
            self.send_response(301)
            self.send_header("Location", urllib.parse.quote(clean or "/") + (("?" + parts.query) if parts.query else ""))
            self.end_headers()
            return

        # uzantısız adres -> .html dosyası (aynı adda klasör olsa bile)
        local = os.path.join(ROOT, path.lstrip("/").rstrip("/"))
        if path not in ("", "/") and os.path.isfile(local + ".html"):
            self.path = urllib.parse.quote(path.rstrip("/") + ".html") + (("?" + parts.query) if parts.query else "")
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("", PORT), Handler) as httpd:
        print(f"Önizleme: http://localhost:{PORT}")
        httpd.serve_forever()

"""Local dev server: like `python -m http.server`, but tells the browser never to cache.

Plain http.server sends no cache headers, so browsers keep serving stale ES modules after you
edit them. Run from the project folder:  python serve.py   (then open http://127.0.0.1:8000/)
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8000), NoCacheHandler).serve_forever()

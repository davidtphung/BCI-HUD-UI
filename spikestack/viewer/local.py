"""Test-only loopback origin serving just the generated document."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler,HTTPServer
from pathlib import Path
from threading import Thread

@contextmanager
def serve():
    data=(Path(__file__).resolve().parents[1]/'build'/'SpikeStack.html').read_bytes()
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path!='/':
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        def log_message(self,*args):
            pass
    with HTTPServer(('127.0.0.1',0),Handler) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:%d/'%server.server_port
        finally:
            server.shutdown()
            thread.join()

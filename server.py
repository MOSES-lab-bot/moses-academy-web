"""Optional desktop edition. Never deploy this process or forward its port."""
import json
from http.server import ThreadingHTTPServer
from public_server import Handler
from providers import codex


class Desktop(Handler):
    def do_POST(self):
        address = f"127.0.0.1:{self.server.server_port}"
        if self.path != "/local/codex":
            return self.send_error(404)
        if (self.headers.get("Host") != address or
                self.headers.get("Origin") != "http://" + address or
                self.headers.get("X-Academy") != "local" or
                self.headers.get_content_type() != "application/json"):
            return self.send_error(403)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 160000:
                return self.send_error(413)
            data = json.loads(self.rfile.read(size))
            question = data.get("question") if isinstance(data, dict) else None
            if not isinstance(question, str) or not question.strip() or len(question) > 42000:
                return self.send_error(400)
        except (ValueError, UnicodeError):
            return self.send_error(400)
        try:
            result = {"reply": codex([{"role": "user", "content": question}])}
        except ValueError as error:
            result = {"error": str(error)}
        body = json.dumps(result).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("Moses Academy http://127.0.0.1:8766/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8766), Desktop).serve_forever()

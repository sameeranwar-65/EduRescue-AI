
"""
EduRescue AI Backend & Static Application Server (Python 3 stdlib, zero external dependencies).
Serves the frontend and provides secure server-side Gemini API endpoints (/api/*).
Run: python start_edurescue.py
"""
import functools
import http.server
import json
import os
import socket
import socketserver
import sys
import webbrowser

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.gemini_service import (
    AIServiceError,
    explain_topic,
    generate_mcqs,
    generate_study_plan,
    get_gemini_config,
    load_dotenv,
    tutor_chat,
)

MAX_BODY_BYTES = 32 * 1024
BLOCKED_PREFIXES = ("/.env", "/.git", "/backend", "/start_edurescue.py")


class EduRescueHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".jsx": "text/javascript; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
    }

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise AIServiceError(400, "INVALID_LENGTH", "Invalid Content-Length header.")
        if length <= 0:
            raise AIServiceError(400, "EMPTY_BODY", "Request body is required.")
        if length > MAX_BODY_BYTES:
            raise AIServiceError(413, "PAYLOAD_TOO_LARGE", "Request payload exceeds limit.")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise AIServiceError(400, "INVALID_JSON", "Request body must be valid JSON.")
        if not isinstance(data, dict):
            raise AIServiceError(400, "INVALID_JSON", "JSON payload must be an object.")
        return data

    def _is_blocked_path(self):
        clean_path = self.path.split("?", 1)[0].lower()
        return any(clean_path.startswith(prefix) for prefix in BLOCKED_PREFIXES) or clean_path.endswith(".py")

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0]
        if clean_path == "/api/health":
            cfg = get_gemini_config()
            self._send_json(
                200,
                {
                    "ok": True,
                    "configured": cfg["configured"],
                    "model": cfg["model"],
                    "mode": "gemini" if cfg["configured"] else "fallback",
                },
            )
            return

        if self._is_blocked_path():
            self._send_json(403, {"error": "Access denied."})
            return

        super().do_GET()

    def do_POST(self):
        clean_path = self.path.split("?", 1)[0]
        routes = {
            "/api/explain": explain_topic,
            "/api/mcq": generate_mcqs,
            "/api/plan": generate_study_plan,
            "/api/tutor": tutor_chat,
        }

        handler_fn = routes.get(clean_path)
        if handler_fn is None:
            self._send_json(404, {"code": "NOT_FOUND", "error": "Unknown API endpoint."})
            return

        try:
            data = self._read_json_body()
            result = handler_fn(data)
            self._send_json(200, result)
        except AIServiceError as err:
            self._send_json(err.status_code, {"code": err.code, "error": err.message})
        except Exception:
            self._send_json(
                500,
                {
                    "code": "SERVER_ERROR",
                    "error": "Unexpected server error while processing AI request.",
                },
            )


class ThreadingHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    load_dotenv()
    port = int(os.environ.get("PORT", "3000") or "3000")
    handler = functools.partial(EduRescueHandler, directory=ROOT_DIR)
    with ThreadingHTTPServer(("0.0.0.0", port), handler) as httpd:
        local_url = f"http://localhost:{port}/"
        external_url = os.environ.get("RENDER_EXTERNAL_URL")
        public_url = os.environ.get("PUBLIC_URL")
        lan_url = None
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
                probe.connect(("8.8.8.8", 80))
                lan_ip = probe.getsockname()[0]
            if lan_ip and not lan_ip.startswith("127."):
                lan_url = f"http://{lan_ip}:{port}/"
        except OSError:
            pass

        url = external_url or public_url or local_url
        cfg = get_gemini_config()
        mode_label = f"Gemini Live ({cfg['model']})" if cfg["configured"] else "Offline Fallback (GEMINI_API_KEY not set)"
        print(f"EduRescue AI running at {url} | Mode: {mode_label}")
        print(f"Local link: {local_url}")
        if lan_url:
            print(f"Same Wi-Fi/device link: {lan_url}")
        print("Press Ctrl+C to stop the server.")
        if "--no-browser" not in sys.argv:
            try:
                webbrowser.open(url)
            except Exception:
                pass
        httpd.serve_forever()


if __name__ == "__main__":
    main()

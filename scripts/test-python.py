"""Exercise SDK serialization and response parsing against a loopback fixture."""

import io
import json
import os
import threading
import uuid
from contextlib import redirect_stdout
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

examples = Path(__file__).resolve().parents[1] / "examples"
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
token = uuid.uuid4().hex
os.environ["FREEAI_API_KEY"] = token
os.environ["OPENAI_API_KEY"] = "unrelated"
calls = []


class Fixture(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        calls.append((self.path, self.headers.get("Authorization"), body))
        result = json.dumps({
            "id": "example", "object": "chat.completion", "created": 1, "model": body["model"],
            "choices": [{"message": {"role": "assistant", "content": "OK"},
                         "index": 0, "finish_reason": "stop"}],
            "usage": {"prompt_tokens": 6, "completion_tokens": 1, "total_tokens": 7},
        }).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(result)))
        self.end_headers()
        self.wfile.write(result)


with ThreadingHTTPServer(("127.0.0.1", 0), Fixture) as server:
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        for library in ("langchain", "llamaindex", "litellm"):
            path = examples / library / "chat.py"
            source = path.read_text()
            assert source.count("https://www.freeai.com/api/v1") == 1
            local = source.replace("https://www.freeai.com", f"http://127.0.0.1:{server.server_port}")
            calls.clear()
            output = io.StringIO()
            with redirect_stdout(output):
                exec(compile(local, str(path), "exec"), {"__name__": "__main__"})
            (request,) = calls
            url, authorization, body = request
            assert url == "/api/v1/chat/completions", url
            assert authorization == "Bearer " + token
            assert body["model"] == "auto/coding:free", body["model"]
            assert body["messages"][-1]["content"] == "Reply with just OK."
            assert "OK" in output.getvalue().splitlines()
            print(library, "passed")
    finally:
        server.shutdown()
        thread.join()

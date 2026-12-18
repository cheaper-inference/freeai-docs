"""Exercise real SDK serialization with an in-process HTTP response."""

import io
import json
import os
import runpy
import uuid
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

import httpx

examples = Path(__file__).resolve().parents[1] / "examples"
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
token = uuid.uuid4().hex
os.environ["FREEAI_API_KEY"] = token
os.environ["OPENAI_API_KEY"] = "unrelated"


def respond(client, request, **kwargs):
    assert str(request.url) == "https://www.freeai.com/api/v1/chat/completions"
    assert request.method == "POST"
    assert request.headers["Authorization"] == "Bearer " + token
    body = json.loads(request.read())
    assert body["model"] == "auto/coding:free"
    assert body["messages"][-1]["content"] == "Reply with just OK."
    return httpx.Response(200, request=request, json={
        "id": "example", "object": "chat.completion", "created": 1, "model": body["model"],
        "choices": [{"message": {"role": "assistant", "content": "OK"},
                     "index": 0, "finish_reason": "stop"}],
        "usage": {"prompt_tokens": 6, "completion_tokens": 1, "total_tokens": 7},
    })


for library in ("langchain", "llamaindex", "litellm"):
    output = io.StringIO()
    with patch.object(httpx.Client, "send", autospec=True, side_effect=respond) as send:
        with redirect_stdout(output):
            runpy.run_path(str(examples / library / "chat.py"))
        send.assert_called_once()
    assert "OK" in output.getvalue().splitlines()
    print(library, "passed")

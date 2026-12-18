# Use FreeAI with LiteLLM

[Set FREEAI_API_KEY](api.md) in the process making upstream requests. Use the Python SDK for one application or expose a `freeai` model alias through your LiteLLM proxy.

## Call FreeAI from Python

In a Python 3.11 virtual environment, run the [chat example](../examples/litellm/chat.py) from the repository root.

```sh
python -m pip install litellm
python examples/litellm/chat.py
```

The `openai/` prefix selects LiteLLM's Chat Completions adapter. LiteLLM sends the remaining model ID, `auto/coding:free`, to the FreeAI base URL.

```python
import os

from litellm import completion

key = os.environ.get("FREEAI_API_KEY", "").strip()
if not key:
    raise SystemExit("Set FREEAI_API_KEY before running this example.")

result = completion(
    model="openai/auto/coding:free",
    api_base="https://www.freeai.com/api/v1",
    api_key=key,
    messages=[{"role": "user", "content": "Reply with just OK."}],
)
print(result.choices[0].message.content)
```

## Add FreeAI to a LiteLLM proxy

For an existing proxy, add only the model entry to your `model_list` and preserve your authentication settings. For a new local proxy, use the full [config.yaml](../examples/litellm/config.yaml).

```yaml
model_list:
  - model_name: freeai
    litellm_params:
      model: openai/auto/coding:free
      api_base: https://www.freeai.com/api/v1
      api_key: os.environ/FREEAI_API_KEY
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

To test locally, generate a separate temporary master key and start the proxy in the background. Wait for startup before running the request in the same shell.

```sh
python -m pip install 'litellm[proxy]'
export LITELLM_MASTER_KEY="$(python -c 'import secrets; print("sk-" + secrets.token_hex(32))')"
litellm --config examples/litellm/config.yaml --host 127.0.0.1 --port 4000 &
proxy_pid=$!
```

```sh
curl -sS http://127.0.0.1:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model":"freeai","messages":[{"role":"user","content":"Reply with just OK."}]}'
```

Look for a short reply in `choices[0].message.content`. Stop the test proxy with `kill "$proxy_pid"` and clear the temporary key with `unset LITELLM_MASTER_KEY`. For shared use, give each client a restricted proxy key and keep both the master key and the FreeAI token on the proxy.

[LiteLLM OpenAI-compatible endpoint reference](https://docs.litellm.ai/docs/providers/openai_compatible)

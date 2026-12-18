# Use FreeAI with LlamaIndex

[Set FREEAI_API_KEY](api.md), then run this in a Python 3.11 or newer virtual environment from the repository root.

```sh
python -m pip install llama-index-llms-openai-like
python examples/llamaindex/chat.py
```

## Send a chat message

Use `OpenAILike` with `is_chat_model=True` to send messages to FreeAI's Chat Completions endpoint. The [example](../examples/llamaindex/chat.py) needs no index or embedding credentials.

```python
import os

from llama_index.core.llms import ChatMessage
from llama_index.llms.openai_like import OpenAILike

key = os.environ.get("FREEAI_API_KEY", "").strip()
if not key:
    raise SystemExit("Set FREEAI_API_KEY before running this example.")

freeai = OpenAILike(
    model="auto/coding:free",
    api_base="https://www.freeai.com/api/v1",
    api_key=key,
    is_chat_model=True,
)
reply = freeai.chat([ChatMessage(role="user", content="Reply with just OK.")])
print(reply.message.content)
```

Expect a short reply such as `OK`. If you already have a retrieval index, use `index.as_query_engine(llm=freeai)` to select FreeAI for answer generation. Keep your existing embedding model for retrieval. Check that you can share retrieved content with FreeAI before querying private documents.

[LlamaIndex OpenAILike reference](https://developers.llamaindex.ai/python/framework-api-reference/llms/openai_like/)

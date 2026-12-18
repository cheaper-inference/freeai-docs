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

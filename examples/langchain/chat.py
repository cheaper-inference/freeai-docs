import os

from langchain_openai import ChatOpenAI

key = os.environ.get("FREEAI_API_KEY", "").strip()
if not key:
    raise SystemExit("Set FREEAI_API_KEY before running this example.")

freeai = ChatOpenAI(
    model="auto/coding:free",
    base_url="https://www.freeai.com/api/v1",
    api_key=key,
    use_responses_api=False,
)
print(freeai.invoke("Reply with just OK.").content)

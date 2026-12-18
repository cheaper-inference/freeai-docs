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

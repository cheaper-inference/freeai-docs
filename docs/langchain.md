# Use FreeAI with LangChain

[Set FREEAI_API_KEY](api.md) in your Python process. Install `langchain-openai` in a Python 3.11 or newer virtual environment and run the [chat example](../examples/langchain/chat.py) from the repository root.

```sh
python -m pip install langchain-openai
python examples/langchain/chat.py
```

## Create a FreeAI chat model

`ChatOpenAI` sends the prompt to FreeAI when you set the URL and key on the model. `use_responses_api=False` selects Chat Completions.

```python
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
```

Expect a short reply such as `OK`. To use FreeAI in one chain, pass this chat model to that chain, for example `chain = prompt_template | freeai`. Other chains can keep their existing models. Read the answer from `.content` because the adapter can discard provider-specific fields.

[LangChain ChatOpenAI reference](https://docs.langchain.com/oss/python/integrations/chat/openai)

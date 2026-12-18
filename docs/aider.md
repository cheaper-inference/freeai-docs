# Select FreeAI in Aider

Follow [API setup](api.md) to set `FREEAI_API_KEY`. From a trusted project, run [freeai.sh](../examples/aider/freeai.sh) with `sh` or use this command in a POSIX shell.

```sh
AIDER_OPENAI_API_KEY="${FREEAI_API_KEY:?Set FREEAI_API_KEY first}" \
  aider --openai-api-base https://www.freeai.com/api/v1 \
    --alias freeai:openai/auto/coding:free \
    --model freeai --weak-model freeai --editor-model freeai
```

This registers the `freeai` alias for the session and uses it for chat, lightweight tasks such as commit messages, and editing. The `openai/` prefix selects Aider's API adapter. FreeAI receives `auto/coding:free` as the model ID.

For a first check, start in an empty directory and enter `/ask Write a Python function to reverse a string.` Use `/model freeai` to reselect the alias. Exit and launch Aider normally to return to your usual endpoint.

Aider can warn that the model's cost or context window is unknown. If you see an authentication error, check for conflicting `AIDER_OPENAI_API_KEY` values in local dotenv files. Never commit a token.

See Aider's [OpenAI-compatible API instructions](https://aider.chat/docs/llms/openai-compat.html) and [option reference](https://aider.chat/docs/config/options).

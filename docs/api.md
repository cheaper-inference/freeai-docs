# FreeAI API setup and troubleshooting

[Create a FreeAI API token](https://www.freeai.com/settings/api) under **Settings → API**. A FreeAI token authenticates both model discovery and Chat Completions. Store it in your client's secret store or the environment of the process that makes requests.

For a temporary Bash or Zsh session, enter the token at the hidden prompt. The token stays out of shell history.

```sh
printf 'FreeAI token: '
read -rs FREEAI_API_KEY
printf '\n'
export FREEAI_API_KEY
```

Do not paste a token into chat, a shared config, a URL or client-side JavaScript. Before using an agent on private code, check which files and tool results it sends and obtain permission to share them.

## Send the first request

Use the base URL `https://www.freeai.com/api/v1` with an OpenAI-compatible Chat Completions client. Use the full URL below for direct HTTP.

```sh
curl -sS --fail-with-body https://www.freeai.com/api/v1/chat/completions \
  -H "Authorization: Bearer ${FREEAI_API_KEY:?Set FREEAI_API_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{"model":"auto/coding:free","messages":[{"role":"user","content":"Reply with just OK."}]}'
```

Read the text at `choices[0].message.content`. To run both the model discovery and chat checks from a checkout, use `node scripts/check-freeai.mjs` with Node.js 22 or newer.

## Discover models

The authenticated list includes the following three Auto routes and individual free models. The available models change with capacity. Save a stable Auto route for regular use and refresh the list before choosing a specific model.

```sh
curl -sS --fail-with-body https://www.freeai.com/api/v1/models \
  -H "Authorization: Bearer ${FREEAI_API_KEY:?Set FREEAI_API_KEY}" |
  jq -r '.data[] | [.id, .name, .context_length] | @tsv'
```

| Model ID | Best for | Listed context | Input / output cost |
| --- | --- | --- | --- |
| `auto/coding:free` | Code, tests and debugging | 128,000 tokens | $0 / $0 |
| `auto/chat:free` | Short questions and fast replies | 128,000 tokens | $0 / $0 |
| `auto/reasoning:free` | Questions that benefit from more reasoning | 128,000 tokens | $0 / $0 |

All three routes are free. FreeAI has no per-minute or daily request limits. See [Auto route capabilities](https://www.freeai.com/docs#auto-route-capabilities) and [current usage policies](https://www.freeai.com/docs#usage-and-privacy) on FreeAI.com.

Each Auto ID selects a model at request time. Actual capacity and output limits depend on the selected model. The default output budget is 16,000 tokens, including reasoning. If specifying a budget, use only one of `max_tokens` and `max_completion_tokens`. Avoid tiny budgets on reasoning tasks.

A client prefix such as `freeai/` or `openai/` selects a provider or adapter locally. Send the exact ID from `data[].id`, including the slash and `:free`, to FreeAI.

## Request controls

All Auto routes accept function tools. For `tool_choice`, use `auto` to let the model choose or `none` to disable tool calls. Use `required` or a named function only when a compatible model is available. Define the named function in `tools`. When the combination is unsupported, FreeAI can return an error.

FreeAI forwards `temperature` and `top_p` to the serving model. Direct free routes omit `top_k`.

For `auto/reasoning:free`, request an effort level with `reasoning_effort`. Start with `low`, `medium` or `high`. Direct routes also forward these fields inside the `reasoning` object.

| Field | Value |
| --- | --- |
| `enabled` | `true` or `false` |
| `effort` | Requested level of effort |
| `max_tokens` | Positive integer within the total output budget |

Use one control at a time. The serving model may ignore or reject unsupported settings. Choosing Auto Reasoning does not guarantee a particular model or reasoning behavior. See [the OpenAPI specification](https://www.freeai.com/openapi.json) for the request schema.

## Stream a response

Set `stream` to `true` and read server-sent events. Append text from `choices[0].delta.content` when present. Some chunks carry only metadata or usage.

```sh
curl -NsS --fail-with-body https://www.freeai.com/api/v1/chat/completions \
  -H "Authorization: Bearer ${FREEAI_API_KEY:?Set FREEAI_API_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{"model":"auto/coding:free","stream":true,"messages":[{"role":"user","content":"Explain a queue in one sentence."}]}'
```

## Request a tool call

All three Auto routes can select a compatible model for requests with tools. Start with `tool_choice` set to `auto`. The model may return text instead. Availability depends on the combination of features requested.

```json
{
  "model": "auto/coding:free",
  "messages": [{"role": "user", "content": "Use get_build to check build 42."}],
  "tools": [{
    "type": "function",
    "function": {
      "name": "get_build",
      "description": "Read a build status by ID.",
      "parameters": {
        "type": "object",
        "properties": {"id": {"type": "integer"}},
        "required": ["id"]
      }
    }
  }],
  "tool_choice": "auto"
}
```

Inspect `choices[0].message.tool_calls`. Validate the function name, arguments and permissions in your application. To continue, append the assistant message and a `role: "tool"` message with the matching `tool_call_id` and result. Send the updated conversation to Chat Completions. Keep actions that change files or external systems subject to user approval.

## Recover from errors

| Symptom | Action |
| --- | --- |
| HTTP 401 | Check the FreeAI token in the process making the request. Restart a server after changing its environment. |
| HTTP 404 or an HTML response | Check the host and the single `/api/v1` suffix. Use Chat Completions. |
| `model_not_free` | Refresh the model list or use `auto/coding:free`. |
| `context_length_exceeded` or HTTP 413 | Trim message history, attachments or output budget. |
| `unsupported_parameter` | Remove the flagged option. For tool selection, try `auto`. |
| HTTP 429 | Follow `Retry-After` when present. Otherwise, retry safe requests with bounded exponential backoff. |
| `no_free_candidates` | Check the error reason. Simplify incompatible requests. For temporary capacity issues, retry with bounded backoff. |
| HTTP 502 or 504 | Retry a safe request after a short delay. Check for already executed tool calls before replaying an agent turn. |

When finished with a temporary shell, run `unset FREEAI_API_KEY`. If a token leaks, revoke it in FreeAI settings and replace it in each client.

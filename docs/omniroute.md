# Connect FreeAI to OmniRoute

Use [FreeAI](https://www.freeai.com/) as an upstream provider and keep your clients pointed at OmniRoute. You need two credentials. The FreeAI token goes into OmniRoute. Your client uses a separate OmniRoute API key.

## Upgrading with an existing connection

If you already have a custom connection with the exact prefix `freeai`, move it to a unique prefix such as `freeai-local` before upgrading to a release that includes FreeAI. Update client model IDs, key group permissions and model overrides, then test access. Until the built-in connection is active, chat and management views can resolve the same prefix differently. Once active, the built-in provider owns `freeai`.

## Add the connection

1. [Create a FreeAI token](api.md) and open **Dashboard → Providers** in [OmniRoute](https://github.com/cheaper-inference/OmniRoute/blob/main/docs/getting-started/QUICK-START.md).
2. If your version lists **FreeAI**, check the website is `www.freeai.com`. The entries **Free.ai** and **FreeAIAPIKey** belong to different services. Never enter a FreeAI token in those connections.
3. On versions without the built-in entry, add a custom OpenAI-compatible Chat Completions provider. Use a distinct local prefix such as `freeai-local` and the following settings.
4. Save the FreeAI token in the upstream API key field, test the connection and refresh the model list. If you need to add a model manually, use `auto/coding:free`.

```text
Name       FreeAI
Base URL   https://www.freeai.com/api/v1
Model ID   auto/coding:free
```

## Select FreeAI from a client

In **Dashboard → API Keys**, create or select an OmniRoute key and make it available as `OMNIROUTE_API_KEY`. On the default local port, look up the exact model ID with `jq`.

```sh
curl -fsS http://localhost:20128/v1/models \
  -H "Authorization: Bearer ${OMNIROUTE_API_KEY:?Set OMNIROUTE_API_KEY}" |
  jq -r '.data[].id | select(endswith("/auto/coding:free"))'
```

Use the full ID returned for your connection. The built-in prefix is `freeai`. If your custom entry uses a different prefix, replace the value of `MODEL` below with its returned ID.

```sh
MODEL=freeai/auto/coding:free
curl -sS --fail-with-body http://localhost:20128/v1/chat/completions \
  -H "Authorization: Bearer ${OMNIROUTE_API_KEY:?Set OMNIROUTE_API_KEY}" \
  -H 'Content-Type: application/json' \
  -d "{\"model\":\"$MODEL\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with just OK.\"}]}"
```

Check the connection used in the OmniRoute dashboard. The upstream model ID retains `auto/` and `:free`. If the connection fails, test the [direct API request](api.md#send-the-first-request) to isolate upstream authentication from local routing.

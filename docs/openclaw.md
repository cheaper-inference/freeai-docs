# Use FreeAI in OpenClaw

Set `FREEAI_API_KEY` in the environment of the OpenClaw Gateway using [API setup](api.md). If you run the Gateway as a service, configure the key for that service and restart it. A key exported only in a terminal may be invisible to the service.

## Add a selectable FreeAI provider

Merge the `freeai` entry from [openclaw.json](../examples/openclaw/openclaw.json) into `models.providers` in `~/.openclaw/openclaw.json`. Leave existing providers and defaults in place. Keep the environment reference literal so OpenClaw can resolve it at runtime.

```json
{
  "models": {
    "providers": {
      "freeai": {
        "name": "FreeAI",
        "baseUrl": "https://www.freeai.com/api/v1",
        "api": "openai-completions",
        "apiKey": "${FREEAI_API_KEY}",
        "models": [
          {
            "id": "auto/coding:free",
            "name": "FreeAI Auto Coding",
            "contextWindow": 128000
          }
        ]
      }
    }
  }
}
```

Alternatively, from a checkout of this documentation repository, add just that entry using the OpenClaw CLI and `jq`.

```sh
openclaw config set models.providers.freeai "$(jq -ce '.models.providers.freeai' examples/openclaw/openclaw.json)" --strict-json --merge
```

## Test one session

Check the configuration and confirm that the provider lists `freeai/auto/coding:free`.

```sh
openclaw config validate
openclaw models list --provider freeai
```

Start a fresh chat so previous messages stay out of the test. Send the following command, then ask the agent to reply with just `OK`.

```text
/model freeai/auto/coding:free -s
```

The `-s` flag limits the change to this session. Use `/model default -s` to return to your configured default. If FreeAI appears in the catalog but selection fails, check the agent's model policy with its administrator. For a 401 response, confirm the Gateway has access to the FreeAI key.

See [OpenClaw custom providers](https://docs.openclaw.ai/gateway/config-tools/custom-providers) and [session model selection](https://docs.openclaw.ai/concepts/models).

For API key sign-in through the OpenClaw CLI and a refreshable model list, see the [local FreeAI provider plugin](openclaw-plugin.md).

# Use FreeAI in OpenCode

OpenCode can list FreeAI models in `/models` while keeping your existing provider and default model. Follow [API setup](api.md) to set `FREEAI_API_KEY` in the environment of the OpenCode server.

## Add FreeAI in OpenCode v2

Run `opencode --version` first. OpenCode 2.6.4 supports [gateway discovery](https://opencode.ai/docs/providers/#gateway-model-discovery). On 2.2.5 the explicit Auto Coding entry works, but the client ignores discovery.

Merge the `freeai` entry from [opencode.json](../examples/opencode/opencode.json) into `providers` in your project's `opencode.json` or your user config at `~/.config/opencode/opencode.json`. For a new file, use the whole example.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "providers": {
    "freeai": {
      "name": "FreeAI",
      "env": ["FREEAI_API_KEY"],
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": { "baseURL": "https://www.freeai.com/api/v1" },
      "discovery": { "format": "openai" },
      "models": {
        "auto/coding:free": {
          "name": "FreeAI Auto Coding",
          "capabilities": { "tools": true },
          "limit": { "context": 128000 }
        }
      }
    }
  }
}
```

On a discovery-capable release, OpenCode uses the key to discover models at `GET https://www.freeai.com/api/v1/models`. The explicit entry keeps **FreeAI Auto Coding** in the configuration even if discovery is unavailable. If your version rejects `discovery`, remove just that line to use the explicit entry.

## Check the connection

Run `opencode models --standalone` from the project directory and look for `freeai/auto/coding:free`. If you also see `freeai/auto/chat:free` with only the template above, discovery is working. The first list can appear before discovery finishes. If you only see Auto Coding, wait a moment and repeat the command. If other models still do not appear, check the [authenticated model list](api.md#discover-models) and your OpenCode version.

In a new session, open `/models` and select **FreeAI Auto Coding**. To test from the command line with the example config, run this from a checkout of this documentation repository.

```sh
cd examples/opencode
opencode run --model freeai/auto/coding:free "Reply with only OK. Do not use tools."
```

The first `freeai/` selects the provider. The full ID sent to FreeAI is `auto/coding:free`. If authentication fails, check the key in the server environment and restart the server after changing it. Check `/connect` for outdated saved credentials if the problem persists.

## OpenCode v1

Use [opencode-v1.json](../examples/opencode/opencode-v1.json) as your `opencode.json` template. V1 uses the singular `provider` field, `npm` and `options`. It lists Auto Coding explicitly. Keep the two config formats separate.

See [OpenCode provider discovery](https://opencode.ai/docs/providers/#gateway-model-discovery), [model selectors](https://opencode.ai/docs/models/#references) and [OpenCode v1 providers](https://opencode.ai/v1/docs/providers/).

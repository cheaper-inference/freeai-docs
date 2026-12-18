# Select FreeAI in Cline

Create a FreeAI token with [API setup](api.md). For a quick connection in the VS Code extension, open Cline settings and choose **OpenAI Compatible**. Enter these values and paste your token into **API Key**.

```text
Base URL    https://www.freeai.com/api/v1
Model ID    auto/coding:free
```

If you use separate models for Plan and Act, configure the mode you want to try. Start a new task in an empty workspace and ask for a one-line JavaScript example. Check the base URL before submitting the task.

## Add a named provider to Cline CLI

Cline CLI versions with a local model registry can show **FreeAI** as a separate provider. Close Cline and open `~/.cline/data/settings/models.json` in the default profile. If the file exists, add just the `freeai` entry under its existing `providers` object. For a new file, use [models.json](../examples/cline/models.json).

```json
{
  "version": 1,
  "providers": {
    "freeai": {
      "provider": {
        "name": "FreeAI",
        "baseUrl": "https://www.freeai.com/api/v1",
        "protocol": "openai-chat",
        "client": "openai-compatible",
        "defaultModelId": "auto/coding:free",
        "capabilities": ["tools"]
      },
      "models": {
        "auto/coding:free": { "name": "FreeAI Auto Coding" }
      }
    }
  }
}
```

Run `cline auth`, select **FreeAI**, and enter the token when prompted. Keep it out of `models.json`. Start an interactive session with the registered provider.

```sh
cline --provider freeai --model auto/coding:free --plan
```

If FreeAI is missing from the picker, check that the active profile uses the settings directory you edited. Older clients can use the OpenAI Compatible settings above.

References include [Cline's provider guide](https://github.com/cline/cline/blob/main/docs/provider-config/openai-compatible.mdx), [CLI flags](https://github.com/cline/cline/blob/main/docs/cli/cli-reference.mdx) and [the registry schema](https://github.com/cline/cline/blob/main/sdk/packages/core/src/services/providers/local-provider-registry.ts).

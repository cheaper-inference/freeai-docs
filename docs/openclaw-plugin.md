# Install the FreeAI provider plugin for OpenClaw

This local plugin adds FreeAI to the provider picker. It registers an API key sign-in method, includes Auto Coding for offline display, and reads the free model list from `https://www.freeai.com/api/v1/models` when you refresh.

We verified installation, provider registration and configuration on OpenClaw 2026.12.14. Offline tests cover model filtering. A live agent turn on a running Gateway remains unverified. For a setup without plugin code, use the [OpenClaw JSON configuration](openclaw.md). Choose one setup per profile to avoid overlapping provider definitions.

## Install from a local checkout

Review the [plugin source](../examples/openclaw/provider-plugin/) before installation. Native plugins run inside OpenClaw. In a terminal at the root of this documentation repository, run the following commands.

```sh
node --test examples/openclaw/provider-plugin.test.mjs
openclaw plugins install ./examples/openclaw/provider-plugin
openclaw plugins info freeai
```

Review OpenClaw's installation prompts. If OpenClaw requires explicit consent, verify the requested capability is `text-inference: freeai`. If you approve, repeat the install command with `--accept-capabilities`. Run `openclaw plugins info freeai` and look for `Status: enabled`. If the plugin is disabled and allowed by your plugin policy, run `openclaw plugins enable freeai`. Restart the Gateway if prompted.

## Connect and select a model

Create a FreeAI key using [API setup](api.md). If the Gateway already has `FREEAI_API_KEY`, skip the login command. Otherwise, enter your key at the local OpenClaw prompt.

```sh
openclaw models auth login --provider freeai --method api-key
openclaw models list --provider freeai --refresh
```

In a fresh chat, send `/model freeai/auto/coding:free -s`, then ask for a short reply such as `OK`. Use `/model default -s` to switch back. The plugin sets a 4,096-token output budget and exposes text input. Some individual models have limited tool support. Start with Auto Coding for agent tasks.

If no models appear, check the plugin status and confirm the key works with the API setup test. The plugin skips endpoints that override the FreeAI URL. Remove the local installation with `openclaw plugins uninstall freeai` when you no longer need it.

See [OpenClaw local installation](https://docs.openclaw.ai/cli/plugins/install) and the [provider SDK guide](https://docs.openclaw.ai/plugins/sdk-provider-plugins).

# Select FreeAI in Continue

Create a token with [API setup](api.md). In the IDE extension, put a line of the form `FREEAI_API_KEY=your-token` in `~/.continue/.env`, replacing `your-token` with the token. Keep this file private.

Open the local Continue configuration at `~/.continue/config.yaml`. If you already have models, append the list item beginning with `- name: FreeAI Auto Coding` under `models`. For a new configuration, use [config.yaml](../examples/continue/config.yaml).

```yaml
name: FreeAI
version: 1.0.0
schema: v1
models:
  - name: FreeAI Auto Coding
    provider: openai
    apiBase: https://www.freeai.com/api/v1
    apiKey: ${{ secrets.FREEAI_API_KEY }}
    model: auto/coding:free
    roles: [chat, edit, apply]
    capabilities: [tool_use]
```

Reload Continue and select **FreeAI Auto Coding** in the chat model picker. Ask for a two-line Python function in Chat. To check tool calling, switch to Agent and ask it to list the files in a temporary project. Review each permission request.

If you see an authentication error, check whether a workspace `.env` or `.continue/.env` overrides the global token. If Agent is unavailable, confirm that `capabilities` is inside the FreeAI model entry.

See Continue's [OpenAI-compatible setup](https://docs.continue.dev/customize/model-providers/top-level/openai), [local secrets](https://docs.continue.dev/guides/configuring-models-rules-tools) and [tool support](https://docs.continue.dev/faqs).

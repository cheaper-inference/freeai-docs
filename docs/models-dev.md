# Look up FreeAI in Models.dev

[Models.dev](https://models.dev/) is a provider catalog. OpenCode uses it to populate its built-in provider list. You can [configure FreeAI in OpenCode](opencode.md) independently of catalog acceptance and refresh timing.

## Check the published catalog

This example uses `curl` and `jq` to inspect the public v2 catalog without an API token.

```sh
curl -fsS https://models.dev/experimental/v2.0/api.json |
  jq 'if .freeai then .freeai | {name, env, models: (.models | keys)} else "FreeAI is absent from this catalog snapshot. Use the custom provider." end'
```

The provider ID is `freeai`. A catalog entry describes the provider's stable routes. It cannot confirm whether a specific model has capacity for your request. For a live list, use the authenticated [FreeAI models endpoint](api.md#discover-models).

## Select a route in OpenCode

When your OpenCode version lists FreeAI, use `/connect` to configure the provider, then `/models` to select a model. Otherwise follow the [OpenCode configuration guide](opencode.md). Once connected, run a sample request.

```sh
opencode run --model freeai/auto/coding:free "Reply with only OK. Do not use tools."
```

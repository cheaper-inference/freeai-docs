# FreeAI for coding agents

Connect an editor, agent or application to [FreeAI](https://www.freeai.com/). Start with **Auto Coding** to let FreeAI select a free model with capacity for the request. You can keep your existing provider and select FreeAI for individual tasks.

[Create a token](https://www.freeai.com/settings/api) · [Make a test request](docs/api.md) · [Browse models](https://www.freeai.com/models)

| Setting | Value |
| --- | --- |
| API type | OpenAI-compatible Chat Completions |
| Base URL | `https://www.freeai.com/api/v1` |
| Environment variable | `FREEAI_API_KEY` |
| Model ID sent over HTTP | `auto/coding:free` |
| OpenCode model selector | `freeai/auto/coding:free` |

## Connect a tool

| Tool | How to select FreeAI |
| --- | --- |
| [OmniRoute](docs/omniroute.md) | Add the upstream connection, then use the model ID returned by the local gateway. |
| [OpenCode](docs/opencode.md) | Add FreeAI with automatic discovery, then select it in `/models`. A v1 template is included. |
| [Models.dev](docs/models-dev.md) | Look up the provider in the v2 catalog and distinguish catalog entries from live capacity. |
| [Cline](docs/cline.md) | Add a named CLI provider or use OpenAI Compatible in VS Code. |
| [Continue](docs/continue.md) | Add FreeAI Auto Coding to the model picker. |
| [Aider](docs/aider.md) | Launch a session with the `freeai` alias. |
| [LiteLLM](docs/litellm.md) | Use the Python adapter or expose a `freeai` proxy alias. |
| [OpenClaw](docs/openclaw.md) | Use a local [provider plugin](docs/openclaw-plugin.md) or JSON settings, then select a model for one session. |
| [Roo Code](docs/roo-code.md) | Import a profile in an existing installation. The project has ended support. |

## Build an application

Use [LangChain](docs/langchain.md), [LlamaIndex](docs/llamaindex.md) or the [Vercel AI SDK](docs/vercel-ai-sdk.md). The [examples](examples/) use short sample prompts. Check what your client sends before sharing private code, workspace context or retrieved documents.

## Check spending on paid models

If you use paid APIs alongside FreeAI, you can install the optional [Reduce AI Costs skill](https://github.com/cheaper-inference/reduce-ai-costs) in your app directory. Select your coding agent when prompted.

```sh
npx skills add cheaper-inference/reduce-ai-costs --skill reduce-ai-costs
```

Ask your agent to compare paid model calls with Cheaper Inference prices and exclude free requests. The audit requires no API key and leaves your provider settings unchanged.

## Verify your connection

After [setting the token](docs/api.md), run the following from this repository with Node.js 22 or newer.

```sh
node scripts/check-freeai.mjs
```

The check reads the model list and sends one fixed text prompt. It reads no project files and prints no credentials. See [API setup and troubleshooting](docs/api.md) for streaming, tool calls and error recovery.

## Find these guides in Context7

Use this request in an agent connected to Context7. The library ID is the GitHub organization and repository path.

```text
Use the Context7 library /cheaper-inference/freeai-docs to add FreeAI to OpenCode.
Keep my existing providers and show me how to test Auto Coding with a sample prompt.
```

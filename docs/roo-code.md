# Add a FreeAI profile to an existing Roo Code installation

Roo Code [ended support on May 15, 2026](https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/sunset.md). This guide covers existing VS Code installations that still allow direct API connections. For a new installation, see [Cline](cline.md).

1. Create a token with [API setup](api.md).
2. Open the Roo Code settings panel and select **Import**. Choose [freeai.json](../examples/roo-code/freeai.json). This selects **FreeAI** and replaces any profile already named **FreeAI**. If you have one, edit it manually instead.
3. In the **FreeAI** profile, verify that **OpenAI Compatible** is selected, paste the token in **API Key** and save. Keep the token out of the import file.
4. Select **FreeAI** in your current mode. In a temporary workspace with one sample file, ask Roo to list the files. Confirm the read-only tool request before approving it.

```json
{
  "providerProfiles": {
    "currentApiConfigName": "FreeAI",
    "apiConfigs": {
      "FreeAI": {
        "id": "freeai-coding",
        "apiProvider": "openai",
        "openAiBaseUrl": "https://www.freeai.com/api/v1",
        "openAiModelId": "auto/coding:free",
        "openAiStreamingEnabled": true
      }
    }
  }
}
```

Roo requires [native tool calls](https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/providers/openai-compatible.md). If a request reports no compatible model, retry when tool-capable capacity is available or select a model that supports tools. Avoid sharing [exported settings](https://github.com/RooCodeInc/Roo-Code/blob/main/apps/docs/docs/features/settings-management.md) because exports can include credentials.

import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry"
import { createProviderApiKeyAuthMethod, isNonSecretApiKeyMarker } from "openclaw/plugin-sdk/provider-auth"
import { register } from "./provider.js"

export default definePluginEntry({
  id: "freeai",
  name: "FreeAI",
  description: "Use FreeAI for coding and discover free models.",
  register(api) {
    register(api, { createProviderApiKeyAuthMethod, isNonSecretApiKeyMarker })
  }
})

import manifest from "./openclaw.plugin.json" with { type: "json" }

const { id, name } = manifest
const { baseUrl, api, defaultModel, models } = manifest.modelCatalog.providers[id]
const [envVar] = manifest.setup.providers[0].envVars
const [choice] = manifest.providerAuthChoices

function parseModels(rows) {
  const found = new Map()
  for (const row of rows) {
    if (row?.free !== true || typeof row.id !== "string" || !row.id.trim()) continue
    // The tool selector requires a non-streaming request with function tools.
    if (/(^|\/)toolcall$/i.test(row.id) || found.has(row.id)) continue
    const context = row.context_length
    const model = {
      id: row.id,
      name: typeof row.name === "string" && row.name.trim() ? row.name.trim() : row.id,
      input: ["text"],
      reasoning: false,
      cost: { ...models[0].cost },
      maxTokens: models[0].maxTokens
    }
    if (Number.isSafeInteger(context) && context > 0) {
      model.contextWindow = context
      model.maxTokens = Math.min(context, model.maxTokens)
    }
    if (model.id === defaultModel) model.name = models[0].name
    found.set(model.id, model)
  }
  return [...found.values()]
}

async function discover(ctx, { isNonSecretApiKeyMarker, request }) {
  if (ctx.providerIds && !ctx.providerIds.includes(id)) return null
  const override = ctx.config?.models?.providers?.[id]?.baseUrl
  if (override && override.replace(/\/+$/, "") !== baseUrl) return null
  const { apiKey, discoveryApiKey, profileId } = ctx.resolveProviderApiKey(id)
  if (!apiKey) return null
  const key = discoveryApiKey || (apiKey === envVar ? ctx.env?.[envVar] : apiKey)
  const identity = { provider: id, ...(profileId ? { profileId } : {}) }
  const failure = (status) => ({
    providers: {},
    outcomes: [{ ...identity, status, ...(status === "auth-rejected" ? { rejectionScope: "catalog" } : {}) }]
  })
  if (!key || isNonSecretApiKeyMarker(key)) return failure("unavailable")

  try {
    const timeout = AbortSignal.timeout(10000)
    const response = await request(baseUrl + "/models", {
      headers: { Authorization: "Bearer " + key, Accept: "application/json" },
      redirect: "error",
      signal: ctx.signal ? AbortSignal.any([timeout, ctx.signal]) : timeout
    })
    if (!response.ok) {
      await response.body?.cancel()
      return failure([401, 403].includes(response.status) ? "auth-rejected" : "unavailable")
    }
    const payload = await response.json()
    if (!Array.isArray(payload?.data)) return failure("unavailable")
    const rows = parseModels(payload.data)
    return {
      provider: { baseUrl, api, apiKey, models: rows },
      outcomes: [{ ...identity, status: "ready", listedModelIds: rows.map(row => row.id) }]
    }
  } catch {
    // Keep transport errors and any echoed credentials out of the catalog.
    return failure("unavailable")
  }
}

function entries(rows, source) {
  return rows.map(row => ({ kind: "text", provider: id, model: row.id, label: row.name, source }))
}

export function register(host, { createProviderApiKeyAuthMethod, isNonSecretApiKeyMarker, request = fetch }) {
  const run = ctx => discover(ctx, { isNonSecretApiKeyMarker, request })
  host.registerProvider({
    id,
    label: name,
    envVars: [envVar],
    auth: [createProviderApiKeyAuthMethod({
      providerId: id,
      methodId: choice.method,
      label: choice.choiceLabel,
      optionKey: choice.optionKey,
      flagName: choice.cliFlag,
      envVar,
      promptMessage: "Enter your FreeAI API key from https://www.freeai.com/settings/api",
      defaultModel: id + "/" + defaultModel,
      preserveExistingPrimary: true,
      wizard: {
        methodId: choice.method,
        choiceId: choice.choiceId,
        choiceLabel: choice.choiceLabel,
        groupId: choice.groupId,
        groupLabel: choice.groupLabel
      }
    })],
    catalog: { order: "simple", run },
    staticCatalog: { order: "simple", run: async () => ({ provider: { baseUrl, api, models } }) }
  })
  host.registerModelCatalogProvider({
    provider: id,
    kinds: ["text"],
    staticCatalog: () => entries(models, "static"),
    liveCatalog: async ctx => {
      const result = await run(ctx)
      return result?.provider ? entries(result.provider.models, "live") : null
    }
  })
}

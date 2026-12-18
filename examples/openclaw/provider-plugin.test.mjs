import assert from "node:assert/strict"
import { test } from "node:test"
import { register } from "./provider-plugin/provider.js"
import manifest from "./provider-plugin/openclaw.plugin.json" with { type: "json" }

function setup(response) {
  const host = {
    registerProvider(provider) { this.provider = provider },
    registerModelCatalogProvider(catalog) { this.catalog = catalog }
  }
  const requests = []
  register(host, {
    createProviderApiKeyAuthMethod: options => options,
    isNonSecretApiKeyMarker: key => key === "secret-ref",
    request: async (url, options) => {
      requests.push({ url, ...options })
      return response()
    }
  })
  const ctx = {
    resolveProviderApiKey: () => ({
      apiKey: "secret-ref", discoveryApiKey: "sample", profileId: "freeai:local"
    })
  }
  return { ...host, ctx, requests }
}

test("OpenClaw registration and offline picker preserve the existing primary", async () => {
  const { provider, catalog, requests } = setup()
  assert.equal(provider.id, manifest.id)
  assert.equal(provider.auth[0].preserveExistingPrimary, true)
  assert.equal(provider.auth[0].defaultModel, "freeai/auto/coding:free")
  assert.equal(provider.auth[0].envVar, "FREEAI_API_KEY")
  assert.equal(provider.auth[0].wizard.choiceId, manifest.providerAuthChoices[0].choiceId)
  assert.equal(catalog.staticCatalog()[0].model, "auto/coding:free")
  assert.equal((await provider.staticCatalog.run()).provider.api, "openai-completions")
  assert.equal(requests.length, 0)
})

test("FreeAI discovery restricts the endpoint and maps only compatible free rows", async () => {
  const { provider, catalog, ctx, requests } = setup(() => Response.json({ data: [
    { id: "auto/coding:free", context_length: 128000, free: true },
    { id: "vendor/x", free: true }, { id: "vendor/x", free: true },
    { id: "toolcall", free: true }, { id: "other/toolcall", free: true },
    { id: "paid", free: false }, { id: "unpriced" }, null
  ] }))
  const result = await provider.catalog.run(ctx)
  assert.equal(requests[0].url, "https://www.freeai.com/api/v1/models")
  assert.equal(requests[0].headers.Authorization, "Bearer sample")
  assert.equal(requests[0].redirect, "error")
  assert.equal(result.provider.apiKey, "secret-ref")
  assert.equal(result.provider.models[0].contextWindow, 128000)
  assert.equal(result.outcomes[0].status, "ready")
  assert.deepEqual(result.provider.models.map(m => m.id), ["auto/coding:free", "vendor/x"])
  assert.deepEqual((await catalog.liveCatalog(ctx)).map(m => m.model), ["auto/coding:free", "vendor/x"])
})

test("No request on missing keys, foreign scopes, unresolved markers or URL overrides", async () => {
  const { provider, ctx, requests } = setup()
  const run = provider.catalog.run
  assert.equal(await run({ ...ctx, providerIds: ["other"] }), null)
  const config = { models: { providers: { freeai: { baseUrl: "https://example.org" } } } }
  assert.equal(await run({ ...ctx, config }), null)
  assert.equal(await run({ resolveProviderApiKey: () => ({}) }), null)
  const result = await run({ resolveProviderApiKey: () => ({ apiKey: "secret-ref" }) })
  assert.equal(result.outcomes[0].status, "unavailable")
  assert.equal(requests.length, 0)
})

test("Environment marker resolves to the FreeAI key within the host", async () => {
  const { provider, requests } = setup(() => Response.json({ data: [] }))
  await provider.catalog.run({
    resolveProviderApiKey: () => ({ apiKey: "FREEAI_API_KEY" }),
    env: { FREEAI_API_KEY: "local-sample" }
  })
  assert.equal(requests[0].headers.Authorization, "Bearer local-sample")
})

test("Auth rejection and outages have distinct outcomes without leaking errors", async () => {
  for (const [response, status] of [
    [() => new Response("sample", { status: 401 }), "auth-rejected"],
    [() => new Response("sample", { status: 403 }), "auth-rejected"],
    [() => new Response("sample", { status: 503 }), "unavailable"],
    [() => Response.json({}), "unavailable"],
    [() => { throw new Error("sample") }, "unavailable"]
  ]) {
    const { provider, ctx } = setup(response)
    const result = await provider.catalog.run(ctx)
    assert.equal(result.outcomes[0].status, status)
    assert.equal(result.outcomes[0].profileId, "freeai:local")
    assert.equal(JSON.stringify(result).includes("sample"), false)
  }
})

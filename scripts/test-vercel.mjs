import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const token = randomUUID()
process.env.FREEAI_API_KEY = token
let calls = 0
globalThis.fetch = async (url, init) => {
  assert.equal(String(url), 'https://www.freeai.com/api/v1/chat/completions')
  assert.equal(new Headers(init.headers).get('authorization'), 'Bearer ' + token)
  assert.equal(JSON.parse(init.body).model, 'auto/coding:free')
  calls++
  return Response.json({
    id: 'example', object: 'chat.completion', model: 'auto/coding:free', created: 1,
    choices: [{ index: 0, message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 6, completion_tokens: 1, total_tokens: 7 },
  })
}
await import('../examples/vercel-ai-sdk/chat.mjs')
assert.equal(calls, 1)

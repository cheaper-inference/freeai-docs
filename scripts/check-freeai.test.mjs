import test from 'node:test'
import assert from 'node:assert/strict'
import { checkFreeAI } from './check-freeai.mjs'

const key = 'test-placeholder'
const catalog = () => Response.json({ data: [{ id: 'auto/coding:free', free: true }] })

test('authenticates both requests and sends only the fixed prompt', async () => {
  const calls = []
  const message = { content: 'OK' }
  const result = await checkFreeAI(key, async (url, init) => {
    calls.push([url, init])
    return calls.length === 1 ? catalog() : Response.json({ choices: [{ message }] })
  })
  assert.deepEqual(calls.map(([url, init]) => [url, init.method]), [
    ['https://www.freeai.com/api/v1/models', 'GET'],
    ['https://www.freeai.com/api/v1/chat/completions', 'POST']
  ])
  for (const [, init] of calls) {
    assert.equal(init.headers.Authorization, 'Bearer ' + key)
    assert.equal(init.redirect, 'error')
  }
  assert.deepEqual(JSON.parse(calls[1][1].body), {
    model: 'auto/coding:free',
    messages: [{ role: 'user', content: 'Reply with just OK.' }]
  })
  assert.match(result, /^Connected/)
})

test('blocks missing credentials and never echoes response bodies', async () => {
  await assert.rejects(checkFreeAI('', async () => assert.fail()), /Set FREEAI_API_KEY/)
  await assert.rejects(checkFreeAI(key, async () => new Response(key, { status: 401 })),
    error => error.message.includes('401') && !error.message.includes(key))
  await assert.rejects(checkFreeAI(key, async () => { throw Error(key) }), /Connection failed at \/models/)
})

test('never sends a prompt if the free route is absent', async () => {
  let calls = 0
  await assert.rejects(checkFreeAI(key, async () => {
    calls++
    return Response.json({ data: [{ id: 'auto/coding:free', free: false }] })
  }), /Skipping/)
  assert.equal(calls, 1)
})

test('reports invalid or empty replies', async () => {
  await assert.rejects(checkFreeAI(key, async () => new Response('<html>')), /Expected JSON/)
  await assert.rejects(checkFreeAI(key, async url => url.endsWith('/models') ? catalog() : Response.json({choices: []})), /No text/)
})

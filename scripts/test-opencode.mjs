import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const config = JSON.parse(await readFile(new URL('../examples/opencode/opencode.json', import.meta.url), 'utf8'))
const provider = config.providers.freeai
assert.equal(provider.settings.baseURL, 'https://www.freeai.com/api/v1')
const token = randomUUID()
let discovered = false
const server = createServer((req, res) => {
  console.log(req.method, req.url, "matched test key", req.headers.authorization === "Bearer " + token)
  if (req.method !== 'GET' || req.url !== '/api/v1/models') return res.writeHead(404).end()
  if (req.headers.authorization !== 'Bearer ' + token) return res.writeHead(401).end()
  discovered = true
  res.writeHead(200, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ object: 'list', data: ['auto/coding:free', 'auto/chat:free'].map(id =>
    ({ id, object: 'model', created: 1, owned_by: 'FreeAI', free: true, context_length: 128000 })) }))
})
const home = await mkdtemp(join(tmpdir(), 'freeai-opencode-'))
try {
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  provider.settings.baseURL = 'http://127.0.0.1:' + server.address().port + '/api/v1'
  await writeFile(join(home, 'opencode.json'), JSON.stringify(config))
  // A cold CLI can print its static list while gateway discovery is still running.
  // Check the same profile again, without changing the key or its model configuration.
  let stdout = ''
  for (let attempt = 1; attempt <= 3; attempt++) {
    const result = await promisify(execFile)('opencode', ['models', '--standalone'], {
      cwd: home, timeout: 90000, maxBuffer: 4 * 1024 * 1024,
      env: { PATH: process.env.PATH, HOME: home, NO_COLOR: '1', FREEAI_API_KEY: token }
    })
    stdout = result.stdout
    assert.match(stdout, /freeai\/auto\/coding:free/)
    if (stdout.includes('freeai/auto/chat:free') || attempt === 3) break
    console.log('Only the configured model is visible so far. Checking discovery again.')
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  assert.ok(discovered, 'OpenCode must request the model list using the provider key')
  assert.match(stdout, /freeai\/auto\/chat:free/)
  console.log('FreeAI static and discovered models are selectable in OpenCode')
} finally {
  server.close()
  await rm(home, { recursive: true, force: true })
}

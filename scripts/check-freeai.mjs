import { pathToFileURL } from 'node:url'

const root = 'https://www.freeai.com/api/v1'
const model = 'auto/coding:free'

export async function checkFreeAI(token, request = fetch) {
  const key = token?.trim()
  if (!key) throw new Error('Set FREEAI_API_KEY before running the check.')
  async function call(path, data) {
    const response = await request(root + path, {
      method: data ? 'POST' : 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(60000),
      headers: {
        Authorization: 'Bearer ' + key,
        ...(data && { 'Content-Type': 'application/json' }),
      },
      ...(data && { body: JSON.stringify(data) }),
    }).catch(() => { throw new Error('Connection failed at ' + path + '. Check the network and try again.') })
    if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status + '. See docs/api.md.')
    return response.json().catch(() => { throw new Error('Expected JSON at ' + path) })
  }

  const list = await call('/models')
  if (!Array.isArray(list?.data) || !list.data.some(row => row?.id === model && row.free === true)) {
    throw new Error('The catalog did not list Auto Coding as free. Skipping the test prompt.')
  }
  const body = await call('/chat/completions', {
    model, messages: [{ role: 'user', content: 'Reply with just OK.' }],
  })
  const reply = body?.choices?.[0]?.message?.content
  if (typeof reply !== 'string' || !reply.trim()) throw new Error('No text in the test response.')
  return 'Connected to FreeAI. Discovery and Auto Coding both returned valid responses.'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    console.log(await checkFreeAI(process.env.FREEAI_API_KEY))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}

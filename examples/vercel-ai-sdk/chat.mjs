import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { generateText } from 'ai'

const apiKey = process.env.FREEAI_API_KEY?.trim()
if (!apiKey) throw new Error('Set FREEAI_API_KEY before running this example.')

const freeai = createOpenAICompatible({
  name: 'freeai',
  baseURL: 'https://www.freeai.com/api/v1',
  apiKey,
})
const { text } = await generateText({
  model: freeai('auto/coding:free'),
  prompt: 'Reply with just OK.',
})
console.log(text)

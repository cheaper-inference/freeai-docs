# Use FreeAI with the Vercel AI SDK

[Set FREEAI_API_KEY](api.md) on the server. Keep the token out of client components and public environment variables such as `NEXT_PUBLIC_*`. With Node.js 22 or newer, run the [example](../examples/vercel-ai-sdk/chat.mjs) from the repository root.

```sh
cd examples/vercel-ai-sdk
npm install
npm start
```

## Add FreeAI to your application

Install `ai`, `@ai-sdk/openai-compatible` and `zod` in your app. Pass the model object to `generateText` to route this call directly to FreeAI.

```js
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
```

Expect a short reply such as `OK`. For a model picker, map the FreeAI option to `freeai('auto/coding:free')` in server code. You can pass the same object to `streamText` for a streaming response.

[AI SDK OpenAI-compatible provider reference](https://ai-sdk.dev/providers/openai-compatible-providers)

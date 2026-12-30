import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'
await mkdir('test-results', { recursive: true })
const server = await preview({ preview: { port: 4280, host: '127.0.0.1', open: false } })
try {
  process.env.STRIKE_URL = server.resolvedUrls.local[0].replace(/\/$/, '')
  await import('./desktop.mjs')
  await import('./touch.mjs')
} finally {
  await server.close()
}

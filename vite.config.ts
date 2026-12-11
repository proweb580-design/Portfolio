import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { POST as contact } from './api/contact.ts'

// dev only: serve the Vercel function at /api/contact, with secrets from .env
const devApi = (): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    let loaded: Record<string, string> = {}
    server.middlewares.use('/api/contact', async (req, res) => {
      if (req.method !== 'POST') return void res.writeHead(405).end()
      // re-read .env on every request so edits apply without a restart;
      // drop what we set last time first, because loadEnv prefers values already in process.env
      for (const k in loaded) delete process.env[k]
      loaded = loadEnv(server.config.mode, process.cwd(), 'TELEGRAM_')
      Object.assign(process.env, loaded)
      const chunks: Buffer[] = []
      for await (const c of req) chunks.push(c as Buffer)
      const r = await contact(new Request('http://localhost/api/contact', { method: 'POST', body: Buffer.concat(chunks) }))
      res.writeHead(r.status, { 'content-type': 'application/json' }).end(await r.text())
    })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
  // second page: the printable resume
  build: { rollupOptions: { input: { main: 'index.html', resume: 'resume.html' } } },
})

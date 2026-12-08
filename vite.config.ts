import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // second page: the printable resume
  build: { rollupOptions: { input: { main: 'index.html', resume: 'resume.html' } } },
})

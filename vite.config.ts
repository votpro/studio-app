import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// İki ayrı tətbiq: istifadəçi (/) və admin paneli (/admin/).
// Ayrı yığılır, ona görə istifadəçi tətbiqində admin kodu olmur.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin/index.html') },
    },
  },
})

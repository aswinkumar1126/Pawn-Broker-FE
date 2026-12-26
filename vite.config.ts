import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const port = 5180

// https://vite.dev/config/
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [react(), tailwindcss()],
  server: {
    port,
    strictPort: true,
    // The screens load from app://pawn, so live updates need the real address.
    hmr: { protocol: 'ws', host: 'localhost', clientPort: port },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Backend has no CORS middleware; proxy avoids cross-origin requests in dev.
      '/api': 'http://localhost:8080',
    },
  },
})

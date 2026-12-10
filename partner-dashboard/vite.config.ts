import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The local API (../backend). Same origin for the browser, so the
    // httpOnly session cookie works without CORS.
    proxy: { '/api': 'http://localhost:4000' },
  },
})

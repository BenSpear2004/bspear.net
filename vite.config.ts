import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Keep fonts as files so the strict Content-Security-Policy allows them.
  build: { assetsInlineLimit: 0 },
})

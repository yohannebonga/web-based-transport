import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/web-based-transport/',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/ws': 'ws://127.0.0.1:8000',
    },
  },
})

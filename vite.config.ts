import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Served from https://<username>.github.io/road-to-the-mountain/
  base: '/road-to-the-mountain/',
  server: { port: 5173 },
})

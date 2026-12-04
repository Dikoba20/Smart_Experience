import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { aiServer } from './ai-server.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), aiServer()],
})

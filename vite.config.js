import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// If deploying to https://<user>.github.io/<repo>/ set VITE_BASE_PATH="/<repo>/"
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || './',
})

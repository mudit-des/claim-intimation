import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Production builds are served from GitHub Pages at /claim-intimation/.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/claim-intimation/' : '/',
  plugins: [tailwindcss(), react()],
}))

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves this project from a repository subpath; local previews use the root.
  base: process.env.GITHUB_ACTIONS === 'true' ? '/bd-private-villa-club-preview/' : '/',
  plugins: [react()],
})

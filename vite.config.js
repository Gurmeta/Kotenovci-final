import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import routePages from './build/routePages.js'

const rawBase = process.env.BASE_PATH
const base = rawBase && rawBase.startsWith('/') ? rawBase : '/'

// base is injected by the GitHub Actions workflow as /<repo-name>/ for GitHub Pages;
// falls back to '/' for local dev and other hosts.
export default defineConfig({
  base,
  plugins: [react(), routePages()],
})

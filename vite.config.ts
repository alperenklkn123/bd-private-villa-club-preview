import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// The site lives on its own domain (Cloudflare, see wrangler.jsonc). GitHub Pages
// still builds the old preview address from a repository subpath.
const onGitHubPages = process.env.GITHUB_ACTIONS === 'true'
const siteUrl = onGitHubPages
  ? 'https://alperenklkn123.github.io/bd-private-villa-club-preview/'
  : 'https://bdprivatevillaclub.com/'

// Only the real site may show up in search engines: not the old address, not branch previews.
const branch = process.env.WORKERS_CI_BRANCH
const indexable = !onGitHubPages && (branch === undefined || branch === 'main')

/** Fills in %SITE_URL% and %ROBOTS% in index.html. */
function siteMeta(): Plugin {
  return {
    name: 'site-meta',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replaceAll('%SITE_URL%', siteUrl)
          .replaceAll('%ROBOTS%', indexable ? 'index, follow' : 'noindex, nofollow'),
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: onGitHubPages ? '/bd-private-villa-club-preview/' : '/',
  plugins: [react(), siteMeta()],
  // Not "assets": some browsers hold a wrong year-long copy of a file from that folder.
  build: { assetsDir: 'static' },
})

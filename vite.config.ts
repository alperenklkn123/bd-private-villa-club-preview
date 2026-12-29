import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { tr } from './src/i18n/tr'
import { missingPageHtml, pageHtml } from './src/lib/pageHtml'
import { notFoundTitle, pageMeta, PAGES } from './src/lib/pageMeta'

// The site lives on its own domain (Cloudflare, see wrangler.jsonc). GitHub Pages
// still builds the old preview address from a repository subpath.
const onGitHubPages = process.env.GITHUB_ACTIONS === 'true'
const siteUrl = onGitHubPages
  ? 'https://alperenklkn123.github.io/bd-private-villa-club-preview/'
  : 'https://bdprivatevillaclub.com/'

// Only the real site may show up in search engines: not the old address, the trial site or branch previews.
const branch = process.env.WORKERS_CI_BRANCH
const indexable = !onGitHubPages && process.env.TRIAL_SITE !== '1' && (branch === undefined || branch === 'main')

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

/**
 * One HTML file per page, each with its own title, description and address, plus
 * 404.html and sitemap.xml. The body is the same app everywhere. Texts are the
 * Turkish ones, the language a first-time visitor sees.
 */
function pageFiles(): Plugin {
  let outDir = ''
  return {
    name: 'page-files',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle(error?: Error) {
      if (error) return
      const shell = await readFile(join(outDir, 'index.html'), 'utf8')
      const save = async (name: string, content: string) => {
        const file = join(outDir, name)
        await mkdir(dirname(file), { recursive: true })
        await writeFile(file, content)
      }
      const addressOf = (path: string) => siteUrl + path.slice(1)

      for (const path of PAGES) {
        const meta = pageMeta(path, 'tr', tr)
        if (!meta?.description) throw new Error(`page files: no title or description for ${path}`)
        const html = pageHtml(shell, { ...meta, address: addressOf(path) })
        await save(path === '/' ? 'index.html' : `${path.slice(1)}.html`, html)
      }

      await save('404.html', missingPageHtml(shell, notFoundTitle))

      const urls = PAGES.map((path) => `  <url><loc>${addressOf(path)}</loc></url>`).join('\n')
      await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: onGitHubPages ? '/bd-private-villa-club-preview/' : '/',
  plugins: [react(), siteMeta(), pageFiles()],
  // Not "assets": some browsers hold a wrong year-long copy of a file from that folder.
  build: {
    assetsDir: 'static',
    // The club's panel, only where it is switched on.
    rolldownOptions: { input: process.env.VITE_PANEL === '1' ? ['index.html', 'admin.html'] : 'index.html' },
  },
})

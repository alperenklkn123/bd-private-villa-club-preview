import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { tr } from './src/i18n/tr'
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

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Replaces exactly one match, so a change in index.html can't silently break this. */
function swap(html: string, pattern: RegExp, to: string): string {
  const found = html.match(new RegExp(pattern, 'g'))?.length ?? 0
  if (found !== 1) throw new Error(`page files: ${pattern} matches ${found} times in index.html`)
  return html.replace(pattern, () => to)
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
        const title = escapeHtml(meta.title)
        const description = escapeHtml(meta.description)
        let html = shell
        html = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`)
        html = swap(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`)
        html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${addressOf(path)}" />`)
        html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${addressOf(path)}" />`)
        html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`)
        html = swap(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`)
        await save(path === '/' ? 'index.html' : `${path.slice(1)}.html`, html)
      }

      let missing = shell
      missing = swap(missing, /<title>[^<]*<\/title>/, `<title>${escapeHtml(notFoundTitle)}</title>`)
      missing = swap(missing, /<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex" />')
      missing = swap(missing, /<link rel="canonical" href="[^"]*"\s*\/?>/, '')
      await save('404.html', missing)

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
    rolldownOptions: { input: process.env.VITE_PANEL === '1' ? ['index.html', 'yonetim.html'] : 'index.html' },
  },
})

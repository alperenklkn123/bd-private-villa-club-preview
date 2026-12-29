/** Writes a page's own title, description and address into the built HTML. Used by the build and by the server. */

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Replaces exactly one match, so a change in index.html can't silently break this. */
function swap(html: string, pattern: RegExp, to: string): string {
  const found = html.match(new RegExp(pattern, 'g'))?.length ?? 0
  if (found !== 1) throw new Error(`page files: ${pattern} matches ${found} times in index.html`)
  return html.replace(pattern, () => to)
}

export function pageHtml(shell: string, page: { title: string; description: string; address: string }): string {
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  const address = escapeHtml(page.address)
  let html = shell
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`)
  html = swap(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`)
  html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${address}" />`)
  html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${address}" />`)
  html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`)
  html = swap(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`)
  return html
}

export function missingPageHtml(shell: string, title: string): string {
  let html = shell
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = swap(html, /<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex" />')
  return swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, '')
}

import { createServer } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }, appType: 'custom',
})
try {
  const { render, site, pages } = await server.ssrLoadModule('/scripts/render.tsx')
  const shell = await readFile('dist/index.html', 'utf8')
  const seen = new Set()
  const urls = []
  for (const { path, updated } of [...pages, { path: '/app' }]) {
    if (seen.has(path) || !/^\/(?:app|blog(?:\/[a-z0-9-]+)?)?$/.test(path)) throw Error('Invalid path ' + path)
    seen.add(path)
    const { head, body } = render(path)
    const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html'
    const html = shell.replace('<title>Admitiy</title>', () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
    if (!html.includes('data-seo') || (path !== '/app' && !html.includes('<h1'))) throw Error('Prerender failed for ' + path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html)
    if (path !== '/app') urls.push('<url><loc>' + site + path + '</loc>' + (updated ? '<lastmod>' + updated + '</lastmod>' : '') + '</url>')
  }
  for (const path of ['/chatgpt', '/chatgpt/privacy', '/chatgpt/terms', '/chatgpt/support']) {
    const file = path === '/chatgpt' ? 'dist/chatgpt/index.html' : 'dist' + path + '.html'
    if (!(await readFile(file, 'utf8')).includes('<h1>')) throw Error('Missing content for ' + path)
    urls.push('<url><loc>' + site + path + '</loc></url>')
  }
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n')
  console.log('Prerendered ' + pages.length + ' public pages. Sitemap includes ' + urls.length + ' URLs.')
} finally {
  await server.close()
}

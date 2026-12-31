import { generateArticles } from './articles.mjs'
import { generateCatalogue } from './catalogue.mjs'
import { createServer } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }, appType: 'custom',
})
try {
  const { render, site, pages, staticShareTags } = await server.ssrLoadModule('/scripts/render.tsx')
  const shell = await readFile('dist/index.html', 'utf8')
  const seen = new Set()
  const urls = []
  for (const { path, updated } of [...pages, { path: '/app' }]) {
    if (seen.has(path) || !/^\/(?:app|sitemap|hackathons(?:\/(?:list|vibex-codes-26))?|blog(?:\/[a-z0-9-]+)?)?$/.test(path)) throw Error('Invalid path ' + path)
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
    const html = await readFile(file, 'utf8')
    if (!html.includes('<h1>')) throw Error('Missing content for ' + path)
    // These static pages live outside the router. Reuse its share tags while
    // retaining the page-specific title, description and public URL.
    const title = html.match(/<title>(.*?)<\/title>/)[1]
    const summary = html.match(/<meta name="description" content="([^"]*)"/)[1]
    await writeFile(file, html.replace('</head>', () => staticShareTags(path, title, summary) + '</head>'))
    urls.push('<url><loc>' + site + path + '</loc></url>')
  }
  const posts=await generateArticles()
  for(const path of posts.paths){
    if(seen.has(path)||!/^\/(?:reading|blog)\/[a-z0-9-]+$/.test(path))throw Error('Check article URL '+path)
    seen.add(path)
    urls.push('<url><loc>'+site+path+'</loc></url>')
  }
  const catalogue = await generateCatalogue(server,'dist',posts.backlinks)
  for (const path of catalogue) {
    if (seen.has(path) || !/^\/(?:colleges|funding|research-projects|activities)(?:\/[a-z0-9-]+)?$/.test(path))
      throw Error('Invalid or repeated catalogue URL ' + path)
    seen.add(path)
    urls.push('<url><loc>' + site + path + '</loc></url>')
  }
  for(const post of posts.all)for(const link of post.links)if(!seen.has(link.path))throw Error('Invalid link '+link.path)
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n')
  console.log('Prerendered ' + pages.length + ' public pages. Sitemap includes ' + urls.length + ' URLs.')
} finally {
  await server.close()
}

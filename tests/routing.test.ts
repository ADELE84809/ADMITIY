import { metadata, site } from '../src/lib/seo'
import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { rewrites } from '../vercel.json'

it('routes account pages explicitly and leaves unknown articles to the host 404', () => {
  const appRoutes = rewrites.filter(rule => rule.destination === '/app.html').map(rule => rule.source)
  const source = readFileSync('src/main.tsx', 'utf8')
  const paths = [...source.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1])
    .filter(path => path !== '*' && path !== '/sitemap' && path !== '/' && !path.startsWith('/blog') && !path.startsWith('/hackathons'))
    .map(path => path.startsWith('/') ? path : '/' + path)
  for(const source of ['/sitemap','/hackathons','/hackathons/list','/hackathons/vibex-codes-26']) {
    expect(rewrites).toContainEqual({source,destination:source+'.html'})
  }
  expect(appRoutes.sort()).toEqual([...paths, '/reset-password'].sort())
  expect(rewrites).toContainEqual({ source: '/blog/:slug', destination: '/blog/:slug.html' })
  expect(readFileSync('public/404.html', 'utf8')).toContain('href="/blog"')
})

it('gives listing pages canonical URLs and keeps account and certificate records private from search', () => {
  for (const path of ['/sitemap', '/hackathons', '/hackathons/list', '/hackathons/vibex-codes-26']) {
    const page = metadata(path)
    expect(page.canonical).toBe(site + path)
    expect(page.names.robots).toMatch(/^index,/)
    if (path.startsWith('/hackathons')) {
      expect(page.schema).toContainEqual(expect.objectContaining({
        '@type': 'BreadcrumbList',
        itemListElement: expect.arrayContaining([expect.objectContaining({item: site + path})]),
      }))
    }
  }
  for (const path of ['/certificate/example', '/signin', '/reset-password', '/universities', '/app']) {
    expect(metadata(path).names.robots).toContain('noindex')
    expect(metadata(path).canonical).toBe('')
  }
})

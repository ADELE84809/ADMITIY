import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { rewrites } from '../vercel.json'

it('routes account pages explicitly and leaves unknown articles to the host 404', () => {
  const appRoutes = rewrites.filter(rule => rule.destination === '/app.html').map(rule => rule.source)
  const source = readFileSync('src/main.tsx', 'utf8')
  const paths = [...source.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1])
    .filter(path => path !== '*' && path !== '/' && !path.startsWith('/blog') && !path.startsWith('/hackathons'))
    .map(path => path.startsWith('/') ? path : '/' + path)
  for(const source of ['/hackathons','/hackathons/vibex-codes-26']) {
    expect(rewrites).toContainEqual({source,destination:source+'.html'})
  }
  expect(appRoutes.sort()).toEqual([...paths, '/reset-password'].sort())
  expect(rewrites).toContainEqual({ source: '/blog/:slug', destination: '/blog/:slug.html' })
  expect(readFileSync('public/404.html', 'utf8')).toContain('href="/blog"')
})

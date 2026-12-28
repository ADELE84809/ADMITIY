import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { metadata, site } from '../src/lib/seo'
import { BLOG_POSTS } from '../src/data/blogPosts'

describe('Admitiy share images', () => {
  it('serves one branded card for each link, including the account shell', () => {
    const paths = ['/', '/blog', '/app', '/signup', ...BLOG_POSTS.map(p => '/blog/' + p.slug)]
    for (const path of paths) {
      const { properties, names } = metadata(path)
      expect(properties['og:image']).toBe(site + '/admitiy-share-v1.png')
      expect(names['twitter:image']).toBe(properties['og:image'])
      expect(properties['og:image:alt']).toContain('Admitiy')
    }
    const data = readFileSync('public/admitiy-share-v1.png')
    expect(data.readUInt32BE(16)).toBe(1200)
    expect(data.readUInt32BE(20)).toBe(630)
  })
})

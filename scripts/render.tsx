import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../src/lib/AuthContext'
import { metadata, site } from '../src/lib/seo'
import { BLOG_POSTS } from '../src/data/blogPosts'
import Auth from '../src/pages/Auth'
import SiteMap from '../src/pages/SiteMap'
import Hackathons from '../src/pages/Hackathons'
import Blog from '../src/pages/Blog'
import BlogPost from '../src/pages/BlogPost'

export const pages = [
  { path: '/', updated: '' }, { path: '/blog', updated: '' },
  { path: '/sitemap', updated: '' }, { path: '/hackathons/list', updated: '' },
  { path: '/hackathons', updated: '' }, { path: '/hackathons/vibex-codes-26', updated: '' },
  ...BLOG_POSTS.map(p => ({ path: '/blog/' + p.slug, updated: p.updated })),
]
export { site }

export function staticShareTags(path: string, title: string, summary: string) {
  const { names, properties } = metadata(path)
  const og = { ...properties, 'og:url': site + path, 'og:title': title, 'og:description': summary }
  const twitter = { ...names, 'twitter:title': title, 'twitter:description': summary }
  return renderToStaticMarkup(<>
    {Object.entries(og).map(([property, content]) => <meta key={property} property={property} content={content} />)}
    {Object.entries(twitter).filter(([key]) => key.startsWith('twitter:')).map(([name, content]) =>
      <meta key={name} name={name} content={content} />)}
    <link rel="canonical" href={site + path} />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  </>)
}

export function render(path: string) {
  const { title, canonical, names, properties, schema } = metadata(path)
  const head = renderToStaticMarkup(<>
    <title>{title}</title>
    {canonical && <link data-seo="" rel="canonical" href={canonical} />}
    {Object.entries(names).map(([name, content]) => <meta key={name} data-seo="" name={name} content={content} />)}
    {Object.entries(properties).map(([property, content]) => <meta key={property} data-seo="" property={property} content={content} />)}
    {schema.length > 0 && <script data-seo="" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />}
  </>)
  const body = canonical ? renderToStaticMarkup(
    <StaticRouter location={path}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Auth />} />
          <Route path="/sitemap" element={<SiteMap />} />
          <Route path="/hackathons/list" element={<Hackathons />} />
          <Route path="/hackathons" element={<Hackathons />} />
          <Route path="/hackathons/vibex-codes-26" element={<Hackathons />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
        </Routes>
      </AuthProvider>
    </StaticRouter>
  ) : ''
  return { head, body }
}

import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Calendar, Share2 } from 'lucide-react'
import { BLOG_POSTS } from '../data/blogPosts'
import { setSeo, articleJsonLd, faqJsonLd } from '../lib/seo'

export default function BlogPost() {
  const { slug } = useParams()
  const post = BLOG_POSTS.find(p => p.slug === slug)

  useEffect(() => {
    if (post) {
      const jsonLds: object[] = [articleJsonLd({ title: post.title, description: post.excerpt, path: `/blog/${post.slug}`, updated: post.updated, author: post.author })]
      if (post.faqs && post.faqs.length > 0) jsonLds.push(faqJsonLd(post.faqs))
      setSeo({
        title: `${post.title} | Admitiy Blog`,
        description: post.excerpt,
        path: `/blog/${post.slug}`,
        type: 'article',
        jsonLd: jsonLds[0],
      })
      // Additional JSON-LD blocks (FAQ) appended separately
      if (jsonLds[1]) {
        let el = document.getElementById('seo-jsonld-faq') as HTMLScriptElement | null
        if (!el) {
          el = document.createElement('script')
          el.id = 'seo-jsonld-faq'
          el.type = 'application/ld+json'
          document.head.appendChild(el)
        }
        el.textContent = JSON.stringify(jsonLds[1])
      }
    }
  }, [post])

  if (!post) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Article not found</h1>
          <Link to="/blog" className="text-primary-600 hover:underline">Back to blog</Link>
        </div>
      </div>
    )
  }

  const related = BLOG_POSTS.filter(p => p.slug !== post.slug && p.category === post.category).slice(0, 2)
  const share = () => {
    if (navigator.share) {
      navigator.share({ title: post.title, url: window.location.href }).catch(() => {})
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {})
    }
  }

  return (
    <article className="min-h-screen bg-white">
      <header className="gradient-hero pt-24 pb-14 px-4">
        <div className="max-w-3xl mx-auto">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> All articles
          </Link>
          <span className="badge bg-white/15 text-white text-xs mb-4">{post.category}</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.2] mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-xs text-white/60 flex-wrap">
            <span>{post.author}</span>
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Updated {new Date(post.updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readMinutes} min read</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-lg text-neutral-600 leading-relaxed font-light border-l-4 border-primary-300 pl-4 mb-8">{post.excerpt}</p>

        <div className="space-y-5">
          {post.content.map((block, i) => {
            switch (block.type) {
              case 'h2':
                return <h2 key={i} className="text-2xl font-bold text-neutral-900 tracking-tight pt-4">{block.text}</h2>
              case 'h3':
                return <h3 key={i} className="text-lg font-bold text-neutral-900">{block.text}</h3>
              case 'list':
                return (
                  <ul key={i} className="space-y-2 pl-1">
                    {block.items?.map((item, j) => (
                      <li key={j} className="flex items-start gap-2.5 text-neutral-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2.5 shrink-0" />
                        <span className="text-[15px]">{item}</span>
                      </li>
                    ))}
                  </ul>
                )
              case 'callout':
                return (
                  <div key={i} className="bg-primary-50 border border-primary-100 rounded-xl p-5">
                    <p className="text-sm text-primary-900 leading-relaxed font-medium">{block.text}</p>
                  </div>
                )
              default:
                return <p key={i} className="text-neutral-700 leading-[1.8] text-[15px]">{block.text}</p>
            }
          })}
        </div>

        {post.faqs && post.faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold text-neutral-900 tracking-tight mb-4">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {post.faqs.map((f, i) => (
                <details key={i} className="card p-4 group">
                  <summary className="font-semibold text-neutral-800 text-sm cursor-pointer list-none flex items-center justify-between gap-3">
                    {f.q}
                    <span className="text-neutral-400 group-open:rotate-45 transition-transform text-lg leading-none">+</span>
                  </summary>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-3">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 pt-6 border-t border-neutral-100 flex items-center justify-between flex-wrap gap-3">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map(t => <span key={t} className="badge bg-neutral-100 text-neutral-600 text-xs">#{t}</span>)}
          </div>
          <button onClick={share} className="btn-secondary text-xs inline-flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>

        <div className="mt-10 card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100 text-center">
          <h3 className="font-bold text-neutral-900 mb-2">Plan your admissions the smart way</h3>
          <p className="text-sm text-neutral-600 mb-4">500+ universities, verified scholarships, AI roadmaps and a profile scorer — free.</p>
          <Link to="/signup" className="btn-primary inline-flex items-center gap-2">Create free account</Link>
        </div>

        {related.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xl font-bold text-neutral-900 tracking-tight mb-4">Related reads</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map(r => (
                <Link key={r.slug} to={`/blog/${r.slug}`} className="card-hover p-5 group">
                  <h4 className="font-bold text-neutral-900 text-sm group-hover:text-primary-600 transition-colors mb-1">{r.title}</h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">{r.excerpt.slice(0, 110)}…</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

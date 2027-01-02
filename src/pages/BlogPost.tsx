import { useState } from 'react'
import GradeTarget from '../components/GradeTarget'
import PublicHeader from '../components/PublicHeader'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Calendar, Share2 } from 'lucide-react'
import { BLOG_POSTS } from '../data/blogPosts'
import { displayDate } from '../data/admissions'

export default function BlogPost({ signedIn = false }: { signedIn?: boolean }) {
  const filters = useLocation().state?.filters
  const [message, setMessage] = useState('')
  const { slug } = useParams()
  const post = BLOG_POSTS.find(p => p.slug === slug)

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

  const terms = (p: NonNullable<typeof post>) => new Set((p.title+' '+p.tags.join(' ')).toLowerCase().match(/[a-z]{3,}/g)?.filter(w=>!['for','how','the','and','your','what','with','from','that','are','can','you'].includes(w)))
  const keywords = terms(post)
  const related = BLOG_POSTS.filter(p=>p!==post).map(p=>({
    p, score:[...terms(p)].filter(w=>keywords.has(w)).length*2+Number(p.category===post.category)
  })).sort((a,b)=>b.score-a.score).slice(0,2).map(x=>x.p)
  const action = /scholarship|funding|financial aid/i.test(post.title)
    ? ['scholarships','Save scholarships','Keep funding options together in a free account.']
    : /\bsat\b|bluebook/i.test(post.title)
    ? ['sat-prep','Open SAT practice','Sign in for SAT practice resources and score analysis.']
    : /activities|profile|extracurricular/i.test(post.title)
    ? ['profile-scorer','Check my profile','Sign in to review your profile and decide what to work on next.']
    : ['universities','Build my shortlist','Sign in to save universities and track your progress.']
  const share = async () => {
    const url = window.location.origin + '/blog/' + post.slug
    try {
      if (navigator.share) await navigator.share({ title: post.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setMessage('Link copied')
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setMessage('Copy this link to share it — ' + url)
    }
  }

  return (
    <div className="bg-white min-h-screen">
      <PublicHeader signedIn={signedIn} />
      <main id="content">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Link to={filters ? '/blog?' + filters : '/blog'} className="inline-flex items-center gap-2 text-primary-700 hover:underline text-sm font-medium mb-8">
          <ArrowLeft size={16} /> {filters ? 'Back to results' : 'All articles'}
        </Link>
        <header>
          <p className="kicker text-primary-700">{post.category}</p>
          <h1 className="font-serif text-3xl sm:text-[2.75rem] font-medium text-neutral-900 tracking-tight sm:leading-[1.2] mb-5">{post.title}</h1>
          <div className="flex items-center gap-x-4 gap-y-2 text-sm text-neutral-600 flex-wrap pb-6 mb-6 border-b">
            <span>{post.author}</span>
            <span className="flex items-center gap-1"><Calendar size={15} /> Updated {displayDate(post.updated)}</span>
            <span className="flex items-center gap-1"><Clock size={15} /> {post.readMinutes} min read</span>
          </div>
        </header>
        <p className="text-lg sm:text-xl text-neutral-700 leading-relaxed border-l-4 border-primary-300 pl-4 mb-8">{post.excerpt}</p>
        {slug === 'final-grade-calculator' && <GradeTarget />}
        {!signedIn && <aside className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-neutral-200 py-4">
          <p className="text-sm text-neutral-600">{action[2]}</p>
          <Link className="btn-primary text-sm" to={'/'+action[0]}>{action[1]}</Link>
          <Link className="text-sm underline" to={'/signup?from='+action[0]}>Create free account</Link>
        </aside>}
        {slug === 'weighted-average-marks' && <Link className="block underline mb-6" to="/blog/final-grade-calculator">Calculate the exam mark you need</Link>}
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
                        <span className="text-base sm:text-[17px]">{item}</span>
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
                return <p key={i} className="text-neutral-700 text-base sm:text-[17px] !leading-[1.8]">{block.text}</p>
            }
          })}
        </div>

        {post.sources?.length ? (
          <section className="mt-8 border-t pt-5">
            <h2 className="text-lg font-bold mb-2">Official sources</h2>
            <ul className="space-y-2">{post.sources.map(source =>
              <li key={source.url}><a className="text-primary-700 underline text-sm" href={source.url}>{source.label}</a></li>
            )}</ul>
          </section>
        ) : <p className="text-xs mt-8 text-neutral-600">Archived guidance. Verify current fees, deadlines and requirements directly with each provider.</p>}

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
                  <p className="text-base text-neutral-700 leading-relaxed mt-3">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 pt-6 border-t border-neutral-100 flex items-center justify-between flex-wrap gap-3">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map(t => <Link key={t} to={'/blog?q=' + encodeURIComponent(t)} className="badge bg-neutral-100 text-neutral-700 text-sm hover:underline">{t}</Link>)}
          </div>
          <button onClick={share} className="btn-secondary text-xs inline-flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
          <span role="status" className="text-sm text-neutral-600 break-all">{message}</span>
        </div>

        <div className="mt-10 card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100 text-center">
          <h3 className="font-bold text-neutral-900 mb-2">Plan your admissions the smart way</h3>
          <p className="text-sm text-neutral-600 mb-4">Explore universities and scholarships, practise your application and track your progress.</p>
          <Link to={signedIn ? '/' : '/signup'} className="btn-primary inline-flex items-center gap-2">{signedIn ? 'Return to dashboard' : 'Create free account'}</Link>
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
      </article>
      </main>
    </div>
  )
}

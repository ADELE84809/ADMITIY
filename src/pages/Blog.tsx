import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Flame, Clock, ArrowRight, Newspaper } from 'lucide-react'
import { BLOG_POSTS } from '../data/blogPosts'
import { setSeo } from '../lib/seo'

const categoryColors: Record<string, string> = {
  'Controversial': 'bg-error-100 text-error-700',
  'Guides': 'bg-primary-100 text-primary-700',
  'Comparisons': 'bg-secondary-100 text-secondary-700',
  'Exams': 'bg-warning-100 text-warning-700',
  'Abroad': 'bg-accent-100 text-accent-700',
}

export default function Blog() {
  useEffect(() => {
    setSeo({
      title: 'Admitiy Blog — College Admissions Guides, IIT Debates & Study Abroad Insights',
      description: 'Honest takes on IIT hype, SAT vs JEE, private university fees, coaching institutes, scholarships and study abroad — every trending college admissions topic explained.',
      path: '/blog',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Admitiy Blog',
        description: 'College admissions guides, controversial debates and trending topics for students.',
      },
    })
  }, [])

  const featured = BLOG_POSTS.filter(p => p.featured)
  const rest = BLOG_POSTS.filter(p => !p.featured)
  const controversial = BLOG_POSTS.filter(p => p.category === 'Controversial')

  return (
    <div className="min-h-screen bg-white">
      <header className="gradient-hero pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs font-medium text-white mb-5">
            <Newspaper className="w-3.5 h-3.5" /> The Admitiy Blog
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mb-4">College admissions, without the noise</h1>
          <p className="text-white/70 text-base sm:text-lg font-light max-w-2xl mx-auto leading-relaxed">
            Honest guides and uncomfortable debates — IIT vs abroad, placement scams, coaching economics, SAT strategy. Everything students actually search for.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center gap-2 mb-6">
          <Flame className="w-5 h-5 text-error-500" />
          <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">Trending debates</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
          {featured.map(p => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="card-hover p-6 flex flex-col group">
              <span className={`badge ${categoryColors[p.category]} text-xs self-start mb-3`}>{p.category}</span>
              <h3 className="font-bold text-neutral-900 group-hover:text-primary-600 transition-colors mb-2">{p.title}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed flex-1">{p.excerpt}</p>
              <span className="text-xs text-neutral-400 mt-4 flex items-center gap-1"><Clock className="w-3 h-3" /> {p.readMinutes} min read</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="w-5 h-5 text-primary-600" />
          <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">All articles</h2>
        </div>
        <div className="space-y-4">
          {[...rest].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)).map(p => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="card-hover p-5 flex items-start gap-4 group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`badge ${categoryColors[p.category]} text-xs`}>{p.category}</span>
                  {p.tags.slice(0, 3).map(t => <span key={t} className="text-xs text-neutral-400">#{t.replace(/\s+/g, '')}</span>)}
                </div>
                <h3 className="font-bold text-neutral-900 group-hover:text-primary-600 transition-colors mb-1">{p.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{p.excerpt}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </Link>
          ))}
        </div>

        <div className="mt-14 card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <p className="text-sm text-neutral-600">
            Planning your own admissions? <Link to="/" className="text-primary-600 font-semibold hover:underline">Sign up free</Link> to explore 500+ universities, find scholarships, and build your personal roadmap.
          </p>
        </div>
      </div>
    </div>
  )
}

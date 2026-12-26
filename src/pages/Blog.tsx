import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Flame, Clock, ArrowRight, Newspaper, Search, TrendingUp } from 'lucide-react'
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
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')

  useEffect(() => {
    setSeo({
      title: 'Admitiy Blog — IIT vs Abroad, SAT vs JEE, Scholarships & College Admissions Guides',
      description: 'Honest takes on IIT hype, NEET vs JEE, CUET, JoSAA counselling, private university fees, coaching economics, SAT strategy and fully funded scholarships — every trending college admissions topic explained with data.',
      path: '/blog',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Admitiy Blog',
        description: 'College admissions guides, controversial debates and trending topics for students.',
      },
    })
  }, [])

  const categories = useMemo(() => ['all', ...Array.from(new Set(BLOG_POSTS.map(p => p.category)))], [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return BLOG_POSTS.filter(p => {
      const matchSearch = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q))
      const matchCat = cat === 'all' || p.category === cat
      return matchSearch && matchCat
    })
  }, [search, cat])

  const featured = filtered.filter(p => p.featured)
  const rest = filtered.filter(p => !p.featured)

  return (
    <div className="min-h-screen bg-white">
      <header className="gradient-hero pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-xs font-medium text-white mb-5">
            <Newspaper className="w-3.5 h-3.5" /> The Admitiy Blog
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mb-4">College admissions, without the noise</h1>
          <p className="text-white/70 text-base sm:text-lg font-light max-w-2xl mx-auto leading-relaxed">
            Honest guides and uncomfortable debates — IIT vs abroad, NEET vs JEE, placement myths, coaching economics, SAT strategy and scholarship wins. Everything students actually search for, with data.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Search + filters */}
        <div className="card p-4 mb-8">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search: IIT, NEET, SAT, scholarships, JoSAA..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map(c => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all ${cat === c ? 'bg-primary-600 text-white shadow-sm' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
                >
                  {c === 'all' ? 'All Topics' : c}
                </button>
              ))}
              <span className="ml-auto text-sm text-neutral-500 self-center">{filtered.length} articles</span>
            </div>
          </div>
        </div>

        {/* Trending debates */}
        {featured.length > 0 && cat === 'all' && !search && (
          <>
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
          </>
        )}

        {/* All articles */}
        <div className="flex items-center gap-2 mb-6">
          <BookOpen className="w-5 h-5 text-primary-600" />
          <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">{search || cat !== 'all' ? 'Results' : 'All articles'}</h2>
        </div>
        <div className="space-y-4">
          {rest.map(p => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="card-hover p-5 flex items-start gap-4 group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`badge ${categoryColors[p.category]} text-xs`}>{p.category}</span>
                  {p.tags.slice(0, 4).map(t => <span key={t} className="text-xs text-neutral-400">#{t.replace(/\s+/g, '')}</span>)}
                </div>
                <h3 className="font-bold text-neutral-900 group-hover:text-primary-600 transition-colors mb-1">{p.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{p.excerpt}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="card p-12 text-center">
              <TrendingUp className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 font-medium">No articles match your search</p>
            </div>
          )}
        </div>

        <div className="mt-14 card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <p className="text-sm text-neutral-600">
            Planning your own admissions? <Link to="/" className="text-primary-600 font-semibold hover:underline">Sign up free</Link> to explore 500+ universities, find verified scholarships, and build your personal roadmap.
          </p>
        </div>
      </div>
    </div>
  )
}

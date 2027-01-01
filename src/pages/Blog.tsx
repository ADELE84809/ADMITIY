import { useState, useEffect } from 'react'
import { GraduationCap, PenLine, Wallet, CodeXml, Medal } from 'lucide-react'
import collections from '../data/collections.json'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { BLOG_POSTS } from '../data/blogPosts'
import { displayDate } from '../data/admissions'
import PublicHeader from '../components/PublicHeader'

const icons = [GraduationCap, PenLine, Wallet, CodeXml, Medal]
const themes = [
  'bg-blue-50 text-blue-900',
  'bg-violet-50 text-violet-900',
  'bg-emerald-50 text-emerald-900',
  'bg-orange-50 text-orange-900',
  'bg-indigo-50 text-indigo-900 col-span-2 lg:col-span-1',
]
const articleTotal = collections.reduce((total, group) => total + group.count, BLOG_POSTS.length)
type Entry = [string, string, string, string, number]
const clean = (s: string) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const categories = ['all', ...new Set(BLOG_POSTS.map((p) => p.category))]
const searchable = BLOG_POSTS.map((p) => ({
  post: p,
  text: [
    p.title,
    p.excerpt,
    p.category,
    ...p.tags,
    ...p.content.map((b) => b.text ?? b.items?.join(' ')),
    ...(p.faqs?.map((f) => f.q + ' ' + f.a) ?? []),
  ]
    .join(' ')
    .toLowerCase(),
}))

export default function Blog({ signedIn = false }: { signedIn?: boolean }) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const topic = params.get('topic')
  const cat = topic && categories.includes(topic) ? topic : 'all'
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const terms = search.toLowerCase().trim().split(/\s+/)
  const filtered = searchable
    .filter(
      ({ post, text }) => (cat === 'all' || post.category === cat) && terms.every((term) => text.includes(term)),
    )
    .map(({ post }) => post)
  const [library, setLibrary] = useState<Entry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [limit, setLimit] = useState(8)
  const load = cat === 'all' && !!search.trim()
  useEffect(() => {
    if (!load || library) return
    const controller = new AbortController()
    setFailed(false)
    fetch('/catalogue-assets/articles.json', { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then(setLibrary)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [load, library])
  const query = clean(search).split(' ').filter(Boolean)
  const found =
    load && library
      ? library.filter(([, title, topic, keywords]) => {
          const text = clean([title, topic, keywords].join(' '))
          return query.every((word) => text.includes(word))
        })
      : []
  const active = !!search || cat !== 'all'
  const count = active ? filtered.length + found.length : articleTotal
  const featured = active ? [] : filtered.filter((p) => p.featured).slice(0, 3)
  const rest = filtered.filter((p) => !featured.includes(p))
  const state = { filters: params.toString() }

  return (
    <div className="min-h-screen bg-white">
      <PublicHeader signedIn={signedIn} />
      <main id="content" className="public-width py-10 sm:py-14">
        <p className="kicker text-primary-700">Student guides</p>
        <h1 className="font-serif text-4xl sm:text-5xl tracking-tight mb-4">The Admitiy blog</h1>
        <p className="text-neutral-600 leading-7 mb-7">
          Explore school subjects and Olympiads, undergraduate admissions, postgraduate funding and study abroad.
        </p>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search CUET, UCAS, scholarships…"
            value={search}
            onChange={(e) => {
              setLimit(8)
              update('q', e.target.value)
            }}
            className="input-field pl-11"
          />
        </div>
        <nav aria-label="Article collections" className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
          {collections.map((group, i) => {
            const Icon = icons[i]
            return (
              <a
                key={group.id}
                href={'/reading/' + group.id}
                className={'rounded-2xl p-4 sm:p-5 transition hover:shadow-md ' + themes[i]}
              >
                <span className="flex items-center justify-between mb-4">
                  <Icon size={22} />
                  <ArrowRight size={18} />
                </span>
                <span className="block font-semibold tracking-tight text-sm sm:text-lg">{group.name}</span>
                <span className="text-sm">
                  {['Compare majors', 'Writing workshops', 'Compare awards', 'Project ideas', 'Exam guides'][i]}
                </span>
              </a>
            )
          })}
        </nav>
        <div className="flex flex-wrap gap-2 mb-9">
          {categories.map((c) => (
            <button
              key={c}
              className="topic"
              aria-pressed={cat === c}
              onClick={() => update('topic', c === 'all' ? '' : c)}
            >
              {c === 'all' ? 'All topics' : c}
            </button>
          ))}
          {active && (
            <span role="status" className="text-sm text-neutral-600 self-center ml-auto">
              {count.toLocaleString('en-US')} {count === 1 ? 'article' : 'articles'}
            </span>
          )}
          {active && (
            <button
              className="text-primary-700 font-medium text-sm p-2 underline"
              onClick={() => setParams({}, { replace: true })}
            >
              Reset filters
            </button>
          )}
        </div>
        {load && !library && (
          <p role="status" className="mb-6">
            {failed ? 'Article search is unavailable. Browse a collection above.' : 'Searching collections…'}
          </p>
        )}
        {found.length > 0 && (
          <section className="mb-9">
            <h2 className="text-xl font-semibold mb-3">From the collections</h2>
            <div className="divide-y border-y">
              {found.slice(0, limit).map(([path, title, topic, , minutes]) => (
                <a href={path} key={path} className="block py-4 group">
                  <span className="text-sm text-primary-700">
                    {topic} · {minutes} min read
                  </span>
                  <h3 className="text-lg font-semibold group-hover:text-primary-700">{title}</h3>
                </a>
              ))}
            </div>
            {found.length > limit && (
              <button className="btn-secondary mt-4" onClick={() => setLimit(limit + 12)}>
                Show more articles
              </button>
            )}
          </section>
        )}
        {featured.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-5">Featured debates</h2>
            <div className="grid md:grid-cols-3 gap-5 mb-12">
              {featured.map((p) => (
                <Link
                  key={p.slug}
                  to={'/blog/' + p.slug}
                  state={state}
                  className="card-hover p-6 flex flex-col group border-primary-100 bg-primary-50/50"
                >
                  <span className="text-sm text-primary-700 mb-3">
                    {displayDate(p.updated)} · {p.readMinutes} min read
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight group-hover:text-primary-700 mb-3">
                    {p.title}
                  </h3>
                  <p className="text-neutral-600 leading-6 text-sm">{p.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {rest.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4">{active ? 'Results' : 'More articles'}</h2>
            <div className="divide-y border-y">
              {rest.map((p) => (
                <Link
                  key={p.slug}
                  state={state}
                  to={'/blog/' + p.slug}
                  className="py-6 flex items-center gap-4 group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-neutral-600 mb-2">
                      <span className="font-medium text-primary-700">{p.category}</span> · {displayDate(p.updated)}{' '}
                      · {p.readMinutes} min read
                    </p>
                    <h3 className="text-lg font-semibold group-hover:text-primary-700 mb-1">{p.title}</h3>
                    <p className="text-neutral-600 leading-6 max-w-3xl">{p.excerpt}</p>
                  </div>
                  <ArrowRight
                    aria-hidden
                    className="hidden sm:block text-neutral-500 group-hover:text-primary-700 shrink-0"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
        {!count && (!load || !!library) && (
          <div className="text-center bg-neutral-50 rounded-xl p-8">
            <h2 className="text-lg font-semibold">No articles match your search</h2>
            <p className="text-neutral-600 mt-2">Try fewer words or choose a different topic.</p>
            <button className="btn-secondary mt-5" onClick={() => setParams({}, { replace: true })}>
              Browse all articles
            </button>
          </div>
        )}
        <Link
          to={signedIn ? '/' : '/signup'}
          className="mt-10 inline-flex gap-2 items-center text-primary-700 font-semibold hover:underline"
        >
          {signedIn ? 'Return to dashboard' : 'Create a free account'} <ArrowRight size={18} />
        </Link>
      </main>
    </div>
  )
}

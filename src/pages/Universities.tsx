import { useEffect, useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Search, Bookmark } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { loadSchools, matchSchool, type School } from '../lib/directory'
import { ids, storeIds } from '../lib/progress'
import { Campus } from '../components/Campus'

export default function Universities() {
  const { user } = useAuth()
  const [query, setQuery] = useSearchParams()
  const get = (k: string) => query.get(k) || ''
  const page = Math.max(1, Math.floor(Number(get('page')) || 1))
  const [rows, setRows] = useState<School[]>([])
  const [status, setStatus] = useState('loading')
  const key = 'admitiy:list:' + user?.id
  const [saved, setSaved] = useState(() => ids(key))
  const [temporary, setTemporary] = useState(false)
  useEffect(() => {
    let active = true
    loadSchools().then(({ rows, partial }) => {
      if (active) {
        setRows(rows)
        setStatus(partial ? 'partial' : 'ready')
      }
    })
    return () => {
      active = false
    }
  }, [])
  const update = (k: string, v: string) => {
    const next = new URLSearchParams(query)
    next.delete('page')
    if (v) next.set(k, v)
    else next.delete(k)
    setQuery(next, { replace: k === 'q' })
    if (k === 'page') window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const countries = useMemo(() => [...new Set(rows.map((r) => r.country))].sort(), [rows])
  const tags = useMemo(() => [...new Set(rows.flatMap((r) => r.tags || []))].sort(), [rows])
  const filtered = rows.filter(
    (s) =>
      (!get('country') || s.country === get('country')) &&
      (!get('type') || s.type === get('type')) &&
      (!get('tag') || s.tags?.includes(get('tag'))) &&
      (!get('saved') || saved.includes(s.catalogueId || s.id)) &&
      matchSchool(s, get('q')),
  )
  const sort = get('sort')
  if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'ranking' || sort === 'acceptance_rate' || sort === 'tuition')
    filtered.sort((a, b) => (a[sort] ?? Infinity) - (b[sort] ?? Infinity))
  const pages = Math.max(1, Math.ceil(filtered.length / 18)),
    current = Math.min(page, pages)
  function filter(k: string, label: string, options: string[]) {
    return (
      <select
        aria-label={label}
        className="input-field sm:w-auto max-w-full text-sm capitalize"
        value={get(k)}
        onChange={(e) => update(k, e.target.value)}
      >
        <option value="">{label}</option>
        {options.map((x) => (
          <option key={x} value={x}>
            {k === 'type' && x === 'university' ? 'Type unlisted' : x}
          </option>
        ))}
      </select>
    )
  }
  return (
    <div className="planner">
      <p className="kicker">College search</p>
      <h1>Universities</h1>
      <p className="planning-note">
        Confirm fees, admission requirements and dates with each institution before applying.
      </p>
      <div className="card p-4 space-y-3">
        <label className="block relative">
          <Search className="absolute top-3 left-3 text-slate-500" size={20} />
          <input
            className="input-field pl-11"
            aria-label="Search universities"
            placeholder="Name, city or abbreviation"
            value={get('q')}
            onChange={(e) => update('q', e.target.value)}
          />
        </label>
        <div className="catalogue-controls flex gap-2 flex-wrap">
          {filter('country', 'All countries', countries)}
          {filter('type', 'All types', ['private', 'public', 'university'])}
          {tags.length > 0 && filter('tag', 'All tags', tags)}
          <select
            className="input-field text-sm sm:w-auto"
            aria-label="Sort universities"
            value={sort}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="">Featured</option>
            <option value="name">Name A–Z</option>
            <option value="ranking">Ranking</option>
            <option value="acceptance_rate">Acceptance rate</option>
            <option value="tuition">Tuition</option>
          </select>
          <button
            aria-pressed={!!get('saved')}
            className="btn-secondary text-sm aria-pressed:bg-blue-100"
            onClick={() => update('saved', get('saved') ? '' : '1')}
          >
            Saved ({saved.length})
          </button>
          {!!query.size && (
            <button className="text-sm px-2 text-primary-700" onClick={() => setQuery({})}>
              Clear filters
            </button>
          )}
        </div>
      </div>
      {temporary && <p role="alert">Storage unavailable. Saves last for this session.</p>}
      {status === 'partial' && (
        <p role="status" className="planning-note">
          Some records are unavailable.{' '}
          <button className="underline" onClick={() => window.location.reload()}>
            Retry
          </button>
        </p>
      )}
      <p className="my-5 text-sm text-slate-600" role="status">
        {status === 'loading'
          ? 'Loading universities…'
          : filtered.length.toLocaleString() +
            ' institutions · ' +
            countries.length +
            ' countries in the directory'}
      </p>
      {!filtered.length && status !== 'loading' && (
        <p className="card p-6">No matches. Try a broader search or clear filters.</p>
      )}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.slice((current - 1) * 18, current * 18).map((s) => {
          const saveId = s.catalogueId || s.id
          const has = saved.includes(saveId)
          return (
            <article key={s.id} className="relative card-hover overflow-hidden group">
              <Link
                to={'/universities/' + s.id}
                state={{ back: '/universities?' + query.toString() }}
                className="block h-full"
              >
                <div className="relative aspect-[1.85] overflow-hidden">
                  <Campus school={s} />
                </div>
                <div className="p-5">
                  <div className="text-xs font-semibold text-blue-700">
                    {s.location} · {s.country}
                  </div>
                  <h2 className="flex items-start gap-2 justify-between mt-2 text-lg font-bold leading-snug group-hover:text-primary-700">
                    {s.name}
                    <ArrowUpRight size={18} className="shrink-0 mt-1" />
                  </h2>
                  <div className="flex gap-3 text-xs text-slate-600 mt-3 flex-wrap">
                    {s.type !== 'university' && <span className="capitalize">{s.type}</span>}
                    {s.ranking != null && <span>Rank #{s.ranking}</span>}
                    {s.acceptance_rate != null && <span>{(s.acceptance_rate * 100).toFixed(1)}% admitted</span>}
                    {s.tuition != null && <span>${s.tuition.toLocaleString()} tuition</span>}
                    {!s.tuition && s.enrollment != null && <span>{s.enrollment.toLocaleString()} enrolled</span>}
                  </div>
                </div>
              </Link>
              {s.photo && (
                <a
                  className="absolute top-2 left-2 text-xs text-white bg-slate-900/75 px-2 py-1 rounded"
                  href={s.photo[4]}
                  target="_blank"
                  rel="noreferrer"
                  title={s.photo[1] + ' · ' + s.photo[2]}
                >
                  Photo credits
                </a>
              )}
              <button
                className="absolute right-3 top-3 grid place-items-center bg-white rounded-full w-11 h-11 shadow-sm text-primary-700"
                aria-label={(has ? 'Remove ' : 'Save ') + s.name}
                aria-pressed={has}
                onClick={() => {
                  const next = has ? saved.filter((a) => a !== saveId) : [...saved, saveId]
                  setSaved(next)
                  setTemporary(!storeIds(key, next))
                }}
              >
                <Bookmark size={19} fill={has ? 'currentColor' : 'none'} />
              </button>
            </article>
          )
        })}
      </div>
      {pages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-7 text-sm">
          <button
            className="btn-secondary disabled:opacity-50"
            disabled={current === 1}
            onClick={() => update('page', String(current - 1))}
          >
            Previous
          </button>
          {current} / {pages}
          <button
            className="btn-secondary disabled:opacity-50"
            disabled={current === pages}
            onClick={() => update('page', String(current + 1))}
          >
            Next
          </button>
        </div>
      )}
      <p className="planning-note mt-5">
        Saved on this browser. Directory sources include NCES IPEDS 2024 and OpenAlex. Some figures reflect
        previous cycles.
      </p>
    </div>
  )
}

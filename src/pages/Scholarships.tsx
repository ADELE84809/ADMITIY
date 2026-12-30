import {funding} from '../data/opportunities'
import {useOutletContext} from 'react-router-dom'
import {ids,storeIds,track} from '../lib/progress'
import { awards, deadlineState, displayDate, mergeAwards, reviewed } from '../data/admissions'
import { useState, useEffect, useMemo } from 'react'
import {
  DollarSign, Search, ExternalLink, Calendar, Check, AlertCircle,
  Clock, TrendingUp, Award,
} from 'lucide-react'
import { supabase, type Scholarship } from '../lib/supabase'
import AiInsight from '../components/AiInsight'

const categoryColors: Record<string, string> = {
  'Merit': 'bg-primary-100 text-primary-700',
  'Need-based': 'bg-success-100 text-success-700',
  'Minority': 'bg-accent-100 text-accent-700',
  'STEM': 'bg-primary-200 text-primary-800',
  'Arts': 'bg-error-100 text-error-700',
  'Athletic': 'bg-warning-100 text-warning-700',
  'Community': 'bg-secondary-100 text-secondary-700',
  'First-gen': 'bg-neutral-200 text-neutral-700',
}

const levelColors: Record<string, string> = {
  'National': 'bg-primary-600 text-white',
  'State': 'bg-secondary-600 text-white',
  'Local': 'bg-neutral-500 text-white',
  'University-specific': 'bg-accent-600 text-white',
}

export default function Scholarships() {
  const context=useOutletContext<{userId:string}>()
  const user=context?.userId
  const key='admitiy:funding:'+user
  const [saved,setSaved]=useState(()=>ids(key))
  const [onlySaved,setOnlySaved]=useState(()=>new URLSearchParams(window.location.search).get('saved')==='1')
  const [destination,setDestination]=useState('')
  const [temporary,setTemporary]=useState(false)
  const country=(s:Scholarship)=>s.id.startsWith('sydney-')?'Australia':awards.includes(s)?'United Kingdom':s.id.startsWith('global-')?s.category:'Other listings'
  const [audience,setAudience]=useState('')
  const [limit,setLimit]=useState(18)
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [includePast, setIncludePast] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [sortBy, setSortBy] = useState('posted')

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .order('posted_date', { ascending: false })
      setLoadError(Boolean(error))
      const list=mergeAwards([...(data??[]),...funding])
      const seen=new Set<string>()
      setScholarships(list.filter(x=>{
        const url=x.website_url?.replace(/\/$/,'')
        const title=(x.name+' '+x.provider).toLowerCase().replace(/[^a-z0-9]/g,'')
        if(!/^https?:\/\//i.test(url)||seen.has(url)||seen.has(title))return false
        seen.add(url);seen.add(title);return true
      }))
      setLoading(false)
    }
    load()
  }, [])

  const categories = useMemo(() => Array.from(new Set(scholarships.map(s => s.category).filter(Boolean) as string[])).sort(), [scholarships])

  useEffect(()=>setLimit(18),[search,filterCategory,sortBy,includePast,onlySaved,audience,destination])
  const filtered = useMemo(() => {
    let result = scholarships.filter(s => {
      if(destination&&country(s)!==destination)return false
      if(onlySaved&&!saved.includes(s.id))return false
      if(audience && ![s.name,s.eligibility,s.description].join(' ').toLowerCase().includes(audience))return false
      if (!includePast && deadlineState(s.deadline) === 'Past deadline') return false
      const matchSearch = !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.provider.toLowerCase().includes(search.toLowerCase()) ||
        s.eligibility?.toLowerCase().includes(search.toLowerCase()) ||
        [s.description,s.level,s.category,s.amount].join(' ').toLowerCase().includes(search.toLowerCase())
      const matchCat = filterCategory === 'all' || s.category === filterCategory
      return matchSearch && matchCat
    })
    if (sortBy === 'posted') result = result.sort((a, b) => (Date.parse(b.posted_date)||0) - (Date.parse(a.posted_date)||0))
    if (sortBy === 'name') result = result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [scholarships, search, filterCategory, sortBy, includePast, audience, saved, onlySaved, destination])

  if (loading) {
    return (
      <div className="planner">
        <div className="shimmer-bg h-20 rounded-xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="shimmer-bg h-56 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="planner">
      <div className="mb-6">
        <p className="kicker">Fund your studies</p><h1>Scholarships</h1>
        <p className="text-neutral-600 text-sm">Compare coverage and eligibility. Dates and availability can change, so check the provider’s current round.</p>
        {temporary&&<p role="alert">Storage unavailable. Saves last for this session.</p>}
        {loadError && <p role="alert" className="text-sm mt-2 text-amber-800">Live listings are unavailable. Showing the built-in directory.</p>}
        <label className="flex gap-2 items-center text-sm mt-4"><input type="checkbox" checked={includePast} onChange={e => setIncludePast(e.target.checked)} />Include past deadlines</label>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input type="text" aria-label="Search scholarships" placeholder="Name, provider or eligibility" value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
          </div>
          <div className="catalogue-controls flex flex-col sm:flex-row sm:flex-wrap gap-2">
            <select className="input-field sm:w-auto text-sm" aria-label="Study destination" value={destination} onChange={e=>setDestination(e.target.value)}>
              <option value="">Destination</option>
              {[...new Set(scholarships.map(country))].sort().map(c=><option key={c}>{c}</option>)}
            </select>
            <button className="btn-secondary text-sm aria-pressed:bg-blue-100" aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}>Saved ({saved.length})</button>
            <select className="input-field sm:w-auto text-sm" aria-label="Eligibility keywords" value={audience} onChange={e=>setAudience(e.target.value)}>
             <option value="">Eligibility</option><option value="international">International</option><option value="domestic">Domestic</option>
            </select>
            <select aria-label="Category" value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="w-full sm:w-auto px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option value="all">Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="catalogue-order flex gap-2 sm:items-center">
              <select aria-label="Sort" value={sortBy} onChange={e => setSortBy(e.target.value)} className="flex-1 sm:flex-initial px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                <option value="posted">By date</option>
                <option value="name">Sort: Name</option>
              </select>
              <span className="text-sm text-neutral-500 self-center whitespace-nowrap">{filtered.length} scholarships</span>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <DollarSign className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 font-medium">No scholarships found</p>
          <button className="btn-secondary mt-3" onClick={()=>{setOnlySaved(false);setAudience('');setDestination('');setFilterCategory('all');setSearch('')}}>Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.slice(0,limit).map(s => (
            <div key={s.id} className="card-hover p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex flex-wrap gap-1.5">
                  {s.category && <span className={`badge ${categoryColors[s.category] || 'bg-neutral-100 text-neutral-600'} text-xs`}>{s.category}</span>}
                  {s.level && <span className={`badge ${levelColors[s.level] || 'bg-neutral-500 text-white'} text-xs`}>{s.level}</span>}
                </div>
                {awards.includes(s) && <span className="text-xs text-primary-700">Reviewed {displayDate(reviewed)}</span>}
              </div>

              <h3 className="font-bold text-neutral-900 text-sm mb-1">{s.name}</h3>
              <p className="text-xs text-neutral-500 mb-2">by {s.provider}</p>
              <p className="text-xs text-neutral-600 leading-relaxed flex-1 ">{s.description}</p>

              <p className="text-xs mt-2 text-neutral-700"><strong>Eligibility</strong> · {s.eligibility || 'Check provider requirements'}</p>
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-success-600 shrink-0" />
                  <span className="font-bold text-success-700">{s.amount}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-600">
                  <Calendar className="w-3.5 h-3.5 text-error-500 shrink-0" />
                  <span>{s.deadline ? s.deadline+' · '+deadlineState(s.deadline) : 'Check current round with provider'}</span>
                </div>
              </div>

              {s.requirements && s.requirements.length > 0 && (
                <div className="mt-3 pt-3 border-t border-neutral-100">
                  <p className="text-xs font-semibold text-neutral-500 uppercase mb-1">Requirements</p>
                  <ul className="space-y-0.5">
                    {s.requirements.slice(0, 3).map((req, i) => (
                      <li key={i} className="text-xs text-neutral-600 flex items-start gap-1">
                        <Check className="w-3 h-3 text-success-500 mt-0.5 shrink-0" /> {req}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button className="btn-secondary text-sm mt-3" aria-pressed={saved.includes(s.id)} onClick={()=>{
                const next=saved.includes(s.id)?saved.filter(id=>id!==s.id):[...saved,s.id]
                setSaved(next);setTemporary(!storeIds(key,next))
                if(next.includes(s.id)&&user)void track(user,{kind:'scholarship',id:s.id})
              }}>{saved.includes(s.id)?'Saved on this browser ✓':'Save scholarship'}</button>
              <a
                href={s.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs mt-4 w-full justify-center inline-flex items-center gap-1"
              >
                View provider <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="mt-3">
                <AiInsight
                  type="scholarship_explanation"
                  title="Why This May Be Relevant"
                  compact
                  contextData={{ scholarship: { name: s.name, provider: s.provider, amount: s.amount, deadline: s.deadline, eligibility: s.eligibility, category: s.category, level: s.level, requirements: s.requirements } }}
                />
              </div>
            </div>
          ))}
          {limit<filtered.length&&<button className="btn-secondary col-span-full" onClick={()=>setLimit(n=>n+18)}>Show more scholarships</button>}
        </div>
      )}
    </div>
  )
}

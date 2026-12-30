import {projects} from '../data/opportunities'
import {track} from '../lib/progress'
import {useAuth} from '../lib/AuthContext'
import { deadlineState } from '../data/admissions'
import { useState, useEffect, useMemo } from 'react'
import {
  Microscope, Search, ExternalLink, MapPin, Clock, DollarSign,
  Building2, Star, Award, Target, Check,
} from 'lucide-react'
import { supabase, type ResearchOpportunity } from '../lib/supabase'
import AiInsight from '../components/AiInsight'

const fieldColors: Record<string, string> = {
  'STEM': 'bg-primary-100 text-primary-700',
  'Humanities': 'bg-accent-100 text-accent-700',
  'Social Science': 'bg-secondary-100 text-secondary-700',
  'Biomedical': 'bg-error-100 text-error-700',
  'Computer Science': 'bg-primary-200 text-primary-800',
  'Mathematics': 'bg-warning-100 text-warning-700',
}

const prestigeColors: Record<string, string> = {
  'Moderate': 'bg-neutral-100 text-neutral-600',
  'High': 'bg-accent-100 text-accent-700',
  'Very High': 'bg-error-100 text-error-700',
}

export default function Research() {
  const {user}=useAuth()
  const [online,setOnline]=useState(false)
  const [limit,setLimit]=useState(12)
  const [opportunities, setOpportunities] = useState<ResearchOpportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterField, setFilterField] = useState('all')
  const [filterPaid, setFilterPaid] = useState('all')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('research_opportunities').select('*').order('name', { ascending: true })
      const rows=[...(data||[]),...projects]
      setOpportunities(rows.filter((x,i)=>/^https?:\/\//i.test(x.website_url)&&rows.findIndex(y=>y.website_url===x.website_url||y.name.toLowerCase()===x.name.toLowerCase())===i))
      setLoading(false)
    }
    load()
  }, [])

  useEffect(()=>setLimit(12),[search,filterField,filterPaid,online,sortBy])
  const fields = useMemo(() => Array.from(new Set(opportunities.map(o => o.field))).sort(), [opportunities])

  const filtered = useMemo(() => {
    let result = opportunities.filter(o => {
      const matchSearch = !search ||
        o.name.toLowerCase().includes(search.toLowerCase()) ||
        o.organization.toLowerCase().includes(search.toLowerCase()) ||
        [o.description,o.location,o.field,o.eligibility].join(' ').toLowerCase().includes(search.toLowerCase())
      const matchField = filterField === 'all' || o.field === filterField
      const matchPaid = filterPaid === 'all' || (filterPaid === 'paid' && o.is_paid) || (filterPaid === 'unpaid' && !o.is_paid && o.stipend!=='Check fees and funding')
      return matchSearch && matchField && matchPaid && (!online || o.is_remote)
    })
    const prestigeOrder = { 'Very High': 3, 'High': 2, 'Moderate': 1 }
    if (sortBy === 'prestige') result = result.sort((a, b) => (prestigeOrder[b.prestige as keyof typeof prestigeOrder] || 0) - (prestigeOrder[a.prestige as keyof typeof prestigeOrder] || 0))
    if (sortBy === 'name') result = result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [opportunities, search, filterField, filterPaid, sortBy,online])

  if (loading) {
    return (
      <div className="planner">
        <div className="shimmer-bg h-20 rounded-xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="shimmer-bg h-56 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="planner">
      <div className="mb-6">
        <p className="kicker">Explore a field</p><h1>Research Opportunities</h1>
        <p className="text-neutral-600 text-sm">{opportunities.length} programmes and citizen science projects. Check age, availability, time and fees with each organiser.</p>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input type="text" aria-label="Search research programs..." placeholder="Search research programs..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
          </div>
          <div className="catalogue-controls flex flex-col sm:flex-row sm:flex-wrap gap-2">
            <button className="btn-secondary text-sm aria-pressed:bg-blue-100" aria-pressed={online} onClick={()=>setOnline(!online)}>Online only</button>
            <select aria-label="Research field" value={filterField} onChange={e => setFilterField(e.target.value)} className="w-full sm:w-auto px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option value="all">All Fields</option>
              {fields.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <select aria-label="Compensation" value={filterPaid} onChange={e => setFilterPaid(e.target.value)} className="w-full sm:w-auto px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option value="all">All funding</option>
              <option value="paid">Paid Only</option>
              <option value="unpaid">Unpaid or volunteer</option>
            </select>
            <div className="catalogue-order flex gap-2 sm:items-center">
              <select aria-label="Sort" value={sortBy} onChange={e => setSortBy(e.target.value)} className="flex-1 sm:flex-initial px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                <option value="prestige">Programme ratings</option>
                <option value="name">Sort: Name</option>
              </select>
              <span className="text-sm text-neutral-500 self-center whitespace-nowrap">{filtered.length} programs</span>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Microscope className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 font-medium">No research programs found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.slice(0,limit).map(o => (
            <div key={o.id} className="card-hover p-5">
              <div className="flex items-start gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h3 className="font-bold text-neutral-900 text-base">{o.name}</h3>
                    <span className={`badge ${fieldColors[o.field] || 'bg-neutral-100 text-neutral-600'} text-xs`}>{o.field}</span>
                    {o.is_remote&&<span className="badge bg-teal-50 text-teal-800">Remote</span>}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed mb-3">{o.description}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                      <Building2 className="w-3.5 h-3.5 text-neutral-400" />
                      <div>
                        <p className="text-xs text-neutral-400">Organization</p>
                        <p className="font-medium text-neutral-700">{o.organization}</p>
                      </div>
                    </div>
                    {o.location && (
                      <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                        <div>
                          <p className="text-xs text-neutral-400">Location</p>
                          <p className="font-medium text-neutral-700">{o.location}</p>
                        </div>
                      </div>
                    )}
                    {o.duration && (
                      <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <div>
                          <p className="text-xs text-neutral-400">Duration</p>
                          <p className="font-medium text-neutral-700">{o.duration}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                      <DollarSign className="w-3.5 h-3.5 text-neutral-400" />
                      <div>
                        <p className="text-xs text-neutral-400">Compensation</p>
                        <p className="font-medium text-neutral-700">{o.is_paid ? o.stipend || 'Paid' : o.stipend || 'Unpaid'}</p>
                      </div>
                    </div>
                  </div>

                  {o.evidence && (
                    <div className="bg-neutral-50 rounded-lg p-3 border-l-2 border-primary-300 mb-3">
                      <p className="text-xs font-semibold text-neutral-700 mb-0.5 flex items-center gap-1">
                        <Target className="w-3 h-3" /> Programme notes
                      </p>
                      <p className="text-xs text-neutral-600 leading-relaxed italic">{o.evidence}</p>
                    </div>
                  )}

                  {o.eligibility && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-neutral-700 mb-1">Eligibility</p>
                      <p className="text-xs text-neutral-600 leading-relaxed">{o.eligibility}</p>
                    </div>
                  )}

                  {o.skills_gained && o.skills_gained.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-neutral-700 mb-1">Skills Gained</p>
                      <div className="flex flex-wrap gap-1.5">
                        {o.skills_gained.map(s => <span key={s} className="badge bg-primary-50 text-primary-700 text-xs">{s}</span>)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-neutral-100">
                    {o.application_deadline && (
                      <p className="text-xs text-error-600 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {o.application_deadline} · {deadlineState(o.application_deadline)}
                      </p>
                    )}
                    <a
                      href={o.website_url} onClick={()=>{if(user)void track(user.id,{kind:'research',id:o.id})}}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-xs inline-flex items-center gap-1"
                    >
                      Visit Program <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="mt-3">
                    <AiInsight
                      type="opportunity_explanation"
                      title="Why This Opportunity Fits You"
                      compact
                      contextData={{ opportunity: { name: o.name, organization: o.organization, field: o.field, description: o.description, eligibility: o.eligibility, prestige: o.prestige, skills_gained: o.skills_gained } }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {limit<filtered.length&&<button className="btn-secondary w-full" onClick={()=>setLimit(n=>n+12)}>Show more projects</button>}
        </div>
      )}
    </div>
  )
}

import { supabase, type University } from './supabase'

type RecordRow = {
  id: string
  name: string
  city: string
  country: string
  url: string
  aliases?: string
  kind: string
  apply?: string
  aid?: string
  photo?: string[]
  rate?: number
  sat?: number[]
  enrollment?: number
}
export type School = University & {
  source?: string
  apply?: string
  aid?: string
  photo?: string[]
  catalogueId?: string
}
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const key = (name: string) => fold(name).replace(/^the /, '').replace(/ /g, '')
export const secure = (url?: string | null) => {
  try {
    const a = new URL(url || '')
    return ['https:', 'http:'].includes(a.protocol) && !a.username && !a.password ? a.href : ''
  } catch {
    return ''
  }
}
function school(r: RecordRow): School {
  return {
    id: r.id,
    catalogueId: r.id,
    name: r.name,
    short_name: r.aliases || null,
    location: r.city,
    state: null,
    country: r.country,
    type: r.kind,
    ranking: null,
    acceptance_rate: r.rate ?? null,
    sat_min: r.sat?.[0] ?? null,
    sat_max: r.sat?.[1] ?? null,
    act_min: null,
    act_max: null,
    tuition: null,
    enrollment: r.enrollment ?? null,
    image_url: r.photo?.[0] || null,
    website_url: r.url,
    description: null,
    campus_life: null,
    notable_programs: null,
    admission_requirements: null,
    application_deadline: null,
    early_deadline: null,
    financial_aid: null,
    mascot: null,
    founded: null,
    colors: null,
    tags: [],
    source: r.id.startsWith('us-') ? 'NCES IPEDS · 2024' : 'OpenAlex',
    photo: r.photo,
    apply: r.apply,
    aid: r.aid,
  }
}
export function combine(local: School[], remote: University[]) {
  const byName = new Map<string, School[]>()
  for (const s of local) {
    const k = key(s.name) + '|' + s.country
    byName.set(k, [...(byName.get(k) || []), s])
  }
  const result = new Map(local.map((a) => [a.id, a]))
  for (const u of remote) {
    const country =
      (
        {
          USA: 'United States',
          US: 'United States',
          'United States of America': 'United States',
          UK: 'United Kingdom',
        } as Record<string, string>
      )[u.country] ||
      u.country ||
      'United States'
    const choices = byName.get(key(u.name) + '|' + country) || []
    const a =
      choices.length === 1
        ? choices[0]
        : choices.find((x) => fold(x.location) === fold(u.location || '') || x.website_url === u.website_url)
    // Keep legacy links and richer profile fields. Never substitute a generic stock photo.
    result.set(a?.id || u.id, {
      ...u,
      country,
      website_url: a?.website_url || secure(u.website_url),
      short_name: [u.short_name, a?.short_name].filter(Boolean).join(' '),
      image_url: a?.image_url || null,
      photo: a?.photo,
      apply: a?.apply,
      aid: a?.aid,
      catalogueId: a?.id,
      source: a?.source,
      acceptance_rate: a?.acceptance_rate ?? u.acceptance_rate,
      sat_min: a?.sat_min ?? u.sat_min,
      sat_max: a?.sat_max ?? u.sat_max,
    })
  }
  return [...result.values()]
}
let directory: Promise<{ rows: School[]; partial: boolean }> | undefined
let bundled: Promise<School[]> | undefined
export function bundledSchools() {
  if (!bundled)
    bundled = fetch('/data/institutions.json', { signal: AbortSignal.timeout(15000) })
      .then(async (r) => {
        if (!r.ok) throw Error('Directory unavailable')
        return ((await r.json()) as RecordRow[]).map(school)
      })
      .catch((error) => {
        bundled = undefined
        throw error
      })
  return bundled
}
export function loadSchools() {
  if (!directory)
    directory = Promise.allSettled([
      bundledSchools(),
      Promise.resolve().then(() =>
        supabase
          .from('universities')
          .select('*')
          .order('ranking', { ascending: true })
          .abortSignal(AbortSignal.timeout(7000)),
      ),
    ])
      .then(([file, db]) => {
        const remote = (db.status === 'fulfilled' && db.value.data) || []
        const rows = combine(file.status === 'fulfilled' ? file.value : [], remote)
        const partial = file.status === 'rejected' || db.status === 'rejected' || !!db.value.error
        if (partial) directory = undefined
        return { rows, partial }
      })
      .catch(() => {
        directory = undefined
        return { rows: [], partial: true }
      })
  return directory
}
const searchIndex = new WeakMap<School, string>()
export function schoolMatcher(term: string) {
  const terms = fold(term).split(' ').filter(Boolean)
  return (u: School) => {
    if (!terms.length) return true
    let search = searchIndex.get(u)
    if (search === undefined) {
      search = fold(
        [
          u.name,
          u.location,
          u.country,
          u.short_name,
          u.country === 'United Kingdom' ? 'UK' : u.country === 'United States' ? 'USA US' : '',
        ].join(' '),
      )
      searchIndex.set(u, search)
    }
    return terms.every((t) => search!.includes(t))
  }
}
export function matchSchool(u: School, term: string) {
  return schoolMatcher(term)(u)
}

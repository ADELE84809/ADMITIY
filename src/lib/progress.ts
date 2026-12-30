import { BADGES, getLevel, supabase, type UserProgress } from './supabase'

export type Event =
  | { kind: 'visit' | 'roadmap' }
  | { kind: 'school' | 'scholarship' | 'research' | 'simulation'; id: string }
  | { kind: 'task'; complete: boolean; reward: number; finished: boolean }

export function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function advance(p: UserProgress, event: Event, researchCount: number, date = new Date()) {
  const today = localDay(date)
  const old = p.last_active_date?.slice(0, 10)
  const streak =
    old === today
      ? p.streak_days || 1
      : old && Date.parse(today) - Date.parse(old) === 86400000
        ? (p.streak_days || 0) + 1
        : 1
  const count = (n: number, delta: number) => Math.max(0, (n || 0) + delta)
  const schools = count(p.universities_explored, Number(event.kind === 'school'))
  const scholarships = count(p.scholarships_saved, Number(event.kind === 'scholarship'))
  const simulations = count(p.simulations_completed, Number(event.kind === 'simulation'))
  const sign = event.kind === 'task' ? (event.complete ? 1 : -1) : 0
  const tasks = count(p.completed_tasks, sign)
  const criteria = {
    first_steps: event.kind === 'roadmap',
    explorer: schools >= 5,
    degree_hunter: schools >= 10,
    scholar: tasks >= 10,
    roadmap_master: event.kind === 'task' && event.finished,
    streak_7: streak >= 7,
    streak_30: streak >= 30,
    test_ready: simulations > 0,
    scholarship_seeker: scholarships >= 5,
    research_star: researchCount >= 3,
  }
  const earned = new Set(p.badges || [])
  let xp = count(p.xp, event.kind === 'task' ? sign * (event.reward || 0) : 0)
  for (const b of BADGES) {
    if (!earned.has(b.id) && criteria[b.id]) {
      earned.add(b.id)
      xp += b.xp
    }
  }
  return {
    xp,
    level: getLevel(xp),
    badges: [...earned],
    completed_tasks: tasks,
    streak_days: streak,
    last_active_date: today,
    universities_explored: schools,
    simulations_completed: simulations,
    scholarships_saved: scholarships,
  }
}

const memory = new Map<string, string[]>()
export function ids(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(parsed)) return [...new Set<string>([...parsed, ...(memory.get(key) || [])])]
  } catch {
    /* Private browsing can disable storage. */
  }
  return memory.get(key) || []
}
export function storeIds(key: string, value: string[]) {
  memory.set(key, value)
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

async function apply(user: string, event: Event) {
  const key = (kind: string) => 'admitiy:v2:' + user + ':' + kind
  const visited = ids(key(event.kind))
  if ('id' in event && visited.includes(event.id)) return
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data, error } = await supabase.from('user_progress').select('*').eq('user_id', user).maybeSingle()
    if (error) throw error
    const p = data as UserProgress | null
    const next = advance(
      p || ({} as UserProgress),
      event,
      ids(key('research')).length + Number(event.kind === 'research'),
    )
    if (
      p &&
      event.kind === 'visit' &&
      p.last_active_date === next.last_active_date &&
      next.xp === p.xp &&
      next.level === p.level
    )
      return p
    let result
    if (!p) {
      result = await supabase
        .from('user_progress')
        .insert({ user_id: user, ...next })
        .select()
        .single()
      if (result.error?.code === '23505') continue
    } else {
      let q = supabase.from('user_progress').update(next).eq('user_id', user).eq('id', p.id)
      for (const col of [
        'xp',
        'universities_explored',
        'scholarships_saved',
        'simulations_completed',
        'completed_tasks',
        'last_active_date',
      ] as const) {
        q = p[col] == null ? q.is(col, null) : q.eq(col, p[col])
      }
      result = await q.select().maybeSingle()
    }
    if (result.error) throw result.error
    if (!result.data) continue
    if ('id' in event) storeIds(key(event.kind), [...visited, event.id])
    const unlocked = BADGES.filter((b) => next.badges.includes(b.id) && !p?.badges?.includes(b.id))
    if (unlocked.length)
      window.dispatchEvent(
        new CustomEvent('admitiy:award', {
          detail: unlocked.map((b) => b.name + ' +' + b.xp + ' XP').join(' · '),
        }),
      )
    return result.data as UserProgress
  }
  throw Error('Progress is busy')
}
let queue = Promise.resolve()
export function track(user: string, event: Event) {
  const run = async () => {
    if (!user) return
    try {
      return navigator.locks
        ? await navigator.locks.request('admitiy:progress:' + user, () => apply(user, event))
        : await apply(user, event)
    } catch {
      window.dispatchEvent(
        new CustomEvent('admitiy:award', { detail: 'Progress could not sync. Check your connection.' }),
      )
    }
  }
  const result = queue.then(run)
  queue = result.then(() => undefined)
  return result
}

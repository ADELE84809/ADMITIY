import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { owner } from './owner'
import { BADGES, getLevel, supabase, type UserProgress } from './supabase'

export type Event =
  | { kind: 'visit' | 'roadmap' | 'finishedRoadmap' }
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
    roadmap_master: event.kind === 'finishedRoadmap' || (event.kind === 'task' && event.finished),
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

// Store per-item achievement keys alongside public badges in the existing text[].
// This lets a second device distinguish a new action from a retry with no schema change.
type Action =
  | { kind: 'visit' | 'roadmap' | 'reconcile' }
  | { kind: 'school' | 'simulation' | 'research' | 'scholarship'; id: string }
  | { kind: 'list' | 'funding'; id: string; saved: boolean }
type Pending = { action: Action; nonce: string }
type Row = UserProgress & { updated_at?: string }
type Task = { completed: boolean; xp_reward: number; roadmap_id: string }
export type Snapshot = {
  progress: UserProgress | null
  status: 'loading' | 'ready' | 'pending' | 'offline'
  list: string[]
  funding: string[]
}
const prefix = 'admitiy:sync:'
const marker = '@v3:'
const memory = new Map<string, string>()
const listeners = new Map<string, Set<() => void>>()
const states = new Map<string, Snapshot>()
const scheduled = new Map<string, Promise<UserProgress | undefined>>()
const retries = new Map<string, number>()
const retryTimers = new Map<string, number>()

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(memory.get(key) ?? localStorage.getItem(key) ?? 'null') ?? fallback
  } catch {
    return JSON.parse(memory.get(key) ?? 'null') ?? fallback
  }
}
function store(key: string, value: unknown) {
  const str = JSON.stringify(value)
  try {
    localStorage.setItem(key, str)
    memory.delete(key)
  } catch {
    memory.set(key, str)
  }
}
function legacy(key: string) {
  const items = read<unknown>(key, [])
  return Array.isArray(items) ? items.filter((x) => typeof x === 'string') : []
}
function entries(user: string): Pending[] {
  return read(prefix + user + ':queue', [])
}
function members(keys: Set<string>, kind: string) {
  const start = marker + kind + ':'
  return [...keys].filter((key) => key.startsWith(start)).map((key) => key.slice(start.length))
}
function snapshot(user: string, row: Row | null, status: Snapshot['status']): Snapshot {
  const keys = new Set(row?.badges || [])
  for (const kind of ['list', 'funding'] as const) {
    if (!read(prefix + user + ':migrated', false))
      for (const id of legacy('admitiy:' + kind + ':' + user)) keys.add(marker + kind + ':' + id)
  }
  for (const { action: e } of entries(user)) {
    if ('saved' in e) {
      const key = marker + e.kind + ':' + e.id
      if (e.saved) keys.add(key)
      else keys.delete(key)
    }
  }
  return {
    progress: row ? { ...row, badges: (row.badges || []).filter((id) => !id.startsWith(marker)) } : null,
    status,
    list: members(keys, 'list'),
    funding: members(keys, 'funding'),
  }
}
const cached = (user: string) => read<Row | null>(prefix + user, null)
function emit(user: string, status: Snapshot['status'], row = cached(user)) {
  states.set(user, snapshot(user, row, status))
  listeners.get(user)?.forEach((fn) => fn())
}
export function usePlan(user: string) {
  const subscribe = useCallback(
    (fn: () => void) => {
      const set = listeners.get(user) ?? new Set()
      set.add(fn)
      listeners.set(user, set)
      return () => {
        set.delete(fn)
      }
    },
    [user],
  )
  const get = useCallback(() => {
    if (!states.has(user)) states.set(user, snapshot(user, cached(user), 'loading'))
    return states.get(user)!
  }, [user])
  return useSyncExternalStore(subscribe, get, get)
}

export function reducePlan(
  prev: Row | null,
  actions: Action[],
  tasks?: Task[],
  legacyKeys: string[] = [],
  now = new Date(),
) {
  const keys = new Set([...(prev?.badges || []), ...legacyKeys])
  let p = { ...(prev || {}), badges: [...keys] } as UserProgress
  const step = (event: Event) => {
    p = { ...p, ...advance({ ...p, badges: [...keys] }, event, members(keys, 'research').length, now) }
    p.badges.forEach((k) => keys.add(k))
  }
  for (const e of actions) {
    if ('id' in e) {
      let kind = e.kind
      if ('saved' in e) {
        const key = marker + kind + ':' + e.id
        if (e.saved) keys.add(key)
        else keys.delete(key)
        if (!e.saved || kind === 'list') continue
        kind = 'scholarship'
      }
      const key = marker + kind + ':' + e.id
      if (keys.has(key)) continue
      keys.add(key)
      if (kind === 'school') p.universities_explored = (p.universities_explored || 0) + 1
      if (kind === 'scholarship') p.scholarships_saved = (p.scholarships_saved || 0) + 1
      if (kind === 'simulation') p.simulations_completed = (p.simulations_completed || 0) + 1
    } else if (e.kind === 'roadmap') step({ kind: 'roadmap' })
  }
  if (legacyKeys.length) {
    p.scholarships_saved = Math.max(p.scholarships_saved || 0, members(keys, 'scholarship').length)
    p.simulations_completed = Math.max(p.simulations_completed || 0, members(keys, 'simulation').length)
    p.universities_explored = Math.max(p.universities_explored || 0, members(keys, 'school').length)
  }
  if (tasks) {
    const done = tasks.filter((t) => t.completed)
    const points = done.reduce((sum, t) => sum + (t.xp_reward || 0), 0)
    const old = members(keys, 'points')[0]
    if (old !== undefined) keys.delete(marker + 'points:' + old)
    // Preserve XP credited by the earlier planner when adopting an existing account.
    const prior =
      old !== undefined
        ? Number(old)
        : done.slice(0, prev?.completed_tasks || 0).reduce((n, t) => n + t.xp_reward, 0)
    keys.add(marker + 'points:' + points)
    p.xp = Math.max(0, (p.xp || 0) + points - prior)
    p.completed_tasks = done.length
    if (tasks.length) step({ kind: 'roadmap' })
    const open = new Set(tasks.filter((t) => !t.completed).map((t) => t.roadmap_id))
    if (done.some((t) => !open.has(t.roadmap_id))) {
      step({ kind: 'finishedRoadmap' })
    }
  }
  const next = advance({ ...p, badges: [...keys] }, { kind: 'visit' }, members(keys, 'research').length, now)
  // Stable order avoids writes caused solely by reconciliation or tab changes.
  next.badges.sort()
  return next
}

async function readTasks(user: string) {
  const tasks: Task[] = []
  for (let start = 0; ; start += 500) {
    const { data, error } = await supabase
      .from('roadmap_tasks')
      .select('roadmap_id,completed,xp_reward')
      .eq('user_id', user)
      .order('id')
      .range(start, start + 499)
      .abortSignal(AbortSignal.timeout(12000))
    if (error) throw error
    tasks.push(...data)
    if (data.length < 500) return tasks
  }
}

async function flush(user: string) {
  const pending = entries(user)
  const actions = pending.map((p) => p.action)
  const needsTasks = actions.some((a) => a.kind === 'roadmap' || a.kind === 'reconcile')
  const migrate = !read(prefix + user + ':migrated', false)
  const imported: string[] = []
  if (migrate) {
    for (const kind of ['school', 'simulation', 'research', 'scholarship', 'list', 'funding']) {
      const key =
        kind === 'list' || kind === 'funding' ? 'admitiy:' + kind + ':' + user : 'admitiy:v2:' + user + ':' + kind
      for (const id of legacy(key)) {
        imported.push(marker + kind + ':' + id)
        if (kind === 'funding') imported.push(marker + 'scholarship:' + id)
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const [result, tasks] = await Promise.all([
      supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user)
        .order('updated_at', { ascending: false })
        .limit(1)
        .abortSignal(AbortSignal.timeout(12000))
        .maybeSingle(),
      needsTasks ? readTasks(user) : undefined,
    ])
    if (result.error) throw result.error
    const p: Row | null = result.data
    const next = reducePlan(p, actions, tasks, imported)
    let row = p
    if (!p || Object.entries(next).some(([k, v]) => JSON.stringify(p[k as keyof Row]) !== JSON.stringify(v))) {
      const update = {
        ...next,
        updated_at: new Date(Math.max(Date.now(), (Date.parse(p?.updated_at || '') || 0) + 1)).toISOString(),
      }
      let response
      if (!p) {
        response = await supabase
          .from('user_progress')
          .insert({ ...owner(user), ...update })
          .select()
          .abortSignal(AbortSignal.timeout(12000))
          .single()
        if (response.error?.code === '23505') continue
      } else {
        let write = supabase.from('user_progress').update(update).eq('id', p.id).eq('user_id', user)
        write = p.updated_at ? write.eq('updated_at', p.updated_at) : write.is('updated_at', null)
        response = await write.select().abortSignal(AbortSignal.timeout(12000)).maybeSingle()
      }
      if (response.error) throw response.error
      if (!response.data) continue
      row = response.data
    }
    if (!row) throw Error('Missing account record')
    const consumed = new Set(pending.map((e) => e.nonce))
    const remaining = entries(user).filter((e) => !consumed.has(e.nonce))
    store(prefix + user + ':queue', remaining)
    store(prefix + user + ':migrated', true)
    store(prefix + user, row)
    emit(user, remaining.length ? 'pending' : 'ready', row)
    const earned = BADGES.filter((b) => row!.badges.includes(b.id) && !p?.badges?.includes(b.id))
    if (earned.length)
      window.dispatchEvent(
        new CustomEvent('admitiy:award', { detail: earned.map((b) => b.name + ' +' + b.xp + ' XP').join(' · ') }),
      )
    return row
  }
  throw Error('Concurrent update')
}

function schedule(user: string): Promise<UserProgress | undefined> {
  const existing = scheduled.get(user)
  if (existing) return existing
  window.clearTimeout(retryTimers.get(user))
  const execute = async () => {
    try {
      let row: Row
      do {
        row = navigator.locks
          ? await navigator.locks.request('admitiy:progress:' + user, () => flush(user))
          : await flush(user)
      } while (entries(user).length)
      retries.delete(user)
      return row
    } catch {
      emit(user, 'offline')
      const delay = Math.min(60000, (retries.get(user) || 1500) * 2)
      retries.set(user, delay)
      retryTimers.set(
        user,
        window.setTimeout(() => {
          if (listeners.get(user)?.size && navigator.onLine && document.visibilityState === 'visible')
            void schedule(user)
        }, delay),
      )
      return undefined
    } finally {
      scheduled.delete(user)
    }
  }
  const job = new Promise<void>((resolve) => window.setTimeout(resolve, 85)).then(execute)
  scheduled.set(user, job)
  return job
}

export function track(user: string, action: Action) {
  if (!user) return Promise.resolve(undefined)
  if (action.kind !== 'visit') {
    const items = entries(user)
    // A second task can finish while the previous reconciliation is still reading.
    if (
      action.kind === 'reconcile' ||
      action.kind === 'roadmap' ||
      'saved' in action ||
      !items.some((x) => JSON.stringify(x.action) === JSON.stringify(action))
    ) {
      items.push({ nonce: crypto.randomUUID(), action })
      store(prefix + user + ':queue', items)
      emit(user, 'pending')
    }
  }
  return schedule(user)
}

export function useAccountSync(user: string) {
  useEffect(() => {
    if (!user) return
    const refresh = () => {
      if (document.visibilityState === 'visible') void track(user, { kind: 'reconcile' })
    }
    const storage = (e: StorageEvent) => {
      if (e.key === prefix + user) emit(user, entries(user).length ? 'pending' : 'ready')
    }
    refresh()
    window.addEventListener('storage', storage)
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('storage', storage)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.clearTimeout(retryTimers.get(user))
    }
  }, [user])
}

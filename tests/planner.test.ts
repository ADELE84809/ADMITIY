import { describe, it, expect } from 'vitest'
import { advance } from '../src/lib/progress'
import { BADGES, type UserProgress } from '../src/lib/supabase'
import { combine, matchSchool, type School } from '../src/lib/directory'
import { funding, projects, activities } from '../src/data/opportunities'
import { readFileSync } from 'node:fs'

const initial = {} as UserProgress
const first = new Date(2026, 11, 31, 23, 55)
describe('Student milestones', () => {
  it('awards streaks once across local midnight and resets after missing a day', () => {
    const yesterday = { ...initial, last_active_date: '2026-12-30', streak_days: 6 }
    const week = { ...yesterday, ...advance(yesterday, { kind: 'visit' }, 0, first) }
    expect(week.streak_days).toBe(7)
    expect(week.badges).toContain('streak_7')
    expect(advance(week, { kind: 'visit' }, 0, first)).toMatchObject({ xp: 100, streak_days: 7 })
    expect(advance(week, { kind: 'visit' }, 0, new Date(2027, 0, 1, 0, 5)).streak_days).toBe(8)
    expect(advance(week, { kind: 'visit' }, 0, new Date(2027, 0, 2)).streak_days).toBe(1)
  })
  it('awards every milestone once and reverses only the underlying task points', () => {
    const p = {
      ...initial,
      universities_explored: 10,
      scholarships_saved: 5,
      simulations_completed: 1,
      completed_tasks: 9,
      streak_days: 29,
      last_active_date: '2026-12-30',
    }
    const start = { ...p, ...advance(p, { kind: 'roadmap' }, 3, first) }
    const check = { kind: 'task', complete: true, finished: true, reward: 10 } as const
    const all = { ...start, ...advance(start, check, 3, first) }
    expect(all.badges.sort()).toEqual(BADGES.map((b) => b.id).sort())
    expect(all.xp).toBe(BADGES.reduce((s, b) => s + b.xp, 10))
    const undone = { ...all, ...advance(all, { ...check, complete: false, finished: false }, 3, first) }
    expect(undone.xp).toBe(all.xp - 10)
    expect(advance(undone, check, 3, first).xp).toBe(all.xp)
    expect(all.level).toBe(Math.floor(all.xp / 500) + 1)
  })
})
describe('Directory integrity', () => {
  it('preserves legacy profile identifiers and searches by country abbreviation', () => {
    const uni = {
      name: 'The University of Leeds',
      id: 'oa-1',
      catalogueId: 'oa-1',
      country: 'United Kingdom',
      location: 'Leeds',
      website_url: 'https://leeds.ac.uk',
    } as School
    const merged = combine([uni], [{ ...uni, name: 'University of Leeds', country: 'UK', id: 'old' }])
    expect(merged).toHaveLength(1)
    expect(merged[0].id).toBe('old')
    expect(matchSchool(merged[0], 'Leeds UK')).toBe(true)
  })
  it('has distinct institution IDs and credited photo sources', () => {
    const data = JSON.parse(readFileSync('public/data/institutions.json', 'utf8')) as {
      id: string
      country: string
      photo?: string[]
      url: string
    }[]
    expect(data.length).toBeGreaterThan(3000)
    expect(new Set(data.map((x) => x.id)).size).toBe(data.length)
    const countries = new Set(data.map((x) => x.country))
    for (const country of ['India', 'United Kingdom', 'United States', 'Australia'])
      expect(countries.has(country)).toBe(true)
    const images = data.filter((x) => x.photo)
    expect(images.length).toBeGreaterThan(850)
    expect(
      images.every(({ photo }) => photo?.[2] && photo[4].startsWith('https://commons.wikimedia.org/wiki/File:')),
    ).toBe(true)
    expect(data.every((x) => new URL(x.url).protocol === 'https:')).toBe(true)
  })
  it('provides distinct scholarship sources and actionable projects', () => {
    expect(new Set(funding.map((x) => x.id)).size).toBe(funding.length)
    expect(new Set(funding.map((x) => x.website_url)).size).toBe(funding.length)
    expect(funding.length).toBeGreaterThan(300)
    expect(new Set(projects.map((x) => x.website_url)).size).toBe(projects.length)
    expect(activities.every((a) => a.impact && a.skills_developed?.length)).toBe(true)
  })
})

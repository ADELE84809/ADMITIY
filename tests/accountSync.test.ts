import { describe, expect, it } from 'vitest'
import { readEmailLink } from '../src/lib/emailLink'
import { owner } from '../src/lib/owner'
import { reducePlan } from '../src/lib/progress'
import type { UserProgress } from '../src/lib/supabase'

describe('Account persistence', () => {
  it('uses one stable legacy identifier per signed-in account', () => {
    expect(owner('alice')).toEqual({ user_id: 'alice', session_id: 'account:alice' })
    expect(owner('alice').session_id).not.toBe(owner('bob').session_id)
    expect(() => owner('')).toThrow()
  })
  it('handles repeated reads, undo, completion, and deletion without duplicate awards', () => {
    const items = [
      { roadmap_id: 'r', completed: true, xp_reward: 20 },
      { roadmap_id: 'r', completed: false, xp_reward: 10 },
    ]
    const start = reducePlan(null, [{ kind: 'roadmap' }], items) as UserProgress
    expect(start).toMatchObject({ xp: 70, completed_tasks: 1 })
    const done = items.map((x) => ({ ...x, completed: true }))
    const finish = reducePlan(start, [], done) as UserProgress
    expect(finish).toMatchObject({ xp: 330, completed_tasks: 2 })
    expect(reducePlan(finish, [], done)).toEqual(finish)
    const undo = reducePlan(finish, [], items) as UserProgress
    expect(undo.xp).toEqual(320)
    expect(reducePlan(undo, [], done)).toEqual(finish)
    expect(reducePlan(finish, [], [])).toMatchObject({ xp: 300, completed_tasks: 0 })
  })
  it('keeps remote lists and earned milestones stable on retries and removal', () => {
    const actions = Array.from({ length: 5 }, (_, i) => ({ kind: 'funding' as const, id: String(i), saved: true }))
    const result = reducePlan(null, [
      ...actions,
      ...actions,
      { kind: 'list', id: 'a', saved: true },
    ]) as UserProgress
    const removed = reducePlan(result, [{ kind: 'funding', id: '2', saved: false }]) as UserProgress
    expect(removed.badges).toContain('@v3:list:a')
    expect(removed.badges).not.toContain('@v3:funding:2')
    expect(removed.badges).toContain('scholarship_seeker')
    expect(reducePlan(removed, actions)).toMatchObject({ xp: 100, scholarships_saved: 5 })
  })
  it('credits distinct actions once across browser sessions and avoids premature task badges', () => {
    const tasks = Array.from({ length: 9 }, () => ({ roadmap_id: 'r', completed: true, xp_reward: 10 }))
    const items = Array.from({ length: 15 }, (_, i) => ({ kind: 'school' as const, id: String(i) }))
    const p = reducePlan(null, items, tasks) as UserProgress
    expect(p.badges).not.toContain('scholar')
    expect(reducePlan(p, items, tasks)).toEqual(p)
    expect(p.universities_explored).toEqual(15)
    const full = reducePlan(p, [], [...tasks, tasks[0]])
    expect(full.badges).toContain('scholar')
    expect(full.xp).toEqual(p.xp + 160)
  })
})

describe('Inbox verification', () => {
  const project = 'https://project.supabase.co'
  const token = 'example-only-unopened-link-1234'
  const original = project + '/auth/v1/verify?token=' + token + '&type=magiclink&redirect_to=http://localhost:3000'
  it('ignores the redirect destination when extracting the original verification value', () => {
    expect(readEmailLink(original, project, 'email')).toEqual({ token_hash: token })
    expect(readEmailLink(' 012345 ', project, 'email')).toEqual({ token: '012345' })
  })
  it('rejects other hosts, opened sessions, and mismatched recovery intent', () => {
    for (const bad of [
      original.replace(project, 'https://other.example'),
      original + '#access_token=x',
      'http://localhost:3000/#access_token=x',
      original.replace('magiclink', 'recovery'),
    ]) {
      expect(() => readEmailLink(bad, project, 'email')).toThrow()
    }
    expect(() => readEmailLink(original, project, 'recovery')).toThrow()
    expect(readEmailLink(original.replace('magiclink', 'recovery'), project, 'recovery')).toEqual({
      token_hash: token,
    })
  })
})

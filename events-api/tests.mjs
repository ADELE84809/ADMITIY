import { createHash, createHmac, randomBytes } from 'node:crypto'
import { directoryPage, isOwner, registerAccount } from './directory.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import handler, { claim, keyFor, proposal, registrationSet } from './api/events.js'
process.env.ISSUANCE_SECRET = 'testing'.repeat(6)

test('only a matching owner key can access the directory', async () => {
  const key = randomBytes(32).toString('base64url')
  const verifier = createHash('sha256').update(key).digest('hex')
  assert.equal(isOwner('Bearer ' + key, verifier), true)
  assert.equal(isOwner('Bearer ' + key), false)
  assert.equal(isOwner(undefined), false)
  const req = {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: { action: 'directory_list' },
  }
  const res = {
    setHeader() {},
    status(s) {
      this.code = s
      return this
    },
    json(data) {
      return data
    },
  }
  assert.deepEqual(await handler(req, res), { error: 'access_denied' })
  assert.equal(res.code, 403)
  req.body = { action: 'directory_record', args: { email: 'spoof@example.invalid' } }
  assert.deepEqual(await handler(req, res), { error: 'sign_in_required' })
})

test('directory deduplicates, updates changed addresses and isolates unrelated data', async () => {
  const records = new Map()
  let writes = 0
  const store = {
    read: (key) => records.get(key),
    write(key, value) {
      writes++
      records.set(key, value)
    },
    list({ prefix, limit, cursor }) {
      assert.equal(prefix, 'account-directory/v1/')
      assert.equal(cursor, 'start')
      assert.equal(limit, 25)
      return { blobs: [...records.keys()].map((pathname) => ({ pathname })), hasMore: true, cursor: 'next' }
    },
  }
  const user = { id: 'sample-id', email: 'test@example.invalid', last_sign_in_at: '2026-12-26' }
  await assert.rejects(registerAccount({ ...user, is_anonymous: true }, store))
  await registerAccount(user, store)
  await registerAccount(user, store)
  assert.equal(writes, 1)
  await registerAccount({ ...user, email: 'changed@example.invalid' }, store)
  assert.equal(records.size, 1)
  assert.ok(![...records.keys()][0].includes('sample-id'))
  records.set('inbox/private.json', { email: 'unrelated@example.invalid' })
  const page = await directoryPage('start', store)
  assert.equal(page.rows.length, 1)
  assert.equal(page.rows[0].email, 'changed@example.invalid')
  assert.equal(page.cursor, 'next')
})

test('an absent or truncated roster fails closed', async () => {
  delete process.env.VIBEX_26_ROSTER
  assert.throws(() => registrationSet(), /Roster unavailable/)
  process.env.VIBEX_26_ROSTER = 'invalid'
  assert.throws(() => registrationSet(), /Roster unavailable/)
  const key = randomBytes(32)
  const emails = [
    'a@gmail.com',
    'b@gmail.com',
    'c@gmail.com',
    ...Array.from({ length: 1521 }, (_, i) => 'fixture' + i + '@example.invalid'),
  ]
  const rows = emails.map((email) =>
    createHmac('sha256', key)
      .update('vibex26-registration:' + email)
      .digest()
      .subarray(0, 16),
  )
  process.env.VIBEX_26_ROSTER = Buffer.concat([key, ...rows]).toString('base64')
  assert.equal(registrationSet().size, 1524)
  assert.ok(emails.every((email) => registrationSet().includes(email)))
})
test('unregistered addresses and unlisted aliases never access certificate storage', async () => {
  let count = 0
  const storage = {
    read: async () => {
      count++
      return null
    },
    write: async () => {
      count++
    },
  }
  for (const email of ['unknown@example.invalid', 'a+other@gmail.com', 'a@googlemail.com', null, [], {}]) {
    await assert.rejects(claim(email, 'Sample', storage), /registration_required/)
    await assert.rejects(claim(email, null, storage), /registration_required/)
  }
  assert.equal(count, 0)
})
test('normalise Gmail inboxes without merging unrelated organisations', () => {
  assert.equal(keyFor('test@gmail.com'), keyFor('T.Es.T+x@googlemail.com '))
  assert.notEqual(keyFor('test@school.com'), keyFor('t.est@school.com'))
})
test('concurrent requests and retries get the immutable first certificate', async () => {
  const entries = new Map()
  const storage = {
    read: async (path) => entries.get(path) || null,
    write: async (path, data) => {
      if (entries.has(path)) throw new Error('Conflict')
      entries.set(path, data)
    },
  }
  assert.equal(await claim('a@gmail.com', null, storage), null)
  const receipts = await Promise.all(
    Array.from({ length: 20 }, (_, i) => claim(i % 2 ? ' A@Gmail.com ' : 'a@gmail.com', 'Student ' + i, storage)),
  )
  assert.equal(entries.size, 1)
  assert.ok(receipts.every((r) => r === receipts[0]))
  assert.equal((await claim('a@gmail.com', 'Other name', storage)).name, 'Student 0')
  assert.equal((await claim('b@gmail.com', ' रीना   वर्मा ', storage)).name, 'रीना वर्मा')
  assert.deepEqual(Object.keys(receipts[0]).sort(), ['id', 'issued', 'name'])
  await assert.rejects(claim('c@gmail.com', '<tag>', storage), /invalid_participant/)
})
test('submissions cannot publish directly or register arbitrary schemes', () => {
  const args = {
    event_title: 'Demo',
    organiser: 'College',
    location_label: 'Online',
    description: 'Build an accessible app for your campus.',
    starts: '2099-09-08',
    event_url: 'https://example.org/hack',
    approved: true,
  }
  assert.equal(proposal(args).approved, undefined)
  assert.throws(() => proposal({ ...args, event_url: 'javascript:x' }), /invalid_submission/)
})
test('a guest cannot use an unlisted email and proposals still require authentication', async () => {
  const res = {
    setHeader() {},
    status(s) {
      this.code = s
      return this
    },
    json(payload) {
      return payload
    },
  }
  const req = {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': '192.0.2.4' },
    body: { action: 'vibex_claim', args: { full_name: 'Sample', email: 'unknown@example.invalid' } },
  }
  assert.equal((await handler(req, res)).error, 'registration_required')
  req.body.args.full_name = null
  assert.deepEqual(await handler(req, res), { data: null })
  for (let i = 0; i < 10; i++) await handler(req, res)
  assert.equal((await handler(req, res)).error, 'slow_down')
  assert.equal(res.code, 429)
  req.body.action = 'propose_hackathon'
  assert.equal((await handler(req, res)).error, 'sign_in_required')
})

import { mergeUsage } from './directory.js'
test('daily usage is idempotent across retries and counts separate devices', async () => {
  const day = new Date().toISOString().slice(0, 10)
  const sample = { day, device: 'a'.repeat(24), visits: 1, features: { dashboard: [1, 32] } }
  const first = mergeUsage({}, sample)
  assert.equal(mergeUsage(first, sample), first)
  assert.equal(mergeUsage(first, { ...sample, features: { dashboard: [1, 4] } }), first)
  assert.throws(() => mergeUsage(first, { ...sample, features: { secret: [1, 1] } }))
  assert.throws(() => mergeUsage(first, { ...sample, features: { research: [1, -1] } }))
  assert.throws(() => mergeUsage(first, { ...sample, day: '2001-01-01' }))
  const days = mergeUsage(first, { ...sample, device: 'b'.repeat(24) })
  const page = await directoryPage(null, {
    list: async () => ({ blobs: [{ pathname: 'account-directory/v1/' + 'b'.repeat(64) + '.json' }] }),
    read: async () => ({ days, email: 'test@example.invalid' }),
  })
  assert.deepEqual(page.rows[0].days[day], { visits: 2, features: { dashboard: [2, 64] } })
})

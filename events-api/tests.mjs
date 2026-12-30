import { createHmac, randomBytes } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import handler, { claim, keyFor, proposal, registrationSet } from './api/events.js'
process.env.ISSUANCE_SECRET = 'testing'.repeat(6)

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

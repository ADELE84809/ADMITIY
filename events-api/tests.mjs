import test from 'node:test'
import assert from 'node:assert/strict'
import handler, { claim, keyFor, proposal } from './api/events.js'
process.env.ISSUANCE_SECRET = 'testing'.repeat(6)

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
    Array.from({ length: 20 }, (_, i) => claim('a+' + i + '@gmail.com', 'Student ' + i, storage)),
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
test('a password session, unverified token or guest cannot issue a receipt', async (t) => {
  const account = { id: 'user', email: 'test@example.org', email_confirmed_at: '2026-11-01' }
  const issuer = 'https://kgaqzmxdxgdnhacpcezk.supabase.co/auth/v1'
  const claims = {
    sub: 'user',
    role: 'authenticated',
    email: account.email,
    amr: [{ method: 'password' }],
    iss: issuer,
  }
  const req = {
    method: 'POST',
    headers: { apikey: 'fixture', 'content-type': 'application/json' },
    body: { action: 'vibex_claim', args: { full_name: 'Name' } },
  }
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
  const auth = t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => account }))
  assert.equal((await handler(req, res)).error, 'sign_in_required')
  req.headers.authorization = 'Bearer x.' + Buffer.from(JSON.stringify(claims)).toString('base64url') + '.test'
  assert.equal((await handler(req, res)).error, 'email_link_required')
  auth.mock.mockImplementation(async () => ({ ok: false }))
  assert.equal((await handler(req, res)).error, 'sign_in_required')
})

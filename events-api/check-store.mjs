// Standalone deployment check, isolated from the inbox and certificate namespace.
import { get, put } from '@vercel/blob'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { keyFor } from './api/events.js'

assert.equal(keyFor('demo+tag@gmail.com'), keyFor('d.emo@googlemail.com'))
const path = 'checks/' + randomUUID() + '.txt'
const options = { access: 'private', addRandomSuffix: false, allowOverwrite: false, ttlDays: 1 }
const results = await Promise.allSettled(['one', 'two'].map((body) => put(path, body, options)))
const winner = results.findIndex((r) => r.status === 'fulfilled')
assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1, 'Expected exactly one successful creation')
const stored = await get(path, { access: 'private', useCache: false })
assert.equal(await new Response(stored.stream).text(), ['one', 'two'][winner])
console.log('Private Blob creation, conflict handling and readback passed.')

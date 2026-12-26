import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const { getUser, lookup } = vi.hoisted(() => ({ getUser: vi.fn(), lookup: vi.fn() }))
vi.mock('npm:@supabase/supabase-js@2.116.0', () => ({
  createClient: () => ({
    auth: { getUser },
    from: () => ({
      select() { return this },
      eq() { return this },
      maybeSingle: lookup,
    }),
  }),
}))

const result = { whyMatch: 'Example', strengths: [], gaps: [], nextSteps: [], thingsToVerify: [], confidence: 'low' }
const mockApi = vi.fn()
let handle: (request: Request) => Promise<Response>
let secret: string | undefined
beforeEach(async () => {
  vi.resetModules()
  secret = 'mock-secret'
  vi.stubGlobal('Deno', {
    env: { get: (key: string) => key === 'GEMINI_API_KEY' ? secret : undefined },
    serve: (fn: typeof handle) => { handle = fn },
  })
  vi.stubGlobal('fetch', mockApi)
  getUser.mockResolvedValue({ data: { user: { id: 'test' } } })
  mockApi.mockImplementation(async () => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }] }))
  await import('../supabase/functions/gemini-insights/index')
})
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })

function request(headers: Record<string, string> = { Authorization: 'Bearer mock-session' }) {
  return handle(new Request('https://example.org', {
    method: 'POST', headers, body: JSON.stringify({ type: 'profile_analysis', profile: { grade: '12' } }),
  }))
}

it('rejects missing or invalid credentials before looking up keys', async () => {
  expect((await request({})).status).toBe(401)
  getUser.mockResolvedValueOnce({ data: { user: null }, error: {} })
  expect((await request()).status).toBe(401)
  expect(lookup).not.toHaveBeenCalled()
  expect(mockApi).not.toHaveBeenCalled()
})

it('sends the secret only in the provider header and returns structured data', async () => {
  const response = await request()
  expect(await response.json()).toEqual(result)
  expect(lookup).not.toHaveBeenCalled()
  const [url, init] = mockApi.mock.calls[0]
  expect(url).toMatch(/^https:\/\/generativelanguage\.googleapis\.com\//)
  expect(init.headers['X-goog-api-key']).toBe(secret)
  expect(url + init.body).not.toContain(secret)
})

it('supports the active database key and fails closed if it is missing', async () => {
  secret = undefined
  lookup.mockResolvedValueOnce({ data: { api_key: 'mock-legacy' } }).mockResolvedValueOnce({ data: null })
  expect((await request()).status).toBe(200)
  expect(mockApi.mock.calls[0][1].headers['X-goog-api-key']).toBe('mock-legacy')
  expect((await request()).status).toBe(503)
  expect(mockApi).toHaveBeenCalledOnce()
})

it('does not send malformed model responses to the client', async () => {
  mockApi.mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: '{}' }] } }] }))
  expect((await request()).status).toBe(502)
})

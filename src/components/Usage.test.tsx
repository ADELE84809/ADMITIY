// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://admitiy.com/"}
import { it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { render, fireEvent } from '@testing-library/react'
import Usage from './Usage'
vi.mock('../lib/supabase', () => ({
  supabaseAnonKey: 'test',
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'demo' }, access_token: 'dummy' } } }) },
  },
}))
it('requires opt in, counts a visit once, drops idle time and stops when disabled', async () => {
  vi.useFakeTimers()
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  const send = vi.fn(async (_url: string, _opts: RequestInit) => ({
    ok: true,
    json: async () => ({ data: true }),
  }))
  vi.stubGlobal('fetch', send)
  const page = render(
    <MemoryRouter>
      <Usage id="demo" />
    </MemoryRouter>,
  )
  try {
    await vi.advanceTimersByTimeAsync(25000)
    expect(send).not.toHaveBeenCalled()
    const box = page.getByRole('checkbox')
    fireEvent.click(box)
    await vi.advanceTimersByTimeAsync(90000)
    expect(send).toHaveBeenCalledTimes(1)
    const sample = JSON.parse(String(send.mock.calls[0][1].body)).args.usage
    expect(sample.visits).toBe(1)
    expect(sample.features.dashboard[0]).toBe(1)
    const record = () => localStorage.getItem('admitiy:usage:demo:daily')
    const seconds = JSON.parse(record()!).features.dashboard[1]
    expect(seconds).toBeGreaterThan(50)
    expect(seconds).toBeLessThanOrEqual(60)
    fireEvent.click(box)
    await vi.advanceTimersByTimeAsync(700000)
    expect(record()).toBeNull()
    expect(send).toHaveBeenCalledTimes(1)
  } finally {
    page.unmount()
    localStorage.clear()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

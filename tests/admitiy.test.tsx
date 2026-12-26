// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom'
import { awards, deadlineState, displayDate, mergeAwards, satDates } from '../src/data/admissions'
import { BLOG_POSTS } from '../src/data/blogPosts'
import { setSeo } from '../src/lib/seo'
import { AuthProvider } from '../src/lib/AuthContext'
import ApplicationSimulator from '../src/pages/ApplicationSimulator'
import Scholarships from '../src/pages/Scholarships'
import Auth from '../src/pages/Auth'
import Blog from '../src/pages/Blog'
import BlogPost from '../src/pages/BlogPost'
import NotificationBell from '../src/components/NotificationBell'
import AiInsight from '../src/components/AiInsight'
import { fetchAiInsight } from '../src/lib/ai'

const { auth, invoke, from } = vi.hoisted(() => ({
  auth: {
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    signUp: vi.fn(), signInWithPassword: vi.fn(), resetPasswordForEmail: vi.fn(), resend: vi.fn(),
    updateUser: vi.fn(), getSession: vi.fn(), getUser: vi.fn(),
  },
  invoke: vi.fn(), from: vi.fn(),
}))
vi.mock('../src/lib/supabase', () => ({
  isSupabaseConfigured: true, supabase: { auth, functions: { invoke }, from },
}))

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(() => { cleanup(); vi.clearAllMocks() })

function open(path: string) {
  render(<MemoryRouter initialEntries={[path]}><AuthProvider><Auth /></AuthProvider></MemoryRouter>)
  return userEvent.setup()
}

it('opens signup directly, validates, shows confirmation and supports resend', async () => {
  const u = open('/signup')
  auth.signUp.mockResolvedValue({ data: { session: null } })
  auth.resend.mockResolvedValue({})
  await u.type(screen.getByLabelText('Email address'), 'test@example.org')
  await u.type(screen.getByLabelText('Password'), 'Ab1!')
  await u.click(screen.getByText('Create account'))
  expect(auth.signUp).not.toHaveBeenCalled()
  await u.type(screen.getByLabelText('Password'), 'longer')
  await u.click(screen.getByText('Create account'))
  expect(screen.getByRole('status').textContent).toContain('inbox')
  await u.click(screen.getByText('Resend confirmation email'))
  expect(auth.resend).toHaveBeenCalledOnce()
})

it('allows existing passwords and recovers from network errors', async () => {
  auth.signInWithPassword.mockRejectedValue(new Error('Failed to fetch'))
  const u = open('/signin')
  await u.type(screen.getByLabelText('Email address'), 'test@example.org')
  await u.type(screen.getByLabelText('Password'), 'old')
  await u.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(auth.signInWithPassword).toHaveBeenCalledOnce()
  expect(screen.getByRole('alert').textContent).toContain('connection')
  auth.resetPasswordForEmail.mockResolvedValue({})
  await u.click(screen.getByText('Forgot password?'))
  await u.click(screen.getByText('Send reset link'))
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('test@example.org', { redirectTo: location.origin + '/reset-password' })
})

it('never offers a new password form for a missing session', () => {
  open('/reset-password')
  expect(screen.getByRole('alert').textContent).toContain('expired')
  expect(screen.queryByText('Update password')).toBeNull()
})

it('supports password updates in a recovery session', async () => {
  auth.onAuthStateChange.mockImplementationOnce(fn => {
    fn('PASSWORD_RECOVERY', { user: { id: 'test' } })
    return { data: { subscription: { unsubscribe: vi.fn() } } }
  })
  auth.updateUser.mockResolvedValue({})
  const u = open('/reset-password')
  await u.type(screen.getByLabelText('New password'), 'Updated1!')
  await u.click(screen.getByText('Update password'))
  expect(screen.getByRole('status').textContent).toContain('Password updated')
})

it('includes featured articles in searches and categories', async () => {
  const u = userEvent.setup()
  render(<MemoryRouter><Blog /></MemoryRouter>)
  await u.click(screen.getByRole('button', { name: 'Controversial' }))
  await u.type(screen.getByRole('searchbox'), 'Yale essay')
  expect(screen.getByText('Is using AI on a college essay cheating?')).toBeTruthy()
})

it('resets article, FAQ and canonical metadata when navigating', () => {
  setSeo('/blog/ai-college-essay-cheating')
  expect(document.head.innerHTML).toContain('FAQPage')
  setSeo('/blog')
  expect(document.head.innerHTML).not.toContain('FAQPage')
  expect(document.head.querySelectorAll('link[rel=canonical]')).toHaveLength(1)
  setSeo('/blog/missing')
  expect(document.head.querySelector('meta[name=robots]')?.getAttribute('content')).toContain('noindex')
  expect(document.head.querySelector('link[rel=canonical]')).toBeNull()
  expect(new Set(BLOG_POSTS.map(p => p.slug)).size).toBe(BLOG_POSTS.length)
})

it('handles rolling, past and uncertain dates without inventing years', () => {
  const now = new Date('2026-12-26T12:00Z')
  expect(deadlineState('Rolling', now)).toBe('Check dates')
  expect(deadlineState('April 9', now)).toBe('Check dates')
  expect(deadlineState('April 9, 2025', now)).toBe('Past deadline')
  expect(deadlineState('2026-12-26', now)).toBe('Check closing time')
  expect(displayDate(satDates[0].test)).toBe('6 Mar 2027')
  expect(mergeAwards([awards[0]])).toHaveLength(awards.length)
})

it('requires explicit action and an authenticated session for Gemini', async () => {
  render(<AiInsight type="profile_analysis" />)
  expect(auth.getUser).not.toHaveBeenCalled()
  auth.getSession.mockResolvedValueOnce({ data: { session: null } })
  expect(await fetchAiInsight('profile_analysis', {})).toBeNull()
  expect(invoke).not.toHaveBeenCalled()
  auth.getSession.mockResolvedValue({ data: { session: { access_token: 'mock-session' } } })
  invoke.mockResolvedValue({ data: { whyMatch: 'Example', strengths: [{}] } })
  expect(await fetchAiInsight('profile_analysis', {})).toBeNull()
  expect(invoke).toHaveBeenCalledWith('gemini-insights', expect.objectContaining({ headers: { Authorization: 'Bearer mock-session' } }))
})

it('preserves curated scholarships when the directory is down and skips unsolicited AI', async () => {
  from.mockReturnValue({ select: () => ({ order: async () => ({ data: null, error: {} }) }) })
  render(<Scholarships />)
  expect((await screen.findByRole('alert')).textContent).toContain('unavailable')
  expect(screen.getByText('Reach Oxford Scholarship')).toBeTruthy()
  expect(invoke).not.toHaveBeenCalled()
})

it('resumes the current user’s simulation and does not announce a failed save', async () => {
  const u = userEvent.setup()
  const query = {
    select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(),
    maybeSingle: async () => ({ data: { id: 'draft', personal_info: { colleges: ['Example College'] } } }),
    single: async () => ({ error: {} }),
  }
  from.mockReturnValue(query)
  const addNotification = vi.fn()
  render(<MemoryRouter><Routes>
    <Route element={<Outlet context={{ addNotification, userId: 'test' }} />}>
      <Route index element={<ApplicationSimulator />} />
    </Route>
  </Routes></MemoryRouter>)
  await u.click(await screen.findByText('Resume saved draft'))
  expect(screen.getByText('Example College')).toBeTruthy()
  await u.click(screen.getByText('Save Draft'))
  expect(query.eq).toHaveBeenCalledWith('user_id', 'test')
  expect(query.update).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'test', status: 'draft' }))
  expect(screen.getByRole('status').textContent).toContain('Could not save')
  expect(addNotification).not.toHaveBeenCalled()
})

it('filters the public calendar without requesting an account', async () => {
  const u = open('/')
  await u.click(screen.getByRole('button', { name: 'SAT' }))
  expect(screen.getAllByText('SAT registration')).toHaveLength(satDates.length)
  expect(screen.queryByText('Reach Oxford Scholarship')).toBeNull()
  await u.click(screen.getByRole('button', { name: 'Scholarships' }))
  expect(screen.getByText('Reach Oxford Scholarship')).toBeTruthy()
  expect(screen.queryByText('SAT registration')).toBeNull()
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('restores a filtered search from the article and resets it', async () => {
  const u = userEvent.setup()
  render(<MemoryRouter initialEntries={['/blog?q=Yale&topic=Controversial']}>
    <Routes>
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
    </Routes>
  </MemoryRouter>)
  await u.click(screen.getByText('Is using AI on a college essay cheating?'))
  await u.click(screen.getByText('Back to results'))
  expect(screen.getByDisplayValue('Yale')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Controversial' }).getAttribute('aria-pressed')).toBe('true')
  await u.click(screen.getByText('Reset filters'))
  expect(screen.getByText('Featured debates')).toBeTruthy()
})

it('closes mobile navigation with Escape and restores keyboard focus', async () => {
  const u = open('/')
  const trigger = screen.getByRole('button', { name: 'Open menu' })
  await u.click(trigger)
  expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeTruthy()
  await u.keyboard('{Escape}')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger)
})

it('reports the notification panel state and closes it with Escape', async () => {
  const u = userEvent.setup()
  render(<NotificationBell notifications={[]} unreadCount={0} onMarkAsRead={vi.fn()} onMarkAllAsRead={vi.fn()} />)
  const trigger = screen.getByLabelText('Notifications')
  await u.click(trigger)
  expect(screen.getByText('No notifications yet')).toBeTruthy()
  await u.keyboard('{Escape}')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

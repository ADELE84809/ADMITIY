import type { Scholarship } from '../lib/supabase'

export const reviewed = '2026-12-26'
export const satSource = 'https://satsuite.collegeboard.org/sat/dates-deadlines'
export const satDates = [
  { test: '2027-03-06', register: '2027-02-19', late: '2027-02-23' },
  { test: '2027-05-01', register: '2027-04-16', late: '2027-04-20' },
  { test: '2027-06-05', register: '2027-05-21', late: '2027-05-25' },
]
export function displayDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
}

export const awards: Scholarship[] = [
  {
    id: 'reach-oxford-2027', name: 'Reach Oxford Scholarship', provider: 'University of Oxford',
    amount: 'Course fees, living grant and annual return airfare', deadline: '2027-01-26',
    category: 'Need-based', level: 'University-specific', posted_date: reviewed, is_new: false,
    eligibility: 'New undergraduate offer holders from eligible countries including India. Medicine is excluded.',
    description: 'For students facing serious barriers to studying in their own country. Oxford expects to publish application instructions in January 2027.',
    requirements: ['Oxford offer', 'Financial need and strong academic record', 'Community commitment and plans to return home'],
    website_url: 'https://www.ox.ac.uk/admissions/undergraduate/fees-and-funding/oxford-bursaries-and-scholarships/reach-oxford',
  },
  {
    id: 'think-big-2027', name: 'Think Big Scholarships', provider: 'University of Bristol',
    amount: 'Tuition contribution varies by award', deadline: '2027-03-19',
    category: 'International', level: 'University-specific', posted_date: reviewed, is_new: false,
    eligibility: 'Overseas fee status and an application to an eligible September 2027 course.',
    description: 'Funding for eligible undergraduate and postgraduate programmes. Applications close at 1 pm UK time. An admission offer is not required to apply.',
    requirements: ['Apply for the course first', 'Check your programme against the exclusions', 'Complete the international scholarship application'],
    website_url: 'https://www.bristol.ac.uk/students/support/finances/scholarships/think-big-scholarships/',
  },
  {
    id: 'ucl-global-2027', name: 'UCL Global Undergraduate Scholarship', provider: 'University College London',
    amount: 'Full tuition, with living support for some awards', deadline: '2027-04-26',
    category: 'Need-based', level: 'University-specific', posted_date: reviewed, is_new: false,
    eligibility: 'Low-income international applicants to full-time undergraduate courses with confirmed overseas fee status.',
    description: 'Up to two tuition awards are reserved for students from India. Applications are expected in January and close at 5 pm BST.',
    requirements: ['Apply for admission first', 'Confirm overseas fee status', 'Prepare evidence of financial need'],
    website_url: 'https://www.ucl.ac.uk/scholarships/UCL-global-undergraduate-scholarship',
  },
]

// Only classify unambiguous dates. Never guess the year of a recurring or rolling deadline.
export function deadlineState(value?: string | null, now = new Date()) {
  const raw = value?.trim() ?? ''
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  if (!iso && !/^(?:[a-z]+ \d{1,2},? |\d{1,2} [a-z]+ )20\d\d$/i.test(raw)) return 'Check dates'
  const date = new Date(iso ? raw : raw + ' UTC')
  if (!Number.isFinite(date.getTime()) || (iso && date.toISOString().slice(0, 10) !== raw)) return 'Check dates'
  // Keep day-only deadlines visible through the last local day on Earth.
  if (date.getTime() + 36 * 3600000 <= now.getTime()) return 'Past deadline'
  return 'Check closing time'
}

export function mergeAwards(rows: Scholarship[]) {
  const normalize = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  return [...awards, ...rows.filter(row => !awards.some(a =>
    row.website_url?.replace(/\/$/, '') === a.website_url.replace(/\/$/, '') ||
    (normalize(a.name) === normalize(row.name) && normalize(a.provider) === normalize(row.provider))
  ))]
}

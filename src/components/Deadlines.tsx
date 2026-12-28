import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { awards, deadlineState, displayDate, reviewed, satDates, satSource } from '../data/admissions'

const dates = [
  ...awards.map(a => ({ date: a.deadline, title: a.name, note: a.provider, url: a.website_url, group: 'Scholarships' })),
  ...satDates.map(d => ({ date: d.register, title: 'SAT registration', note: 'For the ' + displayDate(d.test) + ' exam', url: satSource, group: 'SAT' })),
].sort((a, b) => a.date.localeCompare(b.date))

export default function Deadlines() {
  const [filter, setFilter] = useState('All dates')
  const visible = dates.filter(d => filter === 'All dates' || d.group === filter)
  return <section id="deadlines" className="bg-neutral-50 border-y border-neutral-200">
    <div className="public-width py-12 md:py-20 grid lg:grid-cols-[2fr_3fr] gap-8">
      <div>
        <p className="kicker text-primary-700">2027 calendar</p>
        <h2 className="section-heading">Dates to remember</h2>
        <p className="max-w-sm leading-7 text-neutral-600 mt-3">Check registration and funding deadlines. Open each provider’s page for local closing times and eligibility.</p>
        <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Filter deadlines">
          {['All dates', 'SAT', 'Scholarships'].map(f => <button key={f} className="topic" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
        </div>
        <p className="mt-4 text-xs text-neutral-600">Reviewed {displayDate(reviewed)}</p>
      </div>
      <ul className="divide-y divide-neutral-200 border-y" aria-live="polite">
        {visible.map(d => <li key={d.date}>
          <a href={d.url} className="group flex items-center gap-3 sm:gap-5 py-4 hover:text-primary-700">
            <time dateTime={d.date} className="shrink-0 text-center min-w-12 text-primary-700">
              <span className="block font-bold text-xl">{d.date.slice(-2)}</span>
              <span className="block uppercase text-xs font-semibold tracking-wider">{displayDate(d.date).split(' ')[1]}</span>
            </time>
            <span className="flex-1 border-l pl-3 sm:pl-5">
              <strong className="font-semibold">{d.title}</strong>
              <span className="block text-sm text-neutral-600 mt-1">{d.note}{deadlineState(d.date) === 'Past deadline' && ' · Past deadline'}</span>
            </span>
            <ArrowUpRight aria-hidden size={20} className="shrink-0 text-primary-700" />
          </a>
        </li>)}
      </ul>
    </div>
  </section>
}

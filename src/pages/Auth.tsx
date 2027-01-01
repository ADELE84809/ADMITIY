import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BookOpen, Building2, FilePenLine, Map, Wallet } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import AccountDialog, { type Mode } from '../components/AccountDialog'
import PublicHeader from '../components/PublicHeader'
import Deadlines from '../components/Deadlines'
import { guides } from '../data/guides'

const studyPaths: [string, [string,string][]][] = [
  ['School', [['Choosing subjects after boards','how-to-choose-school-subjects'],['Olympiad medal or project?','olympiad-medal-or-independent-project'],['Common App activities','common-app-activities-examples']]],
  ['Undergraduate', [['CUET UG subject selection','cuet-ug-subject-selection'],['Should you repeat JEE Main?','jee-main-drop-year-decision'],['NEET UG counselling','neet-ug-counselling-checklist']]],
  ['Postgraduate', [['CUET PG paper codes','cuet-pg-paper-codes'],['MBA or MTech?','mba-or-mtech-after-engineering'],['PhD research proposals','phd-research-proposal']]],
  ['Study abroad', [['UK personal statements','ucas-personal-statement-questions'],['US graduate funding','us-graduate-assistantship-offers'],['Erasmus Mundus scholarships','erasmus-mundus-joint-masters-scholarships']]],
]

const tools = [
  { title: 'Explore colleges', icon: Building2, path: '/universities', text: 'Search by city and country, then save a shortlist.', color: 'bg-primary-50 text-primary-700' },
  { title: 'Find scholarships', icon: Wallet, path: '/scholarships', text: 'Explore 300+ awards by field and eligibility.', color: 'bg-emerald-50 text-emerald-700' },
  { title: 'Build a roadmap', icon: Map, path: '/roadmaps', text: 'Turn your goals into a checklist for your school year.', color: 'bg-violet-50 text-violet-700' },
  { title: 'Practise applying', icon: FilePenLine, path: '/simulator', text: 'Try a practice application and save your draft.', color: 'bg-amber-50 text-amber-800' },
]

export default function Auth() {
  const { user, recovering, finishRecovery } = useAuth()
  const { pathname, hash, search } = useLocation()
  const navigate = useNavigate()
  const invalidLink = /(?:#|\?|&)error=/.test(hash + search) || (pathname === '/reset-password' && !user)
  const mode: Mode | null = recovering || (user && pathname === '/reset-password') ? 'update'
    : pathname === '/reset-password' ? 'forgot'
    : pathname === '/signup' ? 'signup'
    : invalidLink || pathname !== '/' ? 'signin' : null

  function closeAuth() {
    finishRecovery()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-white">
      <PublicHeader />
      <main id="content">
        <section className="relative isolate bg-[#0a2140] text-white landing-plan">
          <img className="absolute inset-0 -z-20 size-full object-cover object-[62%_45%]" alt=""
            src="https://images.pexels.com/photos/19554793/pexels-photo-19554793.jpeg?auto=compress&cs=tinysrgb&w=1920"
            srcSet={[800, 1280, 1920].map(w => 'https://images.pexels.com/photos/19554793/pexels-photo-19554793.jpeg?auto=compress&cs=tinysrgb&w=' + w + ' ' + w + 'w').join(', ')}
            sizes="100vw" />
          <div className="campus-shade absolute inset-0 -z-10" />
          <div className="public-width py-14 sm:py-20 lg:py-28">
            <p className="kicker flex items-center gap-3 text-blue-100"><span className="w-8 h-0.5 bg-blue-200" />College admissions planner</p>
            <h1 className="font-serif text-[clamp(2.55rem,5.7vw,5.4rem)] leading-[1.1] tracking-[-0.045em] mt-6">
              Your college plan,<br /><em className="text-[#bfdeff]">step by step.</em>
            </h1>
            <p className="max-w-[31rem] text-base sm:text-lg leading-relaxed sm:leading-relaxed mt-6 text-slate-100">
              Explore 3,000+ institutions across 10 countries, compare funding and practise your application before the deadline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-primary inline-flex gap-3 items-center justify-center min-h-12 max-[420px]:w-full">
                Get started <ArrowRight size={18} />
              </Link>
              <Link to="/blog" className="inline-flex gap-2 items-center justify-center rounded-lg border border-white/60 bg-white/10 px-5 min-h-12 hover:bg-white/20 font-medium max-[420px]:w-full">
                <BookOpen size={18} /> Read free guides
              </Link>
            </div>
          </div>
        </section>
        <section className="public-width py-10 lg:py-14" id="features">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="section-heading">Where would you like to start?</h2>
            <span className="text-sm text-neutral-600">Browse freely or sign in to save your work</span>
          </div>
          <nav aria-label="Public directories" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-primary-700 mb-6">
            <a href="/colleges">University directory</a>
            <a href="/funding">Scholarship directory</a>
            <a href="/research-projects">Research projects</a>
            <a href="/activities">Extracurricular ideas</a>
            <Link to="/hackathons">Hackathon listings</Link>
          </nav>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tools.map(({ title, icon: Icon, text, path, color }) => (
              <Link to={path} key={path} className="card-hover p-5 group hover:border-primary-300">
                <div className="flex items-center justify-between mb-4">
                  <span className={'p-2.5 rounded-xl ' + color}><Icon size={23} /></span>
                  <ArrowUpRight size={19} className="text-neutral-500 group-hover:text-primary-700" />
                </div>
                <h3 className="font-semibold text-lg tracking-tight group-hover:text-primary-700">{title}</h3>
                <p className="text-sm leading-6 mt-1 text-neutral-600">{text}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="bg-slate-50 border-y border-slate-200" aria-labelledby="study-paths" id="study-guides">
          <div className="public-width py-10 md:py-14">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="section-heading" id="study-paths">What are you planning next?</h2>
              <a className="inline-flex items-center gap-2 font-medium text-primary-700 hover:underline" href="/university-comparison.csv" download>
                Download the university comparison sheet <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
              {studyPaths.map(([label, links]) => (
                <div key={label} className="border-t border-slate-300 pt-4">
                  <h3 className="font-serif text-2xl mb-3">{label}</h3>
                  {links.map(([title, slug]) => (
                    <Link key={slug} className="flex items-center justify-between gap-2 text-sm py-3 text-primary-800 hover:underline" to={'/blog/' + slug}>
                      {title}<ArrowRight size={15} className="shrink-0" aria-hidden />
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
        <Deadlines />
        <section className="public-width py-12 md:py-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
            <h2 className="section-heading">Decisions worth debating</h2>
            <Link className="inline-flex items-center gap-2 text-primary-700 font-medium hover:underline" to="/blog">All articles <ArrowRight size={16}/></Link>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {guides.filter(p => p.featured).map(p => (
              <Link key={p.slug} to={'/blog/' + p.slug} className="group border-t-2 border-primary-200 pt-5 hover:border-primary-700">
                <h3 className="text-xl font-semibold tracking-tight group-hover:text-primary-700">{p.title}</h3>
                <p className="text-neutral-600 mt-2 leading-7">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <footer className="bg-neutral-900 text-white py-9">
        <div className="public-width flex flex-wrap items-center gap-6 justify-between">
          <div><strong className="text-xl">Admitiy</strong>
            <p className="text-sm text-neutral-300 mt-2">Confirm fees and application requirements with each university.</p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-medium">
            <a href="#deadlines">Deadlines</a><Link to="/hackathons/list">List a hackathon</Link><a href="/reading/olympiads">Olympiads</a><Link to="/blog">Student guides</Link><Link to="/sitemap">Site map</Link><Link to="/signin">Sign in</Link>
          </div>
        </div>
      </footer>
      {mode && <AccountDialog key={mode} initial={mode} invalidLink={invalidLink} onClose={closeAuth} />}
    </div>
  )
}

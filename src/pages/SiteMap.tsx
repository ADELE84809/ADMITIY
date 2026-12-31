import { Link } from 'react-router-dom'
import { ArrowUpRight, CodeXml, GraduationCap, BookOpen, MessageSquare, type LucideIcon } from 'lucide-react'
import PublicHeader from '../components/PublicHeader'
import { BLOG_POSTS } from '../data/blogPosts'

type Entry = [path: string, title: string]
const events: Entry[] = [
  ['/hackathons', 'Student hackathon listings'],
  ['/hackathons/list', 'List a hackathon'],
  ['/hackathons/vibex-codes-26', 'VibeX Codes ’26 recap and awards'],
  ['/hackathons/vibex-codes-26#claim', 'Get your participation certificate'],
]
const directories: Entry[] = [
  ['/reading/olympiads','Olympiad registration, results and practice'],
  ['/reading/universities','University majors and admissions data'],
  ['/reading/admissions','College application writing workshops'],
  ['/reading/scholarships','Scholarship comparisons'],
  ['/reading/hackathons','Hackathon projects and demonstrations'],
  ['/colleges', 'University directory'],
  ['/funding', 'Scholarship directory'],
  ['/research-projects', 'Research projects'],
  ['/activities', 'Extracurricular ideas'],
]
const account: Entry[] = [
  ['/signin', 'Sign in'],
  ['/signup', 'Create an account'],
  ['/reset-password', 'Reset password'],
  ['/universities', 'University search'],
  ['/scholarships', 'Scholarships'],
  ['/roadmaps', 'Roadmaps'],
  ['/simulator', 'Application simulator'],
  ['/sat-prep', 'SAT preparation'],
  ['/extracurriculars', 'Extracurriculars'],
  ['/research', 'Research opportunities'],
  ['/profile-scorer', 'Profile scorer'],
]
const plugin: Entry[] = [
  ['/chatgpt', 'Admitiy for ChatGPT'],
  ['/chatgpt/support', 'Support'],
  ['/chatgpt/privacy', 'Privacy policy'],
  ['/chatgpt/terms', 'Terms of service'],
]
const topics = [...new Set(BLOG_POSTS.map((p) => p.category))]

function Group({ title, icon: Icon, links }: { title: string; icon: LucideIcon; links: Entry[] }) {
  return (
    <section className="border-t border-slate-200 pt-6 break-words">
      <h2 className="flex items-center gap-3 font-semibold tracking-tight text-xl mb-3">
        <Icon className="text-primary-700 shrink-0" aria-hidden size={21} />
        {title}
      </h2>
      <ul>
        {links.map(([path, label]) => {
          const style =
            'group flex gap-4 items-start justify-between py-3 text-slate-700 hover:text-primary-700 hover:underline underline-offset-4'
          const content = (
            <>
              {label}
              <ArrowUpRight
                className="shrink-0 text-slate-400 mt-1 group-hover:text-primary-700"
                size={16}
                aria-hidden
              />
            </>
          )
          return (
            <li key={path}>
              {path.startsWith('/chatgpt') || links === directories ? (
                <a className={style} href={path}>
                  {content}
                </a>
              ) : (
                <Link className={style} to={path}>
                  {content}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function SiteMap({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader signedIn={signedIn} />
      <main id="content" className="public-width py-10 sm:py-16">
        <p className="kicker text-primary-700">Admitiy</p>
        <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mt-2">Site map</h1>
        <p className="text-slate-600 mt-4 mb-10">
          Find a hackathon, read an admissions guide or open a planning tool.
        </p>
        <div className="grid lg:grid-cols-[1fr_1.7fr] gap-10 lg:gap-24">
          <div className="space-y-9">
            <Group title="Public directories" icon={GraduationCap} links={directories} />
            <Group title="Hackathons" icon={CodeXml} links={events} />
            <Group
              title="Student tools and account"
              icon={GraduationCap}
              links={signedIn ? [['/', 'Dashboard'], ...account.slice(3)] : account}
            />
            {!signedIn && (
              <p className="text-sm text-slate-600">Sign in to use the planning tools and see your saved work.</p>
            )}
            <Group title="ChatGPT and support" icon={MessageSquare} links={plugin} />
          </div>
          <div className="space-y-9">
            <Group
              title="Explore Admitiy"
              icon={GraduationCap}
              links={[
                ['/', signedIn ? 'Dashboard' : 'Home'],
                ['/blog', 'All admissions articles'],
              ]}
            />
            {topics.map((topic) => (
              <Group
                key={topic}
                title={topic === 'Controversial' ? 'Debates' : topic === 'Abroad' ? 'Studying abroad' : topic}
                icon={BookOpen}
                links={BLOG_POSTS.filter((p) => p.category === topic).map((p) => ['/blog/' + p.slug, p.title])}
              />
            ))}
          </div>
        </div>
        <a className="inline-block mt-12 text-sm underline text-primary-700" href="/sitemap.xml">
          XML sitemap
        </a>
      </main>
    </div>
  )
}

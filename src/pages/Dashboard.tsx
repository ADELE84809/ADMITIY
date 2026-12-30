import {track,ids} from '../lib/progress'
import { useState, useEffect, useCallback } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  Flame, Trophy, Star, Target, TrendingUp, Award, Zap,
  Building2, FileText, Map, BookOpen, DollarSign, Microscope,
  Footprints, Compass, GraduationCap, ClipboardCheck, Map as MapIcon,
  Sparkles,
} from 'lucide-react'
import {
  supabase, getLevel, getXpForNextLevel, getXpProgress,
  XP_PER_LEVEL, BADGES, type UserProgress,
} from '../lib/supabase'
import AiInsight from '../components/AiInsight'

type OutletContext = { addNotification: (title: string, message: string, type?: string, link?: string) => void; userId: string }

const quickLinks = [
  { path: '/universities', label: 'Explore Universities', icon: Building2, color: 'bg-primary-500' },
  { path: '/simulator', label: 'Practice Application', icon: FileText, color: 'bg-secondary-500' },
  { path: '/roadmaps', label: 'Build a Roadmap', icon: Map, color: 'bg-accent-500' },
  { path: '/sat-prep', label: 'SAT Prep Hub', icon: BookOpen, color: 'bg-error-500' },
  { path: '/scholarships', label: 'Find Scholarships', icon: DollarSign, color: 'bg-success-600' },
  { path: '/research', label: 'Research Programs', icon: Microscope, color: 'bg-primary-700' },
]

const badgeIconMap: Record<string, React.ElementType> = {
  Footprints, Compass, GraduationCap, ClipboardCheck, Flame, Trophy,
  Target, DollarSign, Microscope, MapIcon,
}

export default function Dashboard() {
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const { userId } = useOutletContext<OutletContext>()

  const loadProgress = useCallback(async () => {
    const data=await track(userId,{kind:'visit'})
    setProgress(data||null)
    setLoading(false)
  }, [userId])

  useEffect(() => {
    loadProgress()
  }, [loadProgress])

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="shimmer-bg h-32 rounded-xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[1, 2, 3].map(i => <div key={i} className="shimmer-bg h-28 rounded-xl" />)}
        </div>
        <div className="shimmer-bg h-64 rounded-xl" />
      </div>
    )
  }

  const savedCount=ids('admitiy:list:'+userId).length
  const awardsSaved=ids('admitiy:funding:'+userId).length
  const xp = progress?.xp || 0
  const level = getLevel(xp)
  const xpProgress = getXpProgress(xp)
  const nextLevelXp = getXpForNextLevel(xp)
  const earnedBadges = (progress?.badges || []) as string[]

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {!progress && <p role="alert" className="mb-4 text-sm text-amber-800">Progress is unavailable. Totals below are placeholders. <button className="underline" onClick={loadProgress}>Retry</button></p>}
      <section className="study-hero mb-6">
        <div><p className="kicker text-blue-200">Your admissions plan</p>
        <h1 className="font-serif text-4xl sm:text-5xl mt-3 tracking-tight">{xp ? 'Keep the momentum.' : 'Plan your first step.'}</h1>
        <p className="text-blue-100 mt-3 text-sm">{earnedBadges.length} of {BADGES.length} badges · {nextLevelXp-xp} XP to level {level+1}</p></div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={earnedBadges.includes('first_steps')?'/universities':'/roadmaps'} className="btn-secondary text-sm">{earnedBadges.includes('first_steps')?'Explore universities':'Build a roadmap'}</Link>
          <Link to="/simulator" className="rounded-lg border border-white/40 px-5 py-2.5 text-sm">Practice application</Link>
        </div>
      </section>
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {/* XP & Level */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-accent-100 flex items-center justify-center">
              <Zap className="w-5 h-5 text-accent-600" />
            </div>
            <span className="text-2xl font-bold text-neutral-900">Lv {level}</span>
          </div>
          <p className="text-xs text-neutral-500 mb-2">{xp} / {nextLevelXp} XP</p>
          <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full gradient-primary rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>

        {/* Streak */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-error-100 flex items-center justify-center">
              <Flame className="w-5 h-5 text-error-500" />
            </div>
            <span className="text-2xl font-bold text-neutral-900">{progress?.streak_days || 0}</span>
          </div>
          <p className="text-xs text-neutral-500">Day streak</p>
          <p className="text-xs text-neutral-400 mt-1">Visit on consecutive days</p>
        </div>

        {/* Tasks Completed */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-success-100 flex items-center justify-center">
              <CheckMark />
            </div>
            <span className="text-2xl font-bold text-neutral-900">{progress?.completed_tasks || 0}</span>
          </div>
          <p className="text-xs text-neutral-500">Tasks completed</p>
          <p className="text-xs text-neutral-400 mt-1"><Link to="/roadmaps" className="text-primary-700">Review roadmap →</Link></p>
        </div>

        {/* Universities Explored */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary-600" />
            </div>
            <span className="text-2xl font-bold text-neutral-900">{progress?.universities_explored || 0}</span>
          </div>
          <p className="text-xs text-neutral-500">Universities explored</p>
          <p className="text-xs text-neutral-400 mt-1"><Link to="/universities?saved=1" className="text-primary-700">{savedCount} saved here →</Link></p>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 mb-6">
        <Link to="/scholarships?saved=1" className="text-primary-700">{awardsSaved} scholarships saved here →</Link>
        <span>{progress?.simulations_completed||0} practice applications completed</span>
      </div>
      {/* AI Personalized Feed */}
      <div className="mb-6">
        <AiInsight type="profile_analysis" title="Your Personalized AI Insights" />
      </div>

      {/* Quick actions */}
      <div className="mb-6">
        <h2 className="section-title mb-4">Quick actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {quickLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className="card-hover p-4 flex flex-col items-center text-center group"
            >
              <div className={`w-12 h-12 rounded-xl ${link.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
                <link.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-neutral-700 leading-tight">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-accent-500" />
          <h2 className="section-title">Badges & Achievements</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          {BADGES.map(badge => {
            const earned = earnedBadges.includes(badge.id)
            const Icon = badgeIconMap[badge.icon] || Award
            return (
              <div
                key={badge.id}
                className={`card p-3 flex flex-col items-center text-center transition-all duration-300 ${earned ? 'border-accent-300 bg-accent-50' : 'bg-white'}`}
                title={badge.description}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${earned ? 'bg-accent-500' : 'bg-neutral-200'}`}>
                  <Icon className={`w-5 h-5 ${earned ? 'text-white' : 'text-neutral-400'}`} />
                </div>
                <p className={`text-xs font-semibold leading-tight ${earned ? 'text-accent-700' : 'text-neutral-500'}`}>
                  {badge.name} · {badge.xp} XP
                </p>
                {!earned && <p className="text-xs text-neutral-600 mt-0.5 leading-tight">{badge.description}</p>}
              </div>
            )
          })}
        </div>
      </div>

      <p className="planning-note">Confirm deadlines and fees with each institution before applying.</p>
    </div>
  )
}

function CheckMark() {
  return (
    <svg className="w-5 h-5 text-success-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

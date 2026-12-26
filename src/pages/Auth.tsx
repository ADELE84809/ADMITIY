import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import AccountDialog, { type Mode } from '../components/AccountDialog'
import { guides } from '../data/guides'
import {
  GraduationCap, Mail, Lock, Loader2, ArrowRight, CheckCircle2,
  Building2, FileText, BookOpen, Map, Trophy, DollarSign, Microscope,
  BarChart3, Sparkles, Menu, X, Zap, Target, ChevronRight,
  ShieldCheck, Flame, Award, TrendingUp, ArrowUpRight,
} from 'lucide-react'

const HERO_IMAGES = [
  { url: 'https://images.pexels.com/photos/30719244/pexels-photo-30719244.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1', name: 'Princeton University' },
  { url: 'https://images.pexels.com/photos/39110295/pexels-photo-39110295.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1', name: 'Historic Campus' },
  { url: 'https://images.pexels.com/photos/234281/pexels-photo-234281.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1', name: 'Gothic Revival Hall' },
  { url: 'https://images.pexels.com/photos/19554793/pexels-photo-19554793.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1', name: 'Autumn Quad' },
  { url: 'https://images.pexels.com/photos/31156622/pexels-photo-31156622.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1', name: 'Classic Campus' },
]

const MARQUEE_UNIS = [
  { name: 'Princeton University', img: 'https://images.pexels.com/photos/30719244/pexels-photo-30719244.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Historic Hall', img: 'https://images.pexels.com/photos/39110295/pexels-photo-39110295.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Gothic Library', img: 'https://images.pexels.com/photos/234281/pexels-photo-234281.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Autumn Quad', img: 'https://images.pexels.com/photos/19554793/pexels-photo-19554793.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Marquette U', img: 'https://images.pexels.com/photos/31156622/pexels-photo-31156622.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Red Brick Hall', img: 'https://images.pexels.com/photos/35314982/pexels-photo-35314982.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Kansas State', img: 'https://images.pexels.com/photos/396304/pexels-photo-396304.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
  { name: 'Jönköping U', img: 'https://images.pexels.com/photos/39077560/pexels-photo-39077560.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&dpr=1' },
]

export default function Auth() {
  const { user, recovering, finishRecovery } = useAuth()
  const { pathname, hash, search } = useLocation()
  const navigate = useNavigate()
  const invalidLink = /(?:#|\?|&)error=/.test(hash + search) || (pathname === '/reset-password' && !user)
  const routeMode: Mode | null = recovering || (user && pathname === '/reset-password') ? 'update'
    : pathname === '/reset-password' ? 'forgot'
    : pathname === '/signup' ? 'signup'
    : invalidLink || pathname !== '/' ? 'signin' : null
  const [manualMode, setManualMode] = useState<Mode | null>(null)
  const mode = manualMode || routeMode
  const [mobileMenu, setMobileMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function openAuth(next: Mode) {
    setManualMode(next)
    setMobileMenu(false)
  }

  function closeAuth() {
    setManualMode(null)
    finishRecovery()
    if (pathname !== '/' || invalidLink) navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ===== NAV BAR ===== */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl border-b border-neutral-100 shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-sm shadow-primary-500/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className={`text-xl font-bold tracking-tight transition-colors ${scrolled ? 'text-neutral-900' : 'text-white'}`}>Admitiy</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            <a href="#features" className={`px-4 py-2 text-sm font-medium transition-colors ${scrolled ? 'text-neutral-600 hover:text-primary-700' : 'text-white/80 hover:text-white'}`}>Features</a>
            <a href="#how" className={`px-4 py-2 text-sm font-medium transition-colors ${scrolled ? 'text-neutral-600 hover:text-primary-700' : 'text-white/80 hover:text-white'}`}>How it Works</a>
            <Link to="/blog" className={`px-4 py-2 text-sm font-medium transition-colors ${scrolled ? 'text-neutral-600 hover:text-primary-700' : 'text-white/80 hover:text-white'}`}>Blog</Link>
            <a href="#stats" className={`px-4 py-2 text-sm font-medium transition-colors ${scrolled ? 'text-neutral-600 hover:text-primary-700' : 'text-white/80 hover:text-white'}`}>Planning tools</a>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <button onClick={() => openAuth('signin')} className={`px-4 py-2 text-sm font-medium transition-colors ${scrolled ? 'text-neutral-700 hover:text-primary-700' : 'text-white/80 hover:text-white'}`}>Sign In</button>
            <button onClick={() => openAuth('signup')} className="px-5 py-2 text-sm font-medium text-white gradient-primary rounded-lg hover:opacity-90 transition-all active:scale-95 shadow-sm shadow-primary-500/20">
              Get Started Free
            </button>
          </div>
          <button aria-label="Open menu" onClick={() => setMobileMenu(true)} className={`md:hidden p-2 rounded-lg ${scrolled ? 'text-neutral-700' : 'text-white'}`}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden fixed inset-0 z-50 bg-white animate-fade-in">
          <div className="flex items-center justify-between px-4 h-16 border-b border-neutral-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-neutral-900">Admitiy</span>
            </div>
            <button aria-label="Close menu" onClick={() => setMobileMenu(false)} className="p-2 rounded-lg hover:bg-neutral-100">
              <X className="w-5 h-5 text-neutral-700" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block py-3 text-lg font-medium text-neutral-700">Features</a>
            <a href="#how" onClick={() => setMobileMenu(false)} className="block py-3 text-lg font-medium text-neutral-700">How it Works</a>
            <Link to="/blog" onClick={() => setMobileMenu(false)} className="block py-3 text-lg font-medium text-neutral-700">Blog</Link>
            <a href="#stats" onClick={() => setMobileMenu(false)} className="block py-3 text-lg font-medium text-neutral-700">Planning tools</a>
            <div className="pt-4 space-y-3">
              <button onClick={() => openAuth('signin')} className="w-full py-3 text-sm font-medium text-neutral-700 border border-neutral-200 rounded-lg">Sign In</button>
              <button onClick={() => openAuth('signup')} className="w-full py-3 text-sm font-medium text-white gradient-primary rounded-lg">Get Started Free</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== HERO WITH SLIDING UNIVERSITY IMAGES ===== */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Crossfading university image slideshow */}
        <div className="absolute inset-0 z-0">
          {HERO_IMAGES.map((img, i) => (
            <div
              key={i}
              className="hero-slide animate-ken-burns"
              style={{
                backgroundImage: `url(${img.url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                animationDelay: `${i * 4.8}s, ${i * 5}s`,
              }}
            />
          ))}
          {/* Dark overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/75 via-neutral-900/65 to-neutral-950/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/50 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full mb-6 animate-slide-up">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span className="text-xs font-medium text-white">Your all-in-one college admissions companion</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-6 hero-text-shadow animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Get into your{' '}
              <span className="text-sky-200">dream school</span>
              {' '}with confidence
            </h1>

            <p className="text-lg sm:text-xl text-white/80 leading-relaxed mb-8 max-w-2xl font-light hero-text-shadow animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Compare colleges, check scholarship deadlines and practise your application.
              Build a plan around your interests, budget and exam dates.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <button onClick={() => openAuth('signup')} className="px-7 py-4 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-2xl shadow-primary-600/30 text-base">
                Start Free Today <ArrowRight className="w-5 h-5" />
              </button>
              <a href="#features" className="px-7 py-4 bg-white/10 backdrop-blur-md text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all flex items-center justify-center gap-2 text-base">
                Explore Features <ChevronRight className="w-5 h-5" />
              </a>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-10 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              {[
                { icon: ShieldCheck, text: 'No credit card required' },
                { icon: CheckCircle2, text: 'Free to start' },
                { icon: Zap, text: 'Self-paced planning' },
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <t.icon className="w-4 h-4 text-white/70" />
                  <span className="text-xs text-white/70 font-medium">{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-breathe">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5">
            <div className="w-1 h-2 bg-white/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* ===== UNIVERSITY MARQUEE ===== */}
      <section className="py-10 bg-neutral-900 overflow-hidden relative">
        <div className="text-center mb-6 px-4">
          <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">Explore campuses from top universities</span>
        </div>
        <div className="relative">
          {/* Edge fades */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-neutral-900 to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-neutral-900 to-transparent z-10" />
          {/* Sliding row */}
          <div className="flex gap-4 animate-marquee-left w-max">
            {[...MARQUEE_UNIS, ...MARQUEE_UNIS].map((u, i) => (
              <div key={i} className="relative w-64 h-36 rounded-xl overflow-hidden flex-shrink-0 group">
                <img loading="lazy" src={u.img} alt={u.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white truncate">{u.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors flex-shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS BAR ===== */}
      <section id="stats" className="bg-neutral-900 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-900 via-primary-950/20 to-neutral-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Building2, value: 'Explore', label: 'Compare universities' },
              { icon: DollarSign, value: 'Fund', label: 'Find scholarships' },
              { icon: Target, value: 'Prepare', label: 'Plan your SAT' },
              { icon: Zap, value: 'Practise', label: 'Simulate an application' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-xl bg-white/8 flex items-center justify-center mx-auto mb-3 border border-white/10">
                  <s.icon className="w-6 h-6 text-white/90" />
                </div>
                <p className="text-3xl font-bold text-white tracking-tight">{s.value}</p>
                <p className="text-sm text-neutral-400 mt-1 font-light">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="py-24 sm:py-32 bg-gradient-to-b from-white to-neutral-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Features</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight mt-3 mb-4">
              Everything you need for college admissions
            </h2>
            <p className="text-neutral-500 text-lg font-light">
              From exploring universities to practicing your application, Admitiy covers every step of your journey.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Building2, title: 'University Explorer', desc: 'Browse universities with detailed stats on acceptance rates, tuition, SAT/ACT ranges, and campus life.', color: 'bg-primary-500' },
              { icon: FileText, title: 'Application Simulator', desc: 'Practice the full Common App experience with a 9-step simulator — colleges, essays, activities, and more.', color: 'bg-secondary-500' },
              { icon: Map, title: 'Admissions Roadmaps', desc: 'Start with a grade-based template, add tasks and request AI suggestions for your next steps.', color: 'bg-accent-500' },
              { icon: BarChart3, title: 'Profile Scorer', desc: 'Evaluate your profile across 5 dimensions — academics, testing, activities, honors, and essays — with personalized tips.', color: 'bg-error-500' },
              { icon: BookOpen, title: 'SAT Prep Hub', desc: 'Check SAT dates, then explore practice tests and study guides by section.', color: 'bg-primary-700' },
              { icon: Trophy, title: 'Extracurricular Guide', desc: 'Discover meaningful extracurriculars that match your interests and learn how they impact your application.', color: 'bg-success-600' },
              { icon: DollarSign, title: 'Scholarship Finder', desc: 'Compare funding, check eligibility and follow official links to confirm each deadline.', color: 'bg-secondary-600' },
              { icon: Microscope, title: 'Research Programs', desc: 'Find summer research programs, internships, and opportunities that give you an edge in admissions.', color: 'bg-primary-600' },
              { icon: Zap, title: 'XP & Achievements', desc: 'Stay motivated with gamified progress — earn XP, unlock badges, and build streaks as you work toward your goals.', color: 'bg-accent-600' },
            ].map((f, i) => (
              <div
                key={i}
                className="group bg-white rounded-2xl border border-neutral-100 p-7 hover:shadow-xl hover:shadow-neutral-900/5 hover:border-neutral-200 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200 shadow-sm`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mb-2">{f.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed font-light">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how" className="py-24 sm:py-32 bg-gradient-to-b from-neutral-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight mt-3 mb-4">
              Your journey to college in 3 steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary-100 via-primary-300 to-primary-100" />
            {[
              { step: '01', icon: Building2, title: 'Explore & Discover', desc: 'Browse universities, find scholarships, and research programs that match your interests and goals.' },
              { step: '02', icon: Map, title: 'Plan & Track', desc: 'Build a personalized roadmap with starter templates, track tasks, and score your profile to find areas to improve.' },
              { step: '03', icon: CheckCircle2, title: 'Practise & Apply', desc: 'Use the Common App simulator to practice your application, then submit with confidence to your dream schools.' },
            ].map((s, i) => (
              <div key={i} className="relative text-center">
                <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-white border border-primary-100 shadow-lg shadow-neutral-900/5 mb-5">
                  <s.icon className="w-10 h-10 text-primary-600" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full gradient-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">{s.step}</div>
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mb-2">{s.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed max-w-xs mx-auto font-light">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GAMIFICATION PREVIEW ===== */}
      <section className="py-24 sm:py-32 bg-gradient-to-b from-white to-neutral-50/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Stay Motivated</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight mt-3 mb-4">
              Earn badges as you progress
            </h2>
            <p className="text-neutral-500 text-lg font-light max-w-xl mx-auto">
              Gamified progress keeps you on track. Earn XP, unlock achievements, and build streaks.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { icon: Sparkles, label: 'First Steps', color: 'bg-primary-500' },
              { icon: Building2, label: 'Explorer', color: 'bg-secondary-500' },
              { icon: GraduationCap, label: 'Scholar', color: 'bg-accent-500' },
              { icon: Award, label: 'Achiever', color: 'bg-error-500' },
              { icon: Flame, label: 'Streak Master', color: 'bg-success-600' },
              { icon: TrendingUp, label: 'Profile Pro', color: 'bg-primary-700' },
            ].map((b, i) => (
              <div key={i} className="flex flex-col items-center gap-2 animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
                <div className={`w-16 h-16 rounded-2xl ${b.color} flex items-center justify-center shadow-lg shadow-neutral-900/10`}>
                  <b.icon className="w-8 h-8 text-white" />
                </div>
                <span className="text-xs font-medium text-neutral-600">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-24 sm:py-32">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="gradient-hero rounded-3xl p-12 sm:p-16 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
                Start your college journey today
              </h2>
              <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto font-light">
                Join students using Admitiy to get into their dream schools. It's free to get started.
              </p>
              <button
                onClick={() => openAuth('signup')}
                className="px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-white/90 transition-all active:scale-95 inline-flex items-center gap-2 shadow-xl"
              >
                Create Your Free Account <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-white/40 text-xs mt-4">No credit card required. Start planning in minutes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== BLOG HIGHLIGHTS (SEO) ===== */}
      <section id="blog" className="py-24 sm:py-32 bg-gradient-to-b from-white to-neutral-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">From the Blog</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight mt-3 mb-4">
              Decisions worth debating
            </h2>
            <p className="text-neutral-500 text-lg font-light">
              Where does AI editing go too far? Is an SAT retake worth the cost? Read the policies behind the debate.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.slice(0, 3).map(p => (
              <Link key={p.slug} to={`/blog/${p.slug}`} className="group bg-white rounded-2xl border border-neutral-100 p-7 hover:shadow-xl hover:border-neutral-200 transition-all duration-300 hover:-translate-y-1">
                <span className={`badge ${p.category === 'Controversial' ? 'bg-error-100 text-error-700' : 'bg-primary-100 text-primary-700'} text-xs mb-3`}>{p.category}</span>
                <h3 className="text-lg font-bold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">{p.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed font-light">{p.excerpt}</p>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/blog" className="inline-flex items-center gap-2 px-7 py-3.5 bg-neutral-900 text-white font-semibold rounded-xl hover:bg-neutral-800 transition-all active:scale-95">
              Read all articles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-neutral-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Admitiy</span>
            </div>
            <p className="text-sm text-neutral-400 text-center max-w-md font-light">
              Admitiy is a planning tool for educational purposes only. Always verify information on official university websites before making decisions.
            </p>
            <div className="flex items-center gap-4 text-sm text-neutral-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how" className="hover:text-white transition-colors">How it Works</a>
              <button onClick={() => openAuth('signin')} className="hover:text-white transition-colors">Sign In</button>
            </div>
          </div>
        </div>
      </footer>

      {mode && <AccountDialog key={mode} initial={mode} invalidLink={invalidLink} onClose={closeAuth} />}
    </div>
  )
}

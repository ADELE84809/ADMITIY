import { owner } from './lib/owner'
import { useAccountSync, usePlan, track } from './lib/progress'
import { Outlet, NavLink as RouterNavLink } from 'react-router-dom'
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  CodeXml, GraduationCap, Home, Building2, FileText, BookOpen, Map,
  Trophy, DollarSign, Microscope, Menu, X, Search, LogOut, BarChart3,
} from 'lucide-react'
import { supabase, type Notification } from './lib/supabase'
import { useAuth } from './lib/AuthContext'
import NotificationBell from './components/NotificationBell'
import Usage from './components/Usage'

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/universities', label: 'Universities', icon: Building2 },
  { path: '/simulator', label: 'App Simulator', icon: FileText },
  { path: '/sat-prep', label: 'SAT Prep', icon: BookOpen },
  { path: '/roadmaps', label: 'Roadmaps', icon: Map },
  { path: '/extracurriculars', label: 'Extracurriculars', icon: Trophy },
  { path: '/scholarships', label: 'Scholarships', icon: DollarSign },
  { path: '/research', label: 'Research', icon: Microscope },
  { path: '/profile-scorer', label: 'Profile Scorer', icon: BarChart3 },
  { path: '/hackathons', label: 'Hackathons', icon: CodeXml },
  { path: '/blog', label: 'Admissions blog', icon: BookOpen },
]

export default function App() {
  const [award,setAward]=useState('')
  useEffect(()=>{
    let timer:number
    function show(e:Event){
      setAward((e as CustomEvent<string>).detail)
      clearTimeout(timer)
      timer=window.setTimeout(()=>setAward(''),4500)
    }
    window.addEventListener('admitiy:award',show)
    return ()=>{clearTimeout(timer);window.removeEventListener('admitiy:award',show)}
  },[])
  const drawer = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const close = () => { if (desktop.matches) drawer.current?.close() }
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const { user, signOut } = useAuth()
  const userId = user?.id || ''

  useAccountSync(userId)
  const {status} = usePlan(userId)
  const loadNotifications = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
    if (Array.isArray(data)) setNotifications(data)
  }, [userId])

  useEffect(() => {
    loadNotifications()
    const interval = setInterval(() => { if (!document.hidden && navigator.onLine) void loadNotifications() }, 90000)
    return () => clearInterval(interval)
  }, [loadNotifications])

  const addNotification = useCallback(async (title: string, message: string, type: string = 'info', link?: string) => {
    if (!userId) return
    const {data} = await supabase.from('notifications').insert({
      ...owner(userId),
      title,
      message,
      type,
      link,
    }).select().single()
    if(data)setNotifications(prev=>[data,...prev.filter(n=>n.id!==data.id)].slice(0,20))
  }, [userId])

  const markAsRead = useCallback(async (id: string) => {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id).eq('user_id', userId)
    if (error) return
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }, [userId])

  const markAllAsRead = useCallback(async () => {
    const unread = notifications.filter(n => !n.is_read)
    if (unread.length === 0) return
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).in('id', unread.map(n => n.id))
    if (error) return
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }, [notifications, userId])

  const unreadCount = notifications.filter(n => !n.is_read).length

  const [logoutError, setLogoutError] = useState(false)
  const handleSignOut = async () => {
    drawer.current?.close()
    setLogoutError(false)
    try { await signOut() } catch { setLogoutError(true) }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {award&&<div className="fixed z-50 bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white py-3 px-5 rounded-xl shadow-xl text-sm w-max max-w-[92vw]" role="status">{award}</div>}
      {logoutError && <p role="alert" className="fixed top-4 right-4 z-50 rounded-lg bg-white shadow p-4 text-error-700">Sign out failed. Check your connection and retry.</p>}
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 left-0 bg-white border-r border-neutral-200 z-30">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-neutral-200">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold text-neutral-900 tracking-tight">Admitiy</p>
            <p className="text-xs text-neutral-500">College Admissions Companion</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink key={item.path} {...item} />
          ))}
        </nav>

        {/* User info + sign out */}
        <div className="px-4 py-4 border-t border-neutral-200 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center shrink-0">
              <span className="text-white text-sm font-bold">
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-neutral-800 truncate">{user?.email || 'User'}</p>
              <p className="text-xs text-neutral-600">Signed in</p>
            </div>
            <button onClick={handleSignOut} className="p-3 rounded-lg text-neutral-600 hover:text-error-500 hover:bg-error-50 transition-all" title="Sign out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-neutral-200 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <p className="text-lg font-bold text-neutral-900">Admitiy</p>
        </div>
        <div className="flex items-center gap-3">
          <NotificationBell
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
          />
          <button aria-label="Open navigation" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors">
            <Menu className="w-5 h-5 text-neutral-700" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <dialog ref={drawer} aria-label="Student navigation" className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 bg-white backdrop:bg-black/40"
        onClick={e => { if (e.target === e.currentTarget) drawer.current?.close() }}>
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-200">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <p className="text-xl font-bold text-neutral-900">Admitiy</p>
              </div>
              <button aria-label="Close navigation" onClick={() => drawer.current?.close()} className="p-2 rounded-lg hover:bg-neutral-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map(item => (
                <NavLink key={item.path} {...item} onClick={() => drawer.current?.close()} />
              ))}
            </nav>
            <div className="px-4 py-4 border-t border-neutral-200 space-y-3">
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center shrink-0">
                  <span className="text-white text-sm font-bold">
                    {user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-neutral-800 truncate">{user?.email || 'User'}</p>
                  <p className="text-xs text-neutral-600">Signed in</p>
                </div>
                <button onClick={handleSignOut} className="p-3 rounded-lg text-neutral-600 hover:text-error-500 hover:bg-error-50 transition-all" title="Sign out">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
      </dialog>

      {/* Main Content */}
      <div className="min-w-0 flex-1 lg:ml-64 pt-16 lg:pt-0">
        {/* Desktop Top Bar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-white border-b border-neutral-200 sticky top-0 z-20">
          <form className="relative w-96" role="search" action="/universities">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              name="q" aria-label="Search universities" placeholder="Search universities and press Enter"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
            />
          </form>
          <div className="flex items-center gap-4">
            <NotificationBell
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkAsRead={markAsRead}
              onMarkAllAsRead={markAllAsRead}
            />
          </div>
        </header>

        <main className="min-h-screen">
          {status==='offline' && <div role="status" className="mx-4 mt-3 px-4 py-2 text-sm text-amber-900 rounded-xl bg-amber-50">Reconnecting to your account. <button className="underline" onClick={()=>void track(userId,{kind:'reconcile'})}>Retry now</button></div>}
          <Outlet context={{ addNotification, userId }} />
          <Usage id={userId} />
        </main>
      </div>
    </div>
  )
}

function NavLink({ path, label, icon: Icon, onClick }: { path: string; label: string; icon: React.ElementType; onClick?: () => void }) {
  return (
    <RouterNavLink
      to={path}
      onClick={onClick}
      className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}`}
    >
      <Icon className="w-5 h-5 shrink-0" />
      {label}
    </RouterNavLink>
  )
}

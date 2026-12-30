import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom'
import './index.css'
import { eventSignIn } from './lib/supabase'
import App from './App'
import { setSeo } from './lib/seo'
import Auth from './pages/Auth'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import { AuthProvider, useAuth } from './lib/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'
import NotFound from './pages/NotFound'

const Hackathons = React.lazy(() => import('./pages/Hackathons'))
const Dashboard = React.lazy(() => import('./pages/Dashboard'))
const Universities = React.lazy(() => import('./pages/Universities'))
const UniversityDetail = React.lazy(() => import('./pages/UniversityDetail'))
const ApplicationSimulator = React.lazy(() => import('./pages/ApplicationSimulator'))
const SatPrep = React.lazy(() => import('./pages/SatPrep'))
const Roadmaps = React.lazy(() => import('./pages/Roadmaps'))
const Extracurriculars = React.lazy(() => import('./pages/Extracurriculars'))
const Scholarships = React.lazy(() => import('./pages/Scholarships'))
const Research = React.lazy(() => import('./pages/Research'))
const ProfileScorer = React.lazy(() => import('./pages/ProfileScorer'))

function AuthGate() {
  const { user, loading, recovering } = useAuth()
  const { pathname, search } = useLocation()
  const returnTo = search === '?from=hackathons' ? '/hackathons#list' : '/'

  if (loading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || recovering || pathname === '/reset-password') {
    return <Auth />
  }

  return (
    <Routes>
      <Route path="/signup" element={<Navigate to={returnTo} replace />} />
      <Route path="/signin" element={<Navigate to={returnTo} replace />} />
      <Route path="/" element={<App key={user.id} />}>
        <Route index element={<Dashboard />} />
        <Route path="universities" element={<Universities />} />
        <Route path="universities/:id" element={<UniversityDetail />} />
        <Route path="simulator" element={<ApplicationSimulator />} />
        <Route path="sat-prep" element={<SatPrep />} />
        <Route path="roadmaps" element={<Roadmaps />} />
        <Route path="extracurriculars" element={<Extracurriculars />} />
        <Route path="scholarships" element={<Scholarships />} />
        <Route path="research" element={<Research />} />
        <Route path="profile-scorer" element={<ProfileScorer />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

// Public routes (blog) must be crawlable without sign-in; everything else sits behind AuthGate.
function PublicRoutes() {
  const { user, loading, recovering } = useAuth()
  const { pathname, hash } = useLocation()
  const incoming = React.useRef(eventSignIn)
  const navigate = useNavigate()
  const returningToEvent = incoming.current && !!user && !loading && pathname === '/' && !recovering
  React.useEffect(() => {
    if (loading || !incoming.current) return
    incoming.current = false
    if (user && pathname === '/' && !recovering) navigate('/hackathons/vibex-codes-26#claim', { replace: true })
  }, [user, loading, recovering, pathname, navigate])
  React.useEffect(() => {
    setSeo(pathname.replace(/\/+$/, '') || '/')
  }, [pathname])
  React.useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  if(returningToEvent)return <p className="p-6" role="status">Opening your certificate…</p>
  return (
    <Routes>
      <Route path="/hackathons" element={<Hackathons />} />
      <Route path="/hackathons/vibex-codes-26" element={<Hackathons />} />
      <Route path="/certificate/:id" element={<Hackathons />} />
      <Route path="/blog" element={<Blog signedIn={!!user} />} />
      <Route path="/blog/:slug" element={<BlogPost signedIn={!!user} />} />
      <Route path="*" element={<AuthGate />} />
    </Routes>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <React.Suspense fallback={<p role="status" className="p-6">Loading…</p>}><PublicRoutes /></React.Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
)

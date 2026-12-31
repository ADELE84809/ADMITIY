import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export default function PublicHeader({ signedIn = false }: { signedIn?: boolean }) {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const reading = pathname.startsWith('/blog')
  const links = <>
    {!reading && pathname !== "/sitemap" && !pathname.startsWith("/hackathons") && !pathname.startsWith("/certificate/") && <>
      <a href="#features">Planning tools</a>
      <a href="#deadlines">Deadlines</a>
    </>}
    <Link to="/hackathons" aria-current={pathname.startsWith('/hackathons') ? 'page' : undefined}>Hackathons</Link>
    <Link to="/blog" aria-current={pathname === '/blog' ? 'page' : undefined}>Admissions blog</Link>
    {reading && <Link to="/blog/sat-2026-guide-indian-students">SAT dates</Link>}
    <Link to="/blog/scholarships-indian-students-fully-funded">Scholarships</Link>
  </>
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white" onKeyDown={e => {
      if (e.key === 'Escape' && menu) { setMenu(false); trigger.current?.focus() }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false) }}>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-3">Skip to content</a>
      <div className="public-width flex items-center justify-between gap-2 h-16 lg:h-[74px]">
        <Link to="/" className="flex items-center gap-2 text-[23px] font-bold tracking-tight" onClick={() => { setMenu(false); window.scrollTo(0, 0) }}>
          <img src="/admitiy-logo.svg" alt="" width="36" height="36" />Admitiy
        </Link>
        <nav aria-label="Main navigation" className="public-links hidden lg:flex gap-4 xl:gap-7">{links}</nav>
        <div className="flex items-center gap-2 sm:gap-4">
          {signedIn ? <Link to="/" className="btn-primary text-sm">Dashboard</Link> : <>
            <Link to="/signin" onClick={() => setMenu(false)} className="text-sm font-semibold px-2 py-3 hover:text-primary-700">Sign in</Link>
            <Link to="/signup" onClick={() => setMenu(false)} className="hidden sm:block btn-primary text-sm">Get started free</Link>
          </>}
          <button type="button" ref={trigger} aria-expanded={menu} aria-controls={menu ? 'mobile-links' : undefined} aria-label={menu ? 'Close menu' : 'Open menu'}
            onClick={() => setMenu(!menu)} className="lg:hidden p-2.5 -mr-2 rounded-lg hover:bg-neutral-100">
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menu && <nav id="mobile-links" aria-label="Mobile navigation" onClick={() => setMenu(false)}
        className="public-links lg:hidden absolute inset-x-0 bg-white shadow-lg border-t max-h-[75dvh] overflow-y-auto px-5 pb-3 grid divide-y [&>a]:py-4">
        {links}
        {!signedIn && <Link to="/signup" className="text-primary-700">Get started free</Link>}
      </nav>}
    </header>
  )
}

import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { BackIcon, CreateIcon, HomeIcon, ProfileIcon, SearchIcon } from './Icons'

export function Wordmark({ as: Tag = 'p' }: { as?: 'h1' | 'p' }) {
  return (
    <Tag className="wordmark">
      snapp<span>.</span>
    </Tag>
  )
}

export type Tab = 'home' | 'search' | 'create' | 'profile' | null

export function TabBar({ active }: { active: Tab }) {
  const { session } = useAuth()
  const current = (tab: Tab) => (active === tab ? ('page' as const) : undefined)

  return (
    <nav aria-label="Main" className="tabbar">
      <Link to="/" aria-label="Home" aria-current={current('home')} className="tab">
        <HomeIcon active={active === 'home'} />
      </Link>
      <Link to="/search" aria-label="Search" aria-current={current('search')} className="tab">
        <SearchIcon active={active === 'search'} />
      </Link>
      <Link to="/new" aria-label="Create post" aria-current={current('create')} className="tab">
        <CreateIcon active={active === 'create'} />
      </Link>
      <Link to={session ? `/${session.userId}` : '/login'} aria-label="Profile" aria-current={current('profile')} className="tab">
        <ProfileIcon active={active === 'profile'} />
      </Link>
    </nav>
  )
}

// Screen with the shared tab bar. Header is passed in so each screen keeps
// its own header layout from the design.
export function TabScreen({ tab, header, children, busy }: { tab: Tab; header?: ReactNode; children: ReactNode; busy?: boolean }) {
  return (
    <div className="app">
      {header}
      <main className="app-main" aria-busy={busy || undefined}>
        {children}
      </main>
      <TabBar active={tab} />
    </div>
  )
}

// Go back if this tab has history inside the app, otherwise to a fallback.
export function useGoBack(fallback = '/') {
  const navigate = useNavigate()
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}

export function BackButton({ fallback = '/', label = 'Back' }: { fallback?: string; label?: string }) {
  const goBack = useGoBack(fallback)
  return (
    <button type="button" aria-label={label} className="icon-link" onClick={goBack}>
      <BackIcon />
    </button>
  )
}

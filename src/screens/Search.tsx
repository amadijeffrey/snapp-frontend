import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'
import { ApiError } from '../api/client'
import type { SearchResponse, UserResult } from '../api/types'
import { TabScreen } from '../components/Layout'
import { CloseIcon, SearchIcon } from '../components/Icons'
import { Avatar } from '../components/Avatar'
import { FollowButton } from '../components/FollowButton'
import { GridSkeleton, PostGrid } from '../components/PostGrid'

type ResultTab = 'people' | 'posts'

export function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tab: ResultTab = params.get('tab') === 'posts' ? 'posts' : 'people'

  const [text, setText] = useState(q)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep the box in sync when the URL changes (back/forward).
  useEffect(() => setText(q), [q])

  // Debounce typing into the URL, which drives the query.
  useEffect(() => {
    const trimmed = text.trim()
    if (trimmed === q) return
    const t = window.setTimeout(() => {
      const next = new URLSearchParams(params)
      if (trimmed) next.set('q', trimmed)
      else next.delete('q')
      setParams(next, { replace: true })
    }, 300)
    return () => window.clearTimeout(t)
  }, [text, q, params, setParams])

  const setTab = (next: ResultTab) => {
    const p = new URLSearchParams(params)
    if (next === 'posts') p.set('tab', 'posts')
    else p.delete('tab')
    setParams(p, { replace: true })
  }

  const type = tab === 'posts' ? 'posts' : 'all'
  const results = useQuery({
    queryKey: keys.search(q, type),
    queryFn: ({ signal }) => api.search(q, type, tab === 'posts' ? 50 : 20, signal),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  })

  const clear = () => {
    setText('')
    const next = new URLSearchParams(params)
    next.delete('q')
    setParams(next, { replace: true })
    inputRef.current?.focus()
  }

  const header = (
    <header style={{ flex: 'none', padding: '12px 16px 8px', position: 'sticky', top: 0, zIndex: 10, background: 'var(--bg)' }}>
      <h1 className="sr-only">Search</h1>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="q" className="sr-only">
          Search people and posts
        </label>
        <SearchBox>
          <SearchIcon size={20} color="#6B665C" />
          <input
            ref={inputRef}
            id="q"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search people and posts"
            autoComplete="off"
            enterKeyHint="search"
            autoFocus={!q}
            style={{ flex: 1, minWidth: 0, border: 0, outline: 0, background: 'transparent', font: '400 16px Inter, sans-serif', color: 'var(--ink)' }}
          />
          {text && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clear}
              style={{ width: 32, height: 32, flex: 'none', border: 0, borderRadius: '50%', background: 'var(--line)', color: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <CloseIcon />
            </button>
          )}
        </SearchBox>
      </form>
    </header>
  )

  return (
    <TabScreen tab="search" header={header}>
      <div role="tablist" aria-label="Results" style={{ flex: 'none', display: 'flex', gap: 8, padding: '4px 16px 12px' }}>
        <TabButton selected={tab === 'people'} onClick={() => setTab('people')}>
          People
        </TabButton>
        <TabButton selected={tab === 'posts'} onClick={() => setTab('posts')}>
          Posts
        </TabButton>
      </div>
      <div role="tabpanel" style={{ display: 'flex', flexDirection: 'column', paddingBottom: 16 }} aria-busy={results.isFetching || undefined}>
        <Results q={q} tab={tab} query={results} onSeeAll={() => setTab('posts')} />
      </div>
    </TabScreen>
  )
}

// The search field: the whole pill gets the focus ring, not the bare input.
function SearchBox({ children }: { children: React.ReactNode }) {
  const [focused, setFocused] = useState(false)
  return (
    <div
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        height: 48,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '0 14px',
        borderRadius: 14,
        background: 'var(--surface)',
        border: `1.5px solid ${focused ? 'var(--ink)' : 'var(--border)'}`,
      }}
    >
      {children}
    </div>
  )
}

function TabButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      style={{
        height: 36,
        padding: '0 16px',
        border: selected ? 0 : '1px solid var(--border)',
        borderRadius: 18,
        background: selected ? 'var(--ink)' : 'transparent',
        color: selected ? 'var(--bg)' : 'var(--ink)',
        font: `${selected ? 600 : 500} 14px Inter, sans-serif`,
      }}
    >
      {children}
    </button>
  )
}

function Message({ children, alert }: { children: React.ReactNode; alert?: boolean }) {
  return (
    <p role={alert ? 'alert' : 'status'} style={{ margin: 0, padding: '24px 16px', fontSize: 15, lineHeight: '22px', color: alert ? 'var(--accent-text)' : 'var(--muted)', textAlign: 'center' }}>
      {children}
    </p>
  )
}

function Results({
  q,
  tab,
  query,
  onSeeAll,
}: {
  q: string
  tab: ResultTab
  query: UseQueryResult<SearchResponse>
  onSeeAll: () => void
}) {
  if (!q) return <Message>Find people by username or name, and posts by caption.</Message>
  if (query.isPending) {
    return tab === 'posts' ? <GridSkeleton count={9} /> : <PeopleSkeleton />
  }
  if (query.isError) {
    const msg = query.error instanceof ApiError ? query.error.message : 'Search failed.'
    return <Message alert>{msg}</Message>
  }

  const users = query.data.users ?? []
  const posts = query.data.posts ?? []

  if (tab === 'posts') {
    if (posts.length === 0) return <Message>No posts match “{q}”.</Message>
    return <PostGrid posts={posts} />
  }

  if (users.length === 0 && posts.length === 0) return <Message>No results for “{q}”.</Message>

  return (
    <>
      {users.length > 0 ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {users.map((u) => (
            <PersonRow key={u.id} user={u} />
          ))}
        </ul>
      ) : (
        <Message>No people match “{q}”.</Message>
      )}
      {posts.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 16px 10px' }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: 18 }}>Posts</h2>
            <button
              type="button"
              onClick={onSeeAll}
              style={{ minHeight: 44, margin: '-12px 0', padding: 0, border: 0, background: 'transparent', color: 'var(--ink)', fontSize: 14, fontWeight: 500, textDecoration: 'underline' }}
            >
              See all
            </button>
          </div>
          <PostGrid posts={posts.slice(0, 6)} />
        </>
      )}
    </>
  )
}

function PersonRow({ user }: { user: UserResult }) {
  return (
    <li style={{ height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px' }}>
      <Avatar username={user.username} displayName={user.displayName} avatarUrl={user.avatarUrl} size={44} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Link to={`/${user.id}`} style={{ fontSize: 15, fontWeight: 600, textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {user.username}
        </Link>
        {user.displayName && (
          <span style={{ fontSize: 13, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.displayName}</span>
        )}
      </div>
      <FollowButton userId={user.id} username={user.username} />
    </li>
  )
}

function PeopleSkeleton() {
  return (
    <div aria-hidden="true">
      {[110, 90, 130].map((w) => (
        <div key={w} style={{ height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px' }}>
          <div className="sk" style={{ width: 44, height: 44, borderRadius: '50%' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="sk" style={{ width: w, height: 12, borderRadius: 6 }} />
            <div className="sk" style={{ width: w - 30, height: 10, borderRadius: 5 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { configureClient } from '../api/client'
import { keys } from '../api/endpoints'
import type { AuthResponse } from '../api/types'

const TOKEN_KEY = 'snapp.token'

export interface Session {
  token: string
  userId: string
  username: string
}

interface AuthValue {
  session: Session | null
  // Set when a 401 ended the session (vs. logging out or never logging in),
  // so the route guard shows the "session ended" screen instead of Login.
  ended: boolean
  signIn: (res: AuthResponse) => void
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

// The JWT only carries { sub, username, exp }. Anything else about the
// current user comes from GET /users/:id.
function decode(token: string): Session | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '=')))
    if (typeof payload.sub !== 'string') return null
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) return null
    return { token, userId: payload.sub, username: payload.username ?? '' }
  } catch {
    return null
  }
}

function readStored(): Session | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    return token ? decode(token) : null
  } catch {
    return null
  }
}

function store(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage unavailable (private mode); the session lives in memory only.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readStored)
  const [ended, setEnded] = useState(false)
  const sessionRef = useRef(session)
  sessionRef.current = session

  const queryClient = useQueryClient()

  const clear = useCallback(() => {
    store(null)
    sessionRef.current = null
    setSession(null)
    queryClient.clear()
  }, [queryClient])

  // Configured during render, not in an effect: child effects (the first
  // queries) run before this provider's effects would, and must carry the token.
  configureClient({
    getToken: () => sessionRef.current?.token ?? null,
    onUnauthorized: () => {
      if (!sessionRef.current) return
      setEnded(true)
      clear()
    },
  })

  const signIn = useCallback(
    (res: AuthResponse) => {
      const next = decode(res.token) ?? { token: res.token, userId: res.user.id, username: res.user.username }
      store(res.token)
      sessionRef.current = next
      setSession(next)
      setEnded(false)
      queryClient.setQueryData(keys.user(res.user.id), res.user)
    },
    [queryClient],
  )

  const value = useMemo(() => ({ session, ended, signIn, signOut: clear }), [session, ended, signIn, clear])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

// For screens behind RequireAuth, where a session is guaranteed.
export function useSession(): Session {
  const { session } = useAuth()
  if (!session) throw new Error('useSession called without a session')
  return session
}

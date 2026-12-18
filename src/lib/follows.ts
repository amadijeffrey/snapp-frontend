import { useSyncExternalStore } from 'react'

// The backend can't tell us whether we follow someone (no follow-status or
// following-list endpoint), so we remember the follows made from this browser.
// Follow/unfollow are idempotent on the server, so a stale guess is harmless:
// pressing the button just sets the state we show.

const listeners = new Set<() => void>()
const cache = new Map<string, Set<string>>()

const storageKey = (me: string) => `snapp.following.${me}`

function load(me: string): Set<string> {
  let set = cache.get(me)
  if (set) return set
  try {
    set = new Set(JSON.parse(localStorage.getItem(storageKey(me)) ?? '[]'))
  } catch {
    set = new Set()
  }
  cache.set(me, set)
  return set
}

export function setFollowing(me: string, userId: string, following: boolean) {
  const next = new Set(load(me))
  if (following) next.add(userId)
  else next.delete(userId)
  cache.set(me, next)
  try {
    localStorage.setItem(storageKey(me), JSON.stringify([...next]))
  } catch {
    // Keep the in-memory copy only.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useIsFollowing(me: string, userId: string) {
  return useSyncExternalStore(subscribe, () => load(me).has(userId))
}

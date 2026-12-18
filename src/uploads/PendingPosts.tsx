import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'

// A post whose image has been uploaded but not yet processed by the backend.
// The timeline and GET /posts?authorId= only return published posts, so the
// client is the only place these can be shown.
export interface PendingPost {
  postId: string
  authorId: string
  previewUrl: string
  caption: string
  status: 'processing' | 'failed'
}

interface PendingValue {
  pending: PendingPost[]
  add: (post: Omit<PendingPost, 'status'>) => void
  dismiss: (postId: string) => void
}

const PendingContext = createContext<PendingValue | null>(null)

const FIRST_POLL_MS = 1500
const MAX_POLL_MS = 5000
const GIVE_UP_MS = 2 * 60 * 1000

export function PendingPostsProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingPost[]>([])
  const timers = useRef(new Map<string, number>())
  const queryClient = useQueryClient()

  const update = useCallback((postId: string, status: PendingPost['status'] | null) => {
    setPending((list) => {
      const item = list.find((p) => p.postId === postId)
      if (status === null) {
        if (item) URL.revokeObjectURL(item.previewUrl)
        return list.filter((p) => p.postId !== postId)
      }
      return list.map((p) => (p.postId === postId ? { ...p, status } : p))
    })
  }, [])

  const poll = useCallback(
    (postId: string, authorId: string) => {
      const started = Date.now()
      let delay = FIRST_POLL_MS

      const tick = async () => {
        try {
          const post = await api.getPost(postId)
          if (post.status === 'published') {
            timers.current.delete(postId)
            queryClient.invalidateQueries({ queryKey: keys.timeline })
            queryClient.invalidateQueries({ queryKey: keys.postsByAuthor(authorId) })
            update(postId, null)
            return
          }
          if (post.status === 'failed') {
            timers.current.delete(postId)
            update(postId, 'failed')
            return
          }
        } catch {
          // Network blip or rate limit: keep polling until we give up.
        }
        if (Date.now() - started > GIVE_UP_MS) {
          timers.current.delete(postId)
          update(postId, 'failed')
          return
        }
        delay = Math.min(delay * 1.4, MAX_POLL_MS)
        timers.current.set(postId, window.setTimeout(tick, delay))
      }

      timers.current.set(postId, window.setTimeout(tick, delay))
    },
    [queryClient, update],
  )

  const add = useCallback<PendingValue['add']>(
    (post) => {
      setPending((list) => [{ ...post, status: 'processing' }, ...list])
      poll(post.postId, post.authorId)
    },
    [poll],
  )

  const dismiss = useCallback(
    (postId: string) => {
      window.clearTimeout(timers.current.get(postId))
      timers.current.delete(postId)
      update(postId, null)
    },
    [update],
  )

  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => window.clearTimeout(t))
  }, [])

  const value = useMemo(() => ({ pending, add, dismiss }), [pending, add, dismiss])
  return <PendingContext.Provider value={value}>{children}</PendingContext.Provider>
}

export function usePendingPosts() {
  const ctx = useContext(PendingContext)
  if (!ctx) throw new Error('usePendingPosts must be used inside PendingPostsProvider')
  return ctx
}

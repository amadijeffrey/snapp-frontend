import { useState } from 'react'
import { api } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useSession } from '../auth/AuthContext'
import { setFollowing, useIsFollowing } from '../lib/follows'

interface Props {
  userId: string
  username: string
  // "row" is the 36px search-row button; "block" is the full-width profile one.
  variant?: 'row' | 'block'
}

export function FollowButton({ userId, username, variant = 'row' }: Props) {
  const me = useSession().userId
  const following = useIsFollowing(me, userId)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (userId === me) return null

  const toggle = async () => {
    const next = !following
    setBusy(true)
    setError(null)
    setFollowing(me, userId, next) // optimistic
    try {
      await (next ? api.follow(userId) : api.unfollow(userId))
    } catch (err) {
      setFollowing(me, userId, !next)
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const style: React.CSSProperties =
    variant === 'block' ? { width: '100%', height: 40 } : { flex: 'none' }

  return (
    <>
      <button
        type="button"
        className={`btn btn-sm ${following ? 'btn-outline' : 'btn-accent'}`}
        style={style}
        aria-label={`${following ? 'Following' : 'Follow'} ${username}`}
        aria-busy={busy || undefined}
        onClick={busy ? undefined : toggle}
      >
        {following ? 'Following' : 'Follow'}
      </button>
      {error && (
        <span role="alert" className="sr-only">
          {error}
        </span>
      )}
    </>
  )
}

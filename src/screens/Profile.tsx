import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'
import { isNotFound } from '../api/client'
import { useSession } from '../auth/AuthContext'
import { TabScreen } from '../components/Layout'
import { Avatar } from '../components/Avatar'
import { FollowButton } from '../components/FollowButton'
import { GridSkeleton, PostGrid } from '../components/PostGrid'
import { NotFound } from './NotFound'
import { InlineError } from './PostView'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function Profile() {
  const { userId = '' } = useParams()
  if (!UUID.test(userId)) return <NotFound />
  return <ProfileView key={userId} userId={userId} />
}

function ProfileView({ userId }: { userId: string }) {
  const session = useSession()
  const isMe = userId === session.userId

  const user = useQuery({ queryKey: keys.user(userId), queryFn: () => api.getUser(userId) })
  const posts = useQuery({ queryKey: keys.postsByAuthor(userId), queryFn: () => api.postsByAuthor(userId) })

  if (user.isError && isNotFound(user.error)) return <NotFound />

  const tab = isMe ? 'profile' : null
  const header = (
    <header className="header" style={{ justifyContent: 'flex-start' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: 20, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {user.data?.username ?? (isMe ? session.username : '')}
      </h1>
    </header>
  )

  if (user.isError) {
    return (
      <TabScreen tab={tab} header={header}>
        <InlineError error={user.error} onRetry={() => user.refetch()} />
      </TabScreen>
    )
  }

  const u = user.data
  const sorted = posts.data ? [...posts.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []

  return (
    <TabScreen tab={tab} header={header} busy={user.isPending}>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 16px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {u ? (
            <Avatar username={u.username} displayName={u.displayName} avatarUrl={u.avatarUrl} size={84} self={isMe} />
          ) : (
            <div className="sk" style={{ width: 84, height: 84, borderRadius: '50%', flex: 'none' }} />
          )}
          <dl style={{ flex: 1, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', textAlign: 'center' }}>
            <Stat label="posts" value={posts.data ? String(posts.data.length) : '–'} />
            {/* The backend has no follower/following counts yet. */}
            <Stat label="followers" value="–" unavailable />
            <Stat label="following" value="–" unavailable />
          </dl>
        </div>
        {u && (u.displayName || u.bio) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {u.displayName && <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{u.displayName}</p>}
            {u.bio && <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{u.bio}</p>}
          </div>
        )}
        {isMe ? (
          <Link to="/settings/profile" className="btn btn-outline" style={{ height: 40, borderRadius: 10, fontSize: 14, fontWeight: 600 }}>
            Edit profile
          </Link>
        ) : (
          u && <FollowButton userId={u.id} username={u.username} variant="block" />
        )}
      </section>

      <h2 className="sr-only">Posts</h2>
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 2 }}>
        {posts.isPending ? (
          <GridSkeleton />
        ) : posts.isError ? (
          <InlineError error={posts.error} onRetry={() => posts.refetch()} />
        ) : sorted.length === 0 ? (
          <p style={{ margin: 0, padding: '40px 16px', textAlign: 'center', fontSize: 15, color: 'var(--muted)' }}>
            {isMe ? (
              <>
                No posts yet. <Link to="/new" style={{ color: 'var(--accent-text)', fontWeight: 600 }}>Share your first</Link>
              </>
            ) : (
              'No posts yet.'
            )}
          </p>
        ) : (
          <PostGrid posts={sorted} />
        )}
      </div>
    </TabScreen>
  )
}

function Stat({ label, value, unavailable }: { label: string; value: string; unavailable?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column-reverse' }}>
      <dt style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</dt>
      <dd style={{ margin: 0, fontFamily: 'var(--display)', fontSize: 20, fontWeight: 700 }}>
        {unavailable ? (
          <>
            <span aria-hidden="true">{value}</span>
            <span className="sr-only">not available</span>
          </>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}

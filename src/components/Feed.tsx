import { Link } from 'react-router-dom'
import { Avatar } from './Avatar'
import { timeAgo } from '../lib/time'
import type { PendingPost } from '../uploads/PendingPosts'

interface FeedPostProps {
  authorId: string
  username: string
  avatarUrl: string | null
  self?: boolean
  createdAt: string
  imageUrl: string
  caption: string | null
}

export function FeedPost({ authorId, username, avatarUrl, self, createdAt, imageUrl, caption }: FeedPostProps) {
  return (
    <article className="post">
      <div className="post-head">
        <Avatar username={username} avatarUrl={avatarUrl} size={36} self={self} />
        <div className="post-meta">
          <Link to={`/${authorId}`} className="post-author">
            {username}
          </Link>
          <time className="post-time" dateTime={createdAt}>
            {timeAgo(createdAt)}
          </time>
        </div>
      </div>
      <div className="post-image">
        <img src={imageUrl} alt={caption ? `Photo by ${username}: ${caption}` : `Photo by ${username}`} loading="lazy" />
      </div>
      {caption && (
        <p className="post-caption">
          <strong>{username}</strong> {caption}
        </p>
      )}
    </article>
  )
}

interface PendingProps {
  post: PendingPost
  username: string
  avatarUrl: string | null
  onDismiss: () => void
}

// Your own post between upload and the backend finishing processing.
export function PendingFeedPost({ post, username, avatarUrl, onDismiss }: PendingProps) {
  const failed = post.status === 'failed'
  return (
    <article className="post" aria-live="polite">
      <div className="post-head">
        <Avatar username={username} avatarUrl={avatarUrl} size={36} self />
        <div className="post-meta">
          <span className="post-author">{username}</span>
          <span className="post-time" style={failed ? { color: 'var(--accent-text)' } : undefined}>
            {failed ? "Couldn't publish" : 'Processing…'}
          </span>
        </div>
      </div>
      <div className="post-image">
        <img src={post.previewUrl} alt="Your new post" />
        <div className="pending-overlay" role={failed ? 'alert' : 'status'}>
          {failed ? (
            <>
              <span>We couldn't process this image. Try a different photo.</span>
              <button type="button" className="btn btn-sm" onClick={onDismiss}>
                Dismiss
              </button>
            </>
          ) : (
            <>
              <div className="spinner" aria-hidden="true" />
              <span>Processing your post</span>
            </>
          )}
        </div>
      </div>
      {post.caption && (
        <p className="post-caption">
          <strong>{username}</strong> {post.caption}
        </p>
      )}
    </article>
  )
}

export function FeedSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your feed
      </p>
      <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column' }}>
        <SkeletonPost nameWidth={96} timeWidth={56} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 16px 22px' }}>
          <div className="sk" style={{ width: 300, maxWidth: '100%', height: 12, borderRadius: 6 }} />
          <div className="sk" style={{ width: 180, height: 12, borderRadius: 6 }} />
        </div>
        <div style={{ borderTop: '1px solid var(--line)' }}>
          <SkeletonPost nameWidth={120} timeWidth={64} />
        </div>
      </div>
    </>
  )
}

function SkeletonPost({ nameWidth, timeWidth }: { nameWidth: number; timeWidth: number }) {
  return (
    <>
      <div className="post-head">
        <div className="sk" style={{ width: 36, height: 36, borderRadius: '50%' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="sk" style={{ width: nameWidth, height: 12, borderRadius: 6 }} />
          <div className="sk" style={{ width: timeWidth, height: 10, borderRadius: 5 }} />
        </div>
      </div>
      <div className="sk" style={{ width: '100%', aspectRatio: '1' }} />
    </>
  )
}

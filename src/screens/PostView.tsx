import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'
import { ApiError, isNotFound } from '../api/client'
import { useSession } from '../auth/AuthContext'
import { BackButton, TabScreen } from '../components/Layout'
import { FeedPost } from '../components/Feed'
import { RetryIcon } from '../components/Icons'
import { NotFound } from './NotFound'

// Not in the design handoff: a single post, opened from a profile or search
// grid. Reuses the feed post layout.
export function PostView() {
  const { postId = '' } = useParams()
  const session = useSession()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const post = useQuery({ queryKey: keys.post(postId), queryFn: () => api.getPost(postId) })
  const authorId = post.data?.authorId
  const author = useQuery({
    queryKey: keys.user(authorId ?? ''),
    queryFn: () => api.getUser(authorId!),
    enabled: !!authorId,
  })

  if (post.isError && isNotFound(post.error)) return <NotFound />

  const header = (
    <header className="header header--back">
      <BackButton />
      <h1 className="header-title">Post</h1>
    </header>
  )

  if (post.isError || author.isError) {
    const err = post.error ?? author.error
    return (
      <TabScreen tab={null} header={header}>
        <InlineError error={err} onRetry={() => (post.isError ? post.refetch() : author.refetch())} />
      </TabScreen>
    )
  }

  const p = post.data
  const u = author.data
  const isMine = p?.authorId === session.userId

  const remove = async () => {
    if (!p || !window.confirm('Delete this post? This can’t be undone.')) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await api.deletePost(p.id)
      queryClient.removeQueries({ queryKey: keys.post(p.id) })
      queryClient.invalidateQueries({ queryKey: keys.postsByAuthor(p.authorId) })
      queryClient.invalidateQueries({ queryKey: keys.timeline })
      navigate(`/${p.authorId}`, { replace: true })
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Couldn’t delete the post.')
      setDeleting(false)
    }
  }

  return (
    <TabScreen tab={null} header={header} busy={!p || !u}>
      {!p || !u ? (
        <div aria-hidden="true">
          <div className="post-head">
            <div className="sk" style={{ width: 36, height: 36, borderRadius: '50%' }} />
            <div className="sk" style={{ width: 96, height: 12, borderRadius: 6 }} />
          </div>
          <div className="sk" style={{ width: '100%', aspectRatio: '1' }} />
        </div>
      ) : p.status !== 'published' || !p.imageUrl ? (
        <p role="status" style={{ margin: 0, padding: '40px 16px', textAlign: 'center', fontSize: 15, color: p.status === 'failed' ? 'var(--accent-text)' : 'var(--muted)' }}>
          {p.status === 'failed' ? 'This post couldn’t be processed.' : 'This post is still processing.'}
        </p>
      ) : (
        <FeedPost
          authorId={u.id}
          username={u.username}
          avatarUrl={u.avatarUrl}
          self={isMine}
          createdAt={p.createdAt}
          imageUrl={p.imageUrl}
          caption={p.caption}
        />
      )}
      {p && isMine && (
        <div style={{ padding: '4px 16px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {deleteError && (
            <p role="alert" className="form-error">
              {deleteError}
            </p>
          )}
          <button
            type="button"
            onClick={remove}
            disabled={deleting}
            className="btn"
            style={{ height: 44, justifyContent: 'flex-start', padding: 0, background: 'transparent', color: 'var(--accent-text)', fontSize: 15, fontWeight: 600 }}
          >
            {deleting ? 'Deleting…' : 'Delete post'}
          </button>
        </div>
      )}
    </TabScreen>
  )
}

// Compact error block for sections inside a screen (profile grid, post).
export function InlineError({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  const msg = error instanceof ApiError && error.status === 429 ? error.message : "Couldn't load this. Check your connection and try again."
  return (
    <div role="alert" style={{ padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
      <p style={{ margin: 0, fontSize: 15, lineHeight: '22px', color: 'var(--muted)' }}>{msg}</p>
      <button type="button" className="btn btn-dark" style={{ height: 44, padding: '0 20px', fontSize: 15 }} onClick={onRetry}>
        <RetryIcon />
        Try again
      </button>
    </div>
  )
}

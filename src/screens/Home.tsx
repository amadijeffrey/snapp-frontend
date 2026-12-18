import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useSession } from '../auth/AuthContext'
import { usePendingPosts } from '../uploads/PendingPosts'
import { TabScreen, Wordmark } from '../components/Layout'
import { CreateIcon, EmptyFeedArt, ErrorArt, RetryIcon } from '../components/Icons'
import { FeedPost, FeedSkeleton, PendingFeedPost } from '../components/Feed'

function HomeHeader({ showCreate = true }: { showCreate?: boolean }) {
  return (
    <header className="header">
      <Wordmark as="h1" />
      {showCreate && (
        <Link to="/new" aria-label="New post" className="icon-link">
          <CreateIcon size={24} />
        </Link>
      )}
    </header>
  )
}

export function Home() {
  const session = useSession()
  const { pending, dismiss } = usePendingPosts()
  const me = useQuery({ queryKey: keys.user(session.userId), queryFn: () => api.getUser(session.userId) })

  const feed = useInfiniteQuery({
    queryKey: keys.timeline,
    queryFn: ({ pageParam }) => api.timeline(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })

  const sentinel = useRef<HTMLDivElement>(null)
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed
  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasNextPage) return
    const io = new IntersectionObserver(
      (items) => {
        if (items[0].isIntersecting && !isFetchingNextPage) fetchNextPage()
      },
      { rootMargin: '800px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const myPending = pending.filter((p) => p.authorId === session.userId)
  const entries = feed.data?.pages.flatMap((p) => p.entries) ?? []

  if (feed.isPending) {
    return (
      <TabScreen tab="home" header={<HomeHeader showCreate={false} />} busy>
        <FeedSkeleton />
      </TabScreen>
    )
  }

  if (feed.isError && entries.length === 0) {
    return <FeedError error={feed.error} onRetry={() => feed.refetch()} retrying={feed.isFetching} />
  }

  if (entries.length === 0 && myPending.length === 0) return <FeedEmpty />

  const myUsername = me.data?.username ?? session.username
  const myAvatar = me.data?.avatarUrl ?? null

  return (
    <TabScreen tab="home" header={<HomeHeader />}>
      <h2 className="sr-only">Your feed</h2>
      {myPending.map((p) => (
        <PendingFeedPost key={p.postId} post={p} username={myUsername} avatarUrl={myAvatar} onDismiss={() => dismiss(p.postId)} />
      ))}
      {entries.map((e) => (
        <FeedPost
          key={e.id}
          authorId={e.authorId}
          username={e.authorUsername ?? 'unknown'}
          avatarUrl={e.authorAvatarUrl}
          self={e.authorId === session.userId}
          createdAt={e.postCreatedAt}
          imageUrl={e.imageUrl}
          caption={e.caption}
        />
      ))}
      <div ref={sentinel} />
      {isFetchingNextPage && (
        <p role="status" className="feed-end">
          Loading more…
        </p>
      )}
      {feed.isFetchNextPageError && (
        <div className="feed-end" role="alert">
          Couldn't load more posts.{' '}
          <button type="button" className="btn-text" style={{ border: 0, height: 44, display: 'inline' }} onClick={() => fetchNextPage()}>
            Try again
          </button>
        </div>
      )}
      {!hasNextPage && entries.length > 0 && <p className="feed-end">You're all caught up.</p>}
    </TabScreen>
  )
}

function FeedEmpty() {
  return (
    <TabScreen tab="home" header={<header className="header"><Wordmark /></header>}>
      <div className="state-center">
        <EmptyFeedArt />
        <h1 className="state-title">Your feed is empty</h1>
        <p className="state-body">Follow a few people and their posts will show up here, newest first.</p>
        <div className="state-actions">
          <Link to="/search" className="btn btn-primary">
            Find people to follow
          </Link>
          <Link to="/new" className="btn btn-text">
            Or share your first post
          </Link>
        </div>
      </div>
    </TabScreen>
  )
}

function FeedError({ error, onRetry, retrying }: { error: Error; onRetry: () => void; retrying: boolean }) {
  const rateLimited = error instanceof ApiError && error.status === 429
  return (
    <TabScreen tab="home" header={<header className="header"><Wordmark /></header>}>
      <div className="state-center" role="alert">
        <ErrorArt />
        <h1 className="state-title">Couldn't load your feed</h1>
        <p className="state-body">
          {rateLimited
            ? "You're going a bit fast. Wait a moment, then try again."
            : 'Something went wrong on our side or with your connection. Your posts are safe.'}
        </p>
        <div className="state-actions">
          <button type="button" className={`btn btn-dark${retrying ? ' btn-busy' : ''}`} onClick={onRetry} disabled={retrying}>
            <RetryIcon />
            {retrying ? 'Trying again…' : 'Try again'}
          </button>
        </div>
      </div>
    </TabScreen>
  )
}

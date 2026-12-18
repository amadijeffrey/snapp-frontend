import { Link } from 'react-router-dom'

export interface GridPost {
  id: string
  imageUrl: string | null
  caption: string | null
}

export function PostGrid({ posts, style }: { posts: GridPost[]; style?: React.CSSProperties }) {
  return (
    <ul className="grid3" style={{ listStyle: 'none', margin: 0, padding: 0, ...style }}>
      {posts.map((p) => (
        <li key={p.id}>
          <Link to={`/p/${p.id}`} aria-label={p.caption ? `Post: ${p.caption}` : 'Post'}>
            {p.imageUrl && <img src={p.imageUrl} alt="" loading="lazy" />}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="sk" style={{ aspectRatio: '1' }} />
      ))}
    </div>
  )
}

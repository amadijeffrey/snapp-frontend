export interface User {
  id: string
  username: string
  displayName: string | null
  bio: string | null
  avatarUrl: string | null
  createdAt: string
}

export type PostStatus = 'pending_upload' | 'processing' | 'published' | 'failed'

export interface Post {
  id: string
  authorId: string
  caption: string | null
  imageUrl: string | null
  status: PostStatus
  createdAt: string
  updatedAt: string
}

export interface TimelineEntry {
  id: string
  ownerId: string
  postId: string
  authorId: string
  authorUsername: string | null
  authorAvatarUrl: string | null
  caption: string | null
  imageUrl: string
  postCreatedAt: string
  createdAt: string
}

export interface TimelinePage {
  entries: TimelineEntry[]
  nextCursor: string | null
}

export interface UserResult {
  id: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  score: number
}

export interface PostResult {
  id: string
  authorId: string
  authorUsername: string | null
  caption: string | null
  imageUrl: string
  postCreatedAt: string
  score: number
}

export interface SearchResponse {
  users?: UserResult[]
  posts?: PostResult[]
}

export interface AuthResponse {
  token: string
  user: User
}

export interface PresignResponse {
  postId: string
  uploadUrl: string
  uploadObjectPath: string
}

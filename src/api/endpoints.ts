import { request } from './client'
import type {
  AuthResponse,
  Post,
  PresignResponse,
  SearchResponse,
  TimelinePage,
  User,
} from './types'

export const api = {
  register: (body: { email: string; username: string; password: string; displayName?: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body }),

  getUser: (id: string) => request<User>(`/users/${encodeURIComponent(id)}`),

  updateMe: (body: { displayName?: string | null; bio?: string | null; avatarUrl?: string | null }) =>
    request<User>('/users/me', { method: 'PATCH', body }),

  follow: (id: string) =>
    request<{ following: boolean }>(`/users/${encodeURIComponent(id)}/follow`, { method: 'POST' }),

  unfollow: (id: string) =>
    request<{ following: boolean }>(`/users/${encodeURIComponent(id)}/follow`, { method: 'DELETE' }),

  presign: (body: { filename: string; contentType: string; caption?: string }) =>
    request<PresignResponse>('/posts/presign', { method: 'POST', body }),

  getPost: (id: string) => request<Post>(`/posts/${encodeURIComponent(id)}`),

  postsByAuthor: (authorId: string) => request<Post[]>('/posts', { query: { authorId } }),

  deletePost: (id: string) => request<void>(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  timeline: (cursor?: string, limit = 20) =>
    request<TimelinePage>('/timeline', { query: { cursor, limit } }),

  search: (q: string, type: 'all' | 'users' | 'posts', limit = 20, signal?: AbortSignal) =>
    request<SearchResponse>('/search', { query: { q, type, limit }, signal }),
}

export const keys = {
  user: (id: string) => ['user', id] as const,
  postsByAuthor: (id: string) => ['posts', 'author', id] as const,
  post: (id: string) => ['post', id] as const,
  timeline: ['timeline'] as const,
  search: (q: string, type: string) => ['search', type, q] as const,
}

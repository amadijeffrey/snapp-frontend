const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '')

export class ApiError extends Error {
  // 0 means the request never got a response (offline, DNS, CORS).
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const isNotFound = (err: unknown) =>
  err instanceof ApiError && (err.status === 404 || err.status === 400)

let getToken: () => string | null = () => null
let onUnauthorized: () => void = () => {}

// Wired up by AuthProvider so the client can attach the token and end the
// session on any 401 without importing React state.
export function configureClient(opts: { getToken: () => string | null; onUnauthorized: () => void }) {
  getToken = opts.getToken
  onUnauthorized = opts.onUnauthorized
}

interface RequestOptions {
  method?: string
  body?: unknown
  query?: Record<string, string | number | undefined>
  signal?: AbortSignal
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const url = new URL(BASE_URL + path)
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  }

  const token = getToken()
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(url, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ApiError(0, "Couldn't reach snapp. Check your connection.")
  }

  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (res.ok) return data as T

  const serverMessage: string = data?.error ?? res.statusText

  // A 401 on a request that carried a token means the session is over.
  // (Login itself returns 401 for bad credentials without a token.)
  if (res.status === 401 && token) onUnauthorized()

  if (res.status === 429) {
    throw new ApiError(429, 'Too many attempts. Wait a moment, then try again.')
  }
  throw new ApiError(res.status, serverMessage)
}

// Raw PUT of the image to the signed GCS URL. Content-Type must match the one
// sent to /posts/presign or GCS rejects the signature.
export async function uploadToSignedUrl(uploadUrl: string, file: File, contentType: string) {
  let res: Response
  try {
    res = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': contentType }, body: file })
  } catch {
    throw new ApiError(0, "Couldn't upload the image. Check your connection.")
  }
  if (!res.ok) throw new ApiError(res.status, "Couldn't upload the image. Try again.")
}

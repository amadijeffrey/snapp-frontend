import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/endpoints'
import { ApiError, uploadToSignedUrl } from '../api/client'
import { useSession } from '../auth/AuthContext'
import { usePendingPosts } from '../uploads/PendingPosts'
import { useGoBack } from '../components/Layout'
import { RetryIcon } from '../components/Icons'

// The backend's processing worker rejects inputs over 20MB.
const MAX_BYTES = 20 * 1024 * 1024
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif'

export function CreatePost() {
  const session = useSession()
  const navigate = useNavigate()
  const goBack = useGoBack('/')
  const { add } = usePendingPosts()

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const handedOff = useRef(false)
  const formId = useId()

  // Revoke the preview URL unless it was handed to the pending-post store.
  useEffect(() => {
    return () => {
      if (preview && !handedOff.current) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const pick = () => fileInput.current?.click()

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setError('That file isn’t an image. Choose a photo instead.')
      return
    }
    if (f.size > MAX_BYTES) {
      setError('That image is over 20 MB. Choose a smaller one.')
      return
    }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const share = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || sharing) return
    setSharing(true)
    setError(null)
    const contentType = file.type || 'image/jpeg'
    const trimmed = caption.trim()
    try {
      const { postId, uploadUrl } = await api.presign({
        filename: file.name || 'photo',
        contentType,
        caption: trimmed || undefined,
      })
      await uploadToSignedUrl(uploadUrl, file, contentType)
      handedOff.current = true
      add({ postId, authorId: session.userId, previewUrl: preview!, caption: trimmed })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
      setSharing(false)
    }
  }

  return (
    <div className="app">
      <header className="header header--grid">
        <button type="button" className="header-cancel" onClick={goBack}>
          Cancel
        </button>
        <h1 className="header-title">New post</h1>
        <button
          type="submit"
          form={formId}
          className={`btn btn-sm btn-accent header-action${sharing ? ' btn-busy' : ''}`}
          disabled={!file || sharing}
        >
          {sharing ? 'Sharing…' : 'Share'}
        </button>
      </header>

      <form id={formId} onSubmit={share} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, padding: 16 }}>
        <input ref={fileInput} type="file" accept={ACCEPT} onChange={onFile} className="sr-only" tabIndex={-1} aria-hidden="true" />

        {preview ? (
          <div style={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: 16, overflow: 'hidden', background: 'var(--line)' }}>
            <img src={preview} alt="Selected image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <button
              type="button"
              onClick={pick}
              disabled={sharing}
              style={{ position: 'absolute', right: 12, bottom: 12, height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', border: 0, borderRadius: 20, background: 'rgba(22, 20, 15, 0.78)', color: '#FFFFFF', font: '600 14px Inter, sans-serif' }}
            >
              <RetryIcon size={16} strokeWidth={2} />
              Replace image
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={pick}
            style={{ width: '100%', aspectRatio: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, border: '3px dashed var(--border)', borderRadius: 16, background: 'transparent', color: 'var(--ink)' }}
          >
            <svg width="72" height="72" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="74" cy="46" r="11" fill="#C7361C" />
              <path d="M24 92 L48 64 L64 80 L74 70 L96 92Z" fill="#E4E0D6" />
            </svg>
            <span style={{ fontSize: 16, fontWeight: 600 }}>Choose an image</span>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>JPEG, PNG, WebP or HEIC, up to 20 MB</span>
          </button>
        )}

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}

        <div className="field">
          <label htmlFor="caption" className="label">
            Caption <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</span>
          </label>
          <textarea
            id="caption"
            rows={4}
            className="textarea"
            style={{ height: 116 }}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={sharing}
          />
        </div>
        <p style={{ margin: 0, fontSize: 13, lineHeight: '18px', color: 'var(--muted)' }}>
          One image per post. Anyone who follows you will see it in their feed.
        </p>
      </form>
    </div>
  )
}

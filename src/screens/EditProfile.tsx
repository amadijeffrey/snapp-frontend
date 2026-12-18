import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, keys } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useAuth, useSession } from '../auth/AuthContext'
import { useGoBack } from '../components/Layout'
import { Avatar } from '../components/Avatar'
import { FieldError } from '../components/FieldError'
import { InlineError } from './PostView'

export function EditProfile() {
  const session = useSession()
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const profilePath = `/${session.userId}`
  const goBack = useGoBack(profilePath)
  const formId = useId()

  const me = useQuery({ queryKey: keys.user(session.userId), queryFn: () => api.getUser(session.userId) })

  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [editingPhoto, setEditingPhoto] = useState(false)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (me.data && !loaded) {
      setDisplayName(me.data.displayName ?? '')
      setBio(me.data.bio ?? '')
      setAvatarUrl(me.data.avatarUrl ?? '')
      setLoaded(true)
    }
  }, [me.data, loaded])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    const url = avatarUrl.trim()
    if (url && !/^https?:\/\/\S+$/i.test(url)) {
      setAvatarError('Enter a full image link starting with https://')
      setEditingPhoto(true)
      return
    }
    setAvatarError(null)
    setError(null)
    setSaving(true)
    try {
      const user = await api.updateMe({
        displayName: displayName.trim() || null,
        bio: bio.trim() || null,
        avatarUrl: url || null,
      })
      queryClient.setQueryData(keys.user(user.id), user)
      queryClient.invalidateQueries({ queryKey: keys.timeline })
      navigate(profilePath, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save your profile. Try again.')
      setSaving(false)
    }
  }

  const logOut = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app">
      <header className="header header--grid">
        <button type="button" className="header-cancel" onClick={goBack}>
          Cancel
        </button>
        <h1 className="header-title">Edit profile</h1>
        <button type="submit" form={formId} className={`btn btn-sm btn-accent header-action${saving ? ' btn-busy' : ''}`} disabled={!loaded || saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </header>

      {me.isError ? (
        <InlineError error={me.error} onRetry={() => me.refetch()} />
      ) : (
        <form id={formId} onSubmit={save} aria-busy={!loaded || undefined} style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            {me.data ? (
              <Avatar username={me.data.username} displayName={displayName || me.data.displayName} avatarUrl={avatarUrl.trim() || null} size={96} self />
            ) : (
              <div className="sk" style={{ width: 96, height: 96, borderRadius: '50%' }} />
            )}
            <button
              type="button"
              aria-expanded={editingPhoto}
              aria-controls="avatar-url-field"
              onClick={() => setEditingPhoto((v) => !v)}
              style={{ height: 44, padding: '0 12px', border: 0, background: 'transparent', color: 'var(--accent-text)', font: '600 15px Inter, sans-serif' }}
            >
              Change photo
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 20 }}>
            {editingPhoto && (
              <div className="field" id="avatar-url-field">
                <label htmlFor="avatar" className="label">
                  Photo link
                </label>
                <input
                  id="avatar"
                  type="url"
                  inputMode="url"
                  className="input"
                  placeholder="https://"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  aria-invalid={avatarError ? true : undefined}
                  aria-describedby={avatarError ? 'avatar-error' : 'avatar-hint'}
                  autoFocus
                />
                {avatarError ? (
                  <FieldError id="avatar-error">{avatarError}</FieldError>
                ) : (
                  <span id="avatar-hint" className="hint">
                    Paste a link to an image. Leave it empty to show your initials.
                  </span>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="name" className="label">
                Name
              </label>
              <input id="name" type="text" className="input" autoComplete="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} disabled={!loaded} />
            </div>

            <div className="field">
              <label htmlFor="username" className="label">
                Username
              </label>
              {/* PATCH /users/me can't change the username, so it's shown read-only. */}
              <input id="username" type="text" className="input" value={me.data?.username ?? ''} readOnly aria-describedby="username-hint" />
              <span id="username-hint" className="hint">
                Usernames can’t be changed yet.
              </span>
            </div>

            <div className="field">
              <label htmlFor="bio" className="label">
                Bio
              </label>
              <textarea id="bio" rows={3} className="textarea" style={{ height: 96 }} value={bio} onChange={(e) => setBio(e.target.value)} disabled={!loaded} />
            </div>

            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 24 }}>
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
              <button
                type="button"
                onClick={logOut}
                style={{ height: 44, display: 'flex', alignItems: 'center', padding: 0, border: 0, background: 'transparent', color: 'var(--accent-text)', fontSize: 15, fontWeight: 600 }}
              >
                Log out
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

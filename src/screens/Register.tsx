import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { returnPath } from '../auth/RequireAuth'
import { BackIcon } from '../components/Icons'
import { FieldError } from '../components/FieldError'

// The handoff leaves this as [MIN]; the backend only checks the password is
// present. Keep in sync with the backend once it enforces a rule.
export const MIN_PASSWORD_LENGTH = 8

const USERNAME_RE = /^[a-zA-Z0-9._]+$/

type Field = 'email' | 'username' | 'password'
type Errors = Partial<Record<Field, string>>

function suggestionsFor(username: string) {
  const base = username.replace(/[^a-zA-Z0-9._]/g, '').slice(0, 24) || 'snapper'
  const n = () => Math.floor(10 + Math.random() * 90)
  return [`${base}.${n()}`, `${base}_${n()}`]
}

export function Register() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const validate = (): Errors => {
    const e: Errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email address.'
    if (!username.trim()) e.username = 'Choose a username.'
    else if (!USERNAME_RE.test(username.trim())) e.username = 'Use only letters, numbers, dots and underscores.'
    if (password.length < MIN_PASSWORD_LENGTH) e.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    return e
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (busy) return
    const found = validate()
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0] === 'password' ? 'pw' : Object.keys(found)[0])?.focus()
      return
    }
    setBusy(true)
    try {
      const res = await api.register({ email: email.trim(), username: username.trim(), password })
      signIn(res)
      navigate(returnPath(location.state), { replace: true })
    } catch (err) {
      setBusy(false)
      if (err instanceof ApiError && err.status === 409) {
        // The backend reports a conflict on email or username; use its message to tell which.
        const msg = err.message.toLowerCase()
        if (msg.includes('email') && !msg.includes('username')) {
          setErrors({ email: 'An account with that email already exists.' })
          document.getElementById('email')?.focus()
        } else {
          const [a, b] = suggestionsFor(username.trim())
          setErrors({
            username: msg.includes('email')
              ? 'That email or username is already in use.'
              : `That username is taken. Try ${a} or ${b}.`,
          })
          document.getElementById('username')?.focus()
        }
        return
      }
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
    }
  }

  const inputProps = (field: Field, hintId?: string) => ({
    className: 'input',
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `${field}-error` : hintId,
  })

  return (
    <div className="app" style={{ padding: '24px 24px 32px' }}>
      <Link to="/login" state={location.state} aria-label="Back to log in" className="icon-link" style={{ marginLeft: -10 }}>
        <BackIcon />
      </Link>
      <h1 style={{ margin: '16px 0 0', fontFamily: 'var(--display)', fontWeight: 700, fontSize: 32, lineHeight: '38px', letterSpacing: '-0.02em' }}>Create your account</h1>
      <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: '24px', color: 'var(--muted)' }}>Post, follow, scroll. That's all of it.</p>

      <form className="form" style={{ marginTop: 28 }} onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email" className="label">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} {...inputProps('email')} />
          {errors.email && <FieldError id="email-error">{errors.email}</FieldError>}
        </div>
        <div className="field">
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            {...inputProps('username')}
          />
          {errors.username && <FieldError id="username-error">{errors.username}</FieldError>}
        </div>
        <div className="field">
          <label htmlFor="pw" className="label">
            Password
          </label>
          <input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} {...inputProps('password', 'pw-hint')} />
          {errors.password ? (
            <FieldError id="password-error">{errors.password}</FieldError>
          ) : (
            <span id="pw-hint" className="hint">
              At least {MIN_PASSWORD_LENGTH} characters.
            </span>
          )}
        </div>
        {formError && (
          <p role="alert" className="form-error">
            {formError}
          </p>
        )}
        <button type="submit" className={`btn btn-primary${busy ? ' btn-busy' : ''}`} style={{ marginTop: 8 }} disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p style={{ margin: 'auto 0 0', paddingTop: 32, textAlign: 'center', fontSize: 15, color: 'var(--muted)' }}>
        Already on snapp?{' '}
        <Link to="/login" state={location.state} style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
          Log in
        </Link>
      </p>
    </div>
  )
}

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/endpoints'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { returnPath } from '../auth/RequireAuth'
import { LoginTiles } from '../components/Icons'

export function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await api.login({ email: email.trim(), password })
      signIn(res)
      navigate(returnPath(location.state), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError('That email and password don’t match.')
      else setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
      setBusy(false)
    }
  }

  return (
    <div className="app" style={{ padding: '64px 24px 32px' }}>
      <LoginTiles />
      <h1 style={{ margin: '28px 0 0', fontFamily: 'var(--display)', fontWeight: 700, fontSize: 56, lineHeight: '60px', letterSpacing: '-0.04em' }}>
        snapp<span style={{ color: 'var(--accent)' }}>.</span>
      </h1>
      <p style={{ margin: '8px 0 0', fontSize: 17, lineHeight: '24px', color: 'var(--muted)' }}>One picture at a time, from people you follow.</p>

      <form className="form" style={{ marginTop: 36 }} onSubmit={submit} noValidate>
        {/* The backend logs in by email only, so this field asks for email. */}
        <div className="field">
          <label htmlFor="id" className="label">
            Email
          </label>
          <input
            id="id"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="pw" className="label">
            Password
          </label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>
        {error && (
          <p id="login-error" role="alert" className="form-error">
            {error}
          </p>
        )}
        <button type="submit" className={`btn btn-primary${busy ? ' btn-busy' : ''}`} style={{ marginTop: 8 }} disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p style={{ margin: 'auto 0 0', paddingTop: 32, textAlign: 'center', fontSize: 15, color: 'var(--muted)' }}>
        New to snapp?{' '}
        <Link to="/register" state={location.state} style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
          Create an account
        </Link>
      </p>
    </div>
  )
}

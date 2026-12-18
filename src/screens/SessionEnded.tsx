import { Link, useLocation } from 'react-router-dom'
import { LockIcon } from '../components/Icons'

// Shown after any 401. location.state.from is passed on to Login/Register so
// the person returns to where they were.
export function SessionEnded() {
  const location = useLocation()
  return (
    <div className="app" style={{ padding: '24px 24px 32px' }}>
      <p style={{ margin: 0, height: 32, display: 'flex', alignItems: 'center', fontFamily: 'var(--display)', fontWeight: 700, fontSize: 26, letterSpacing: '-0.04em' }}>
        snapp<span style={{ color: 'var(--accent)' }}>.</span>
      </p>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <p aria-hidden="true" className="big-digits" style={{ margin: 0 }}>
            401
          </p>
          <LockIcon />
        </div>
        <h1 className="big-title">Your session has ended</h1>
        <p className="big-body">You've been logged out, usually because it's been a while. Log in again to pick up where you left off.</p>
        <Link to="/login" state={location.state} className="btn btn-primary" style={{ marginTop: 32 }}>
          Log in again
        </Link>
        <Link to="/register" state={location.state} className="btn btn-text" style={{ marginTop: 4 }}>
          Create a new account
        </Link>
      </main>
      <p className="error-code">Error 401 · Unauthorized</p>
    </div>
  )
}

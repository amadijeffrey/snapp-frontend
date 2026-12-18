import { Link } from 'react-router-dom'
import { BackButton, Wordmark } from '../components/Layout'

export function NotFound() {
  return (
    <div className="app">
      <header className="header header--back">
        <BackButton />
        <Wordmark />
      </header>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px 40px' }}>
        <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="big-digits">4</span>
          <svg width="84" height="96" viewBox="0 0 84 96" style={{ display: 'block' }}>
            <rect x="4" y="4" width="76" height="88" rx="18" fill="none" stroke="#16140F" strokeWidth="5" strokeDasharray="10 9" />
            <circle cx="54" cy="32" r="9" fill="#C7361C" />
          </svg>
          <span className="big-digits">4</span>
        </div>
        <h1 className="big-title">Nothing to see here</h1>
        <p className="big-body">This post or profile doesn't exist. It may have been deleted, or the link has a typo.</p>
        <Link to="/" className="btn btn-dark" style={{ marginTop: 32 }}>
          Back to your feed
        </Link>
        <Link to="/search" className="btn btn-text" style={{ marginTop: 4 }}>
          Search snapp
        </Link>
      </main>
      <p className="error-code" style={{ paddingBottom: 32 }}>
        Error 404 · Not found
      </p>
    </div>
  )
}

// Icon paths copied from the design source (screens/*.dc.html).

export function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={active ? 2 : 1.8} strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
    </svg>
  )
}

export function SearchIcon({ active, size = 26, color = 'currentColor' }: { active?: boolean; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? 2.6 : 1.8} strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4.5 4.5" />
    </svg>
  )
}

export function CreateIcon({ active, size = 26 }: { active?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  )
}

export function ProfileIcon({ active }: { active?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d={active ? 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6z' : 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'} />
    </svg>
  )
}

export function BackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function RetryIcon({ size = 18, strokeWidth = 2.2 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5" />
    </svg>
  )
}

export function AlertIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16.5v.5" />
    </svg>
  )
}

export function LockIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C7361C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14.5v2.5" />
    </svg>
  )
}

export function EmptyFeedArt() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block' }}>
      <rect x="10" y="10" width="100" height="100" rx="20" fill="none" stroke="#D3CEC2" strokeWidth="3" strokeDasharray="8 8" />
      <circle cx="74" cy="46" r="11" fill="#C7361C" />
      <path d="M24 92 L48 64 L64 80 L74 70 L96 92Z" fill="#E4E0D6" />
    </svg>
  )
}

export function ErrorArt() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style={{ display: 'block' }}>
      <rect x="10" y="10" width="100" height="100" rx="20" fill="#F7DED6" />
      <path d="M10 74 L44 50 L58 64" fill="none" stroke="#C7361C" strokeWidth="4" strokeLinejoin="round" />
      <path d="M66 58 L76 50 L110 76" fill="none" stroke="#C7361C" strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 22 L56 48 L66 54 L58 98" fill="none" stroke="#F6F4EF" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
}

// Decorative tiles at the top of the login screen.
export function LoginTiles() {
  const style = { display: 'block', borderRadius: 14 }
  return (
    <div aria-hidden="true" style={{ display: 'flex', gap: 8 }}>
      <svg width="72" height="72" viewBox="0 0 100 100" style={style}>
        <rect width="100" height="100" fill="#F2C9A0" />
        <circle cx="62" cy="38" r="15" fill="#C7361C" />
        <path d="M0 72 Q30 56 60 70 T100 64 V100 H0Z" fill="#6E4430" />
      </svg>
      <svg width="72" height="72" viewBox="0 0 100 100" style={style}>
        <rect width="100" height="100" fill="#BFD7E0" />
        <circle cx="50" cy="42" r="13" fill="#F6F4EF" />
        <rect y="62" width="100" height="38" fill="#2F5D73" />
      </svg>
      <svg width="72" height="72" viewBox="0 0 100 100" style={style}>
        <rect width="100" height="100" fill="#1F2A36" />
        <circle cx="74" cy="26" r="8" fill="#E8A93B" />
        <rect x="8" y="50" width="18" height="50" fill="#3C4A5A" />
        <rect x="30" y="36" width="20" height="64" fill="#4A5A6C" />
        <rect x="56" y="56" width="16" height="44" fill="#3C4A5A" />
        <rect x="76" y="44" width="18" height="56" fill="#4A5A6C" />
      </svg>
    </div>
  )
}

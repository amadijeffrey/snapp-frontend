import { useState } from 'react'
import { initialsFor, SELF_TINT, tintFor } from '../lib/avatar'

interface Props {
  username: string
  displayName?: string | null
  avatarUrl?: string | null
  size: 36 | 44 | 84 | 96
  self?: boolean
}

// Large avatars (profile, edit profile) use the display face for initials.
const TEXT: Record<Props['size'], React.CSSProperties> = {
  36: { fontSize: 13 },
  44: { fontSize: 14 },
  84: { fontFamily: 'var(--display)', fontSize: 30, fontWeight: 700 },
  96: { fontFamily: 'var(--display)', fontSize: 34, fontWeight: 700 },
}

// Always decorative: the username is shown as text next to it.
export function Avatar({ username, displayName, avatarUrl, size, self }: Props) {
  const [broken, setBroken] = useState<string | null>(null)
  const tint = self ? SELF_TINT : tintFor(username)
  const showImage = avatarUrl && broken !== avatarUrl

  return (
    <div
      aria-hidden="true"
      className="avatar"
      style={{ width: size, height: size, background: tint.bg, color: tint.fg, ...TEXT[size] }}
    >
      {showImage ? (
        <img src={avatarUrl} alt="" onError={() => setBroken(avatarUrl)} />
      ) : (
        initialsFor(username, displayName)
      )}
    </div>
  )
}

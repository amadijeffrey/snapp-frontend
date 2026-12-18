const TINTS = [
  { bg: '#F7DED6', fg: '#8F2612' },
  { bg: '#DCE6EA', fg: '#234A5C' },
  { bg: '#E3E9D2', fg: '#3F5320' },
]

// The current user's own avatar is drawn in the accent colour.
export const SELF_TINT = { bg: '#C7361C', fg: '#FFFFFF' }

export function tintFor(username: string) {
  let h = 0
  for (let i = 0; i < username.length; i++) h = (h * 31 + username.charCodeAt(i)) >>> 0
  return TINTS[h % TINTS.length]
}

// "Kemi Adebayo" -> KA, "amara.o" -> AO, "sundaydraws" -> SU
export function initialsFor(username: string, displayName?: string | null) {
  const source = displayName?.trim() || username
  const parts = source.split(/[\s._-]+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (parts[0] ?? '?').slice(0, 2).toUpperCase()
}

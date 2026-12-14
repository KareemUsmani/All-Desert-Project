const getInitials = (name) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  return `${parts[0][0]}${parts[1]?.[0] ?? ''}`.toUpperCase()
}

export const normalizeUser = (data = {}, fallbackName = 'User') => {
  const name =
    data.name ||
    data.fullName ||
    data.full_name ||
    data.displayName ||
    data.display_name ||
    [data.firstName || data.first_name, data.lastName || data.last_name].filter(Boolean).join(' ') ||
    data.username ||
    data.userName ||
    data.user_name ||
    data.email?.split('@')[0] ||
    fallbackName

  return {
    name,
    firstName: name.split(' ')[0] || fallbackName,
    email: data.email || '',
    avatar: data.avatar || data.profileImage || data.profile_image || data.image || '',
    role: data.role || '',
    initials: getInitials(name),
  }
}

const readTokenPayload = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

/**
 * Reads the logged-in user from localStorage (saved by the login flow)
 * or from the JWT payload. UI-only: no backend calls.
 *
 * A saved user object is ignored when it belongs to a different account than
 * the current token, so switching accounts never shows the previous user.
 */
export function getLoggedInUser(fallbackName = 'User') {
  const payload = readTokenPayload()
  const payloadEmail = payload?.email?.toLowerCase()

  for (const key of ['user', 'authUser', 'currentUser']) {
    const stored = localStorage.getItem(key) || sessionStorage.getItem(key)
    if (!stored) continue
    try {
      const data = JSON.parse(stored)
      const candidate = data.user ?? data
      const storedEmail = candidate?.email?.toLowerCase()

      if (payloadEmail && storedEmail && storedEmail !== payloadEmail) {
        continue
      }

      return normalizeUser({ ...(payload || {}), ...candidate }, fallbackName)
    } catch {
      // Ignore invalid JSON and fall back to the token.
    }
  }

  if (payload) return normalizeUser(payload, fallbackName)

  return normalizeUser({ name: fallbackName }, fallbackName)
}

export default getLoggedInUser

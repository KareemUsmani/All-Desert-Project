// Shared helpers for the notification pages (UI-only, no backend calls).

export const getReadIds = (key) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const NOTIFICATIONS_UPDATED_EVENT = 'all-desert:notifications-updated'

export const saveReadIds = (key, ids) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
    window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT))
  } catch {
    // Ignore storage errors.
  }
}

export const timeAgo = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 0) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const shortRef = (id = '') => id.slice(-6).toUpperCase()

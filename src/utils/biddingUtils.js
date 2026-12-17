export const readTokenPayload = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

export const getCustomerSession = () => {
  const payload = readTokenPayload()
  if (!payload) return null
  if (payload.exp && payload.exp * 1000 < Date.now()) return null
  if (payload.role !== 'user') return null
  return payload
}

export const formatTimeLeft = (endsAt, now = Date.now()) => {
  const end = new Date(endsAt).getTime()
  if (Number.isNaN(end)) return '—'
  const diff = end - now
  if (diff <= 0) return 'Ended'

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`
  return `${minutes}m ${seconds}s`
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

// Shared helpers and constants for the technician dashboard pages.

export const TECHNICIAN_NAV_ITEMS = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/technician/dashboard' },
  { label: 'My Bookings', icon: 'ri-calendar-check-line', to: '/technician/bookings' },
  { label: 'Notifications', icon: 'ri-notification-3-line', to: '/technician/notifications' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/technician/profile' },
]

export const JOB_STATUSES = ['assigned', 'in-progress', 'completed', 'cancelled']

export const jobStatusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  assigned: 'bg-sky-50 text-sky-600',
  'in-progress': 'bg-violet-50 text-violet-600',
  completed: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
}

export const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as a technician to manage your jobs.'
  }
  return error.response?.data?.message || fallback
}

export const formatStatus = (status = '') => {
  if (!status) return '—'
  return status
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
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

export const shortJobId = (id = '') => id.slice(-6).toUpperCase()

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'T'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export const isSameDay = (value, reference = new Date()) => {
  if (!value) return false
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  )
}

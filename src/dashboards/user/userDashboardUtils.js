// Shared helpers and constants for the customer dashboard pages.

export const USER_NAV_ITEMS = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/user/dashboard' },
  { label: 'My Bookings', icon: 'ri-calendar-check-line', to: '/user/bookings' },
  { label: 'My Orders', icon: 'ri-shopping-bag-3-line', to: '/orders' },
  { label: 'Book Appliance', icon: 'ri-tools-line', to: '/user/book-appliance' },
  { label: 'Notifications', icon: 'ri-notification-3-line', to: '/user/notifications' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/user/profile' },
]

export const BOOKING_STATUSES = [
  'pending',
  'assigned',
  'in-progress',
  'completed',
  'cancelled',
]

export const bookingStatusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  assigned: 'bg-sky-50 text-sky-600',
  'in-progress': 'bg-violet-50 text-violet-600',
  completed: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
}

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]

export const orderStatusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-sky-50 text-sky-600',
  processing: 'bg-violet-50 text-violet-600',
  shipped: 'bg-blue-50 text-blue-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
}

export const APPLIANCE_OPTIONS = [
  'Refrigerator',
  'Washing Machine',
  'Air Conditioner',
  'Microwave',
  'Oven',
  'Dishwasher',
  'Water Dispenser',
  'Other',
]

export const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in to continue.'
  }
  return error.response?.data?.message || fallback
}

export const formatStatus = (status = '') => {
  if (!status) return 'â€”'
  return status
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const formatDate = (value) => {
  if (!value) return 'â€”'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'â€”'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const formatDateTime = (value) => {
  if (!value) return 'â€”'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'â€”'
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export const shortBookingId = (id = '') => id.slice(-6).toUpperCase()

export const shortOrderId = (id = '') => id.slice(-6).toUpperCase()

export const formatMoney = (value = 0) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

export const resolveImageUrl = (image) => {
  const value = (image || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/uploads/') || value.startsWith('uploads/')) {
    return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`
  }
  if (value.startsWith('/')) return value
  return `${API_ORIGIN}/uploads/${value.replace(/^\/+/, '')}`
}

export const todayInputValue = () => {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 10)
}

// Shared helpers for public product pages (Marketplace, Home, Parts, Details).

export const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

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

export const formatPrice = (value) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'â€”'
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export const getCategoryId = (category) => {
  if (!category) return ''
  return typeof category === 'string' ? category : String(category._id || '')
}

export const truncateText = (text, limit = 90) => {
  const value = String(text || '').trim()
  if (value.length <= limit) return value
  return `${value.slice(0, limit).trimEnd()}â€¦`
}

export const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in to continue.'
  }
  return error.response?.data?.message || fallback
}

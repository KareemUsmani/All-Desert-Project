import axiosInstance from '../utils/axiosInstance'
import { getReadIds } from './notificationHelpers'

// Each role keeps its own read state so switching accounts never hides alerts.
export const NOTIFICATION_READ_KEYS = {
  admin: 'admin-notifications-read',
  user: 'user-notifications-read',
  technician: 'technician-notifications-read',
}

const isSameDay = (value, reference = new Date()) => {
  if (!value) return false
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  )
}

const safeGet = async (url) => {
  try {
    const response = await axiosInstance.get(url)
    return response.data
  } catch {
    return null
  }
}

const buildNotificationIds = (role, data) => {
  if (role === 'admin') {
    const ids = []
    const orders = data?.orders || []
    const pendingTechnicians = data?.pendingTechnicians || []
    const products = data?.products || []
    const activities = data?.activities || []

    orders
      .filter((order) => order.status === 'pending')
      .forEach((order) => ids.push(`order-${order._id}`))

    pendingTechnicians.forEach((technician) => ids.push(`technician-${technician._id}`))

    products
      .filter((product) => Number(product.stock) <= 5)
      .forEach((product) => ids.push(`product-${product._id}`))

    activities.forEach((activity) => ids.push(`activity-${activity._id}`))

    return ids
  }

  if (role === 'technician') {
    const ids = []
    const bookings = data?.bookings || []

    bookings.forEach((booking) => {
      if (booking.status === 'assigned') {
        ids.push(`job-${booking._id}`)
      }

      if (
        isSameDay(booking.bookingDate) &&
        ['assigned', 'in-progress'].includes(booking.status)
      ) {
        ids.push(`today-${booking._id}`)
      }

      if (booking.status !== 'assigned') {
        ids.push(`status-${booking._id}-${booking.status}`)
      }
    })

    return ids
  }

  const ids = []
  const bookings = data?.bookings || []

  bookings.forEach((booking) => {
    ids.push(`booking-${booking._id}`)
    if (booking.status !== 'pending') {
      ids.push(`status-${booking._id}-${booking.status}`)
    }
  })

  return ids
}

const fetchNotificationData = async (role) => {
  if (role === 'admin') {
    const [orders, pendingTechnicians, products, activities] = await Promise.all([
      safeGet('/orders'),
      safeGet('/admin/pending-approvals'),
      safeGet('/products'),
      safeGet('/admin/recent-activity'),
    ])

    return {
      orders: orders?.orders || [],
      pendingTechnicians: pendingTechnicians?.technicians || [],
      products: products?.products || [],
      activities: activities?.activities || [],
    }
  }

  if (role === 'technician') {
    const response = await safeGet('/bookings/my-assigned-bookings')
    return { bookings: response?.bookings || [] }
  }

  const response = await safeGet('/bookings/my-bookings')
  return { bookings: response?.bookings || [] }
}

export const fetchUnreadNotificationCount = async (role) => {
  const readKey = NOTIFICATION_READ_KEYS[role]
  if (!readKey) return 0

  const data = await fetchNotificationData(role)
  const ids = buildNotificationIds(role, data)
  const readIds = new Set(getReadIds(readKey))

  return ids.filter((id) => !readIds.has(id)).length
}

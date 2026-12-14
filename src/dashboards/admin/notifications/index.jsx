import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import '../admin-list.css'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/admin/dashboard' },
  { label: 'Users', icon: 'ri-group-line', to: '/admin/users' },
  { label: 'Technicians', icon: 'ri-user-settings-line', to: '/admin/technicians' },
  { label: 'Products', icon: 'ri-store-3-line', to: '/admin/products' },
  { label: 'Orders', icon: 'ri-shopping-bag-3-line', to: '/admin/orders' },
  { label: 'Bookings', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
  { label: 'Revenue', icon: 'ri-line-chart-line', to: '/admin/revenue' },
]

const READ_KEY = 'admin-notifications-read'

const typeMeta = {
  orders: {
    label: 'Orders',
    icon: 'ri-shopping-bag-3-line',
    tone: 'bg-amber-50 text-amber-600',
  },
  technicians: {
    label: 'Technicians',
    icon: 'ri-user-settings-line',
    tone: 'bg-violet-50 text-violet-600',
  },
  products: {
    label: 'Products',
    icon: 'ri-store-3-line',
    tone: 'bg-rose-50 text-rose-600',
  },
  activity: {
    label: 'Activity',
    icon: 'ri-user-add-line',
    tone: 'bg-sky-50 text-sky-600',
  },
}

const getReadIds = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(READ_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const saveReadIds = (ids) => {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage errors.
  }
}

const shortOrderId = (id = '') => id.slice(-6).toUpperCase()

const timeAgo = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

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

const activityTitle = (action) => {
  if (action === 'USER_REGISTERED') return 'New account registered'
  return 'Account activity'
}

function AdminNotifications() {
  const [orders, setOrders] = useState([])
  const [pendingTechnicians, setPendingTechnicians] = useState([])
  const [products, setProducts] = useState([])
  const [activities, setActivities] = useState([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [readIds, setReadIds] = useState(() => getReadIds())
  const [activeFilter, setActiveFilter] = useState('all')

  async function fetchNotifications(silent = false) {
    if (!silent) setLoading(true)

    const safeGet = async (url) => {
      try {
        const response = await axiosInstance.get(url)
        return response.data
      } catch (error) {
        console.error(`Notifications API error (${url}):`, error)
        return null
      }
    }

    const [ordersData, pendingData, productsData, activityData] = await Promise.all([
      safeGet('/orders'),
      safeGet('/admin/pending-approvals'),
      safeGet('/products'),
      safeGet('/admin/recent-activity'),
    ])

    if (!ordersData && !pendingData && !productsData && !activityData) {
      setLoadError('Notifications load nahi ho sakin. Please try again.')
    } else {
      setLoadError('')
    }

    setOrders(ordersData?.orders || [])
    setPendingTechnicians(pendingData?.technicians || [])
    setProducts(productsData?.products || [])
    setActivities(activityData?.activities || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const allItems = useMemo(() => {
    const items = []

    orders
      .filter((order) => order.status === 'pending')
      .forEach((order) => {
        items.push({
          id: `order-${order._id}`,
          type: 'orders',
          title: 'New order awaiting action',
          description: `#${shortOrderId(order._id)} from ${
            order.user?.username || 'a customer'
          } — $${Number(order.totalAmount || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
          time: order.createdAt,
          to: '/admin/orders',
          actionLabel: 'Review order',
        })
      })

    pendingTechnicians.forEach((technician) => {
      items.push({
        id: `technician-${technician._id}`,
        type: 'technicians',
        title: 'Technician approval pending',
        description: `${technician.user?.username || 'A technician'} is waiting for approval.`,
        time: technician.createdAt,
        to: '/admin/technicians',
        actionLabel: 'Review technician',
      })
    })

    products
      .filter((product) => Number(product.stock) <= 5)
      .forEach((product) => {
        const stock = Number(product.stock) || 0
        items.push({
          id: `product-${product._id}`,
          type: 'products',
          title: stock <= 0 ? 'Product out of stock' : 'Low stock alert',
          description: `${product.name} — ${stock} left in stock.`,
          time: product.updatedAt || product.createdAt,
          to: '/admin/products',
          actionLabel: 'Manage product',
        })
      })

    activities.forEach((activity) => {
      items.push({
        id: `activity-${activity._id}`,
        type: 'activity',
        title: activityTitle(activity.action),
        description: activity.description,
        time: activity.createdAt,
        to: '/admin/users',
        actionLabel: 'View users',
      })
    })

    return items.sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    )
  }, [orders, pendingTechnicians, products, activities])

  const visibleItems = useMemo(
    () =>
      activeFilter === 'all'
        ? allItems
        : allItems.filter((item) => item.type === activeFilter),
    [allItems, activeFilter]
  )

  const unreadCount = allItems.filter((item) => !readIds.includes(item.id)).length

  const filters = [
    { key: 'all', label: 'All', count: allItems.length },
    ...Object.keys(typeMeta).map((key) => ({
      key,
      label: typeMeta[key].label,
      count: allItems.filter((item) => item.type === key).length,
    })),
  ]

  function markRead(id) {
    setReadIds((current) => {
      if (current.includes(id)) return current
      const next = [...current, id]
      saveReadIds(next)
      return next
    })
  }

  function markAllRead() {
    const next = Array.from(new Set([...readIds, ...allItems.map((item) => item.id)]))
    saveReadIds(next)
    setReadIds(next)
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search..."
    >
      <PageBanner title="Notifications" />

      <div className="mx-auto max-w-[64rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Notifications" className="admin-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Notifications
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {unreadCount}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Pending orders, technician approvals, stock alerts and account activity.
              </p>
            </div>

            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="ri-check-double-line text-base" aria-hidden="true" />
              Mark all as read
            </button>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-gray-100 px-5 py-3">
            {filters.map((filter) => {
              const active = activeFilter === filter.key
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#F7CF21] text-gray-950'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {filter.label}
                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      active ? 'bg-gray-950/10 text-gray-800' : 'bg-white text-gray-500'
                    }`}
                  >
                    {filter.count}
                  </span>
                </button>
              )
            })}
          </div>

          {loading ? (
            <div className="space-y-4 px-5 py-6">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="py-14 text-center">
              <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
              <button
                type="button"
                onClick={() => fetchNotifications()}
                className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : visibleItems.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {visibleItems.map((item) => {
                const meta = typeMeta[item.type]
                const unread = !readIds.includes(item.id)

                return (
                  <li key={item.id} className="flex gap-3 px-5 py-4">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.tone}`}
                    >
                      <i className={`${meta.icon} text-lg`} aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-950">{item.title}</p>
                          <p className="mt-0.5 text-sm text-gray-500">{item.description}</p>
                          <p className="mt-1 text-xs text-gray-400">{timeAgo(item.time)}</p>
                        </div>
                        {unread && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F7CF21] ring-4 ring-[#F7CF21]/20"
                            aria-label="Unread"
                          />
                        )}
                      </div>

                      <Link
                        to={item.to}
                        onClick={() => markRead(item.id)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
                      >
                        {item.actionLabel}
                        <i className="ri-arrow-right-line" aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                <i className="ri-notification-off-line" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-gray-900">
                {allItems.length === 0 ? "You're all caught up" : 'Nothing in this category'}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {allItems.length === 0
                  ? 'New orders, approvals and stock alerts will appear here.'
                  : 'Try another notification category.'}
              </p>
            </div>
          )}

          {!loading && !loadError && visibleItems.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-700">{visibleItems.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{allItems.length}</span> notifications
              {unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-[#FBEBA0]/70 px-2 py-0.5 font-semibold text-[#7a6a2e]">
                  {unreadCount} unread
                </span>
              )}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}

export default AdminNotifications

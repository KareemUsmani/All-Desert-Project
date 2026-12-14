import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import {
  getReadIds,
  saveReadIds,
  shortRef,
  timeAgo,
} from '../../notificationHelpers'
import {
  USER_NAV_ITEMS,
  formatDate,
  getApiError,
} from '../userDashboardUtils'
import '../user-dashboard.css'

const READ_KEY = 'user-notifications-read'

const typeMeta = {
  bookings: {
    label: 'Bookings',
    icon: 'ri-calendar-check-line',
    tone: 'bg-sky-50 text-sky-600',
  },
  updates: {
    label: 'Updates',
    icon: 'ri-refresh-line',
    tone: 'bg-emerald-50 text-emerald-600',
  },
}

const statusTitles = {
  assigned: 'Technician assigned',
  'in-progress': 'Repair in progress',
  completed: 'Service completed',
  cancelled: 'Booking cancelled',
}

const statusDescriptions = (booking, label) => {
  switch (booking.status) {
    case 'assigned':
      return `${booking.technician?.username || 'A technician'} will handle your ${label} repair on ${formatDate(booking.bookingDate)}.`
    case 'in-progress':
      return `The technician has started working on your ${label}.`
    case 'completed':
      return `Your ${label} repair has been completed. You can review the booking details.`
    case 'cancelled':
      return `Booking #${shortRef(booking._id)} for ${label} was cancelled.`
    default:
      return `Booking #${shortRef(booking._id)} for ${label} is pending assignment.`
  }
}

function UserNotifications() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [readIds, setReadIds] = useState(() => getReadIds(READ_KEY))
  const [activeFilter, setActiveFilter] = useState('all')

  async function fetchNotifications(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/bookings/my-bookings')
      if (response.data.success) {
        setBookings(response.data.bookings || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Notifications load nahi ho sakin.')
      }
    } catch (error) {
      console.error('Notifications API Error:', error)
      setLoadError(getApiError(error, 'Notifications load nahi ho sakin. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const allItems = useMemo(() => {
    const items = []

    bookings.forEach((booking) => {
      const label = booking.appliance || 'appliance'
      const updatedAt = booking.updatedAt || booking.createdAt

      items.push({
        id: `booking-${booking._id}`,
        type: 'bookings',
        title: 'Booking request created',
        description: `#${shortRef(booking._id)} for ${label} — scheduled for ${formatDate(booking.bookingDate)}.`,
        time: booking.createdAt,
        to: '/user/bookings',
        actionLabel: 'View booking',
      })

      if (booking.status !== 'pending') {
        items.push({
          id: `status-${booking._id}-${booking.status}`,
          type: 'updates',
          title: statusTitles[booking.status] || 'Booking updated',
          description: statusDescriptions(booking, label),
          time: updatedAt,
          to: '/user/bookings',
          actionLabel: 'Open booking',
        })
      }
    })

    return items.sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    )
  }, [bookings])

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
      saveReadIds(READ_KEY, next)
      return next
    })
  }

  function markAllRead() {
    const next = Array.from(new Set([...readIds, ...allItems.map((item) => item.id)]))
    saveReadIds(READ_KEY, next)
    setReadIds(next)
  }

  return (
    <DashboardShell
      panelTitle="Customer Panel"
      roleLabel="Customer"
      fallbackName="Customer"
      navItems={USER_NAV_ITEMS}
      searchPlaceholder="Search notifications..."
    >
      <PageBanner title="Notifications" />

      <div className="mx-auto max-w-[64rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Notifications" className="user-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Notifications
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {unreadCount}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Booking requests, technician assignments and service updates.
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
                {allItems.length === 0 ? 'No notifications yet' : 'Nothing in this category'}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {allItems.length === 0
                  ? 'Booking updates will appear here once you request a repair.'
                  : 'Try another notification category.'}
              </p>
              {allItems.length === 0 && (
                <Link
                  to="/user/book-appliance"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  <i className="ri-add-line" aria-hidden="true" />
                  Book Appliance
                </Link>
              )}
            </div>
          )}

          {!loading && !loadError && visibleItems.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-700">{visibleItems.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{allItems.length}</span>{' '}
              notifications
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

export default UserNotifications

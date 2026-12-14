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
  TECHNICIAN_NAV_ITEMS,
  formatDate,
  getApiError,
  isSameDay,
} from '../technicianDashboardUtils'
import '../technician-dashboard.css'

const READ_KEY = 'technician-notifications-read'

const typeMeta = {
  jobs: {
    label: 'New Jobs',
    icon: 'ri-tools-line',
    tone: 'bg-sky-50 text-sky-600',
  },
  schedule: {
    label: 'Schedule',
    icon: 'ri-calendar-event-line',
    tone: 'bg-amber-50 text-amber-600',
  },
  updates: {
    label: 'Updates',
    icon: 'ri-refresh-line',
    tone: 'bg-emerald-50 text-emerald-600',
  },
}

const statusTitles = {
  'in-progress': 'Job in progress',
  completed: 'Job completed',
  cancelled: 'Job cancelled',
}

const statusDescriptions = (booking) => {
  const label = booking.appliance || 'appliance'
  const customer = booking.user?.username || 'the customer'

  switch (booking.status) {
    case 'in-progress':
      return `You started the ${label} repair for ${customer}. Keep the customer updated.`
    case 'completed':
      return `${label} repair for ${customer} has been marked as completed.`
    case 'cancelled':
      return `Job #${shortRef(booking._id)} for ${customer} was cancelled.`
    default:
      return `Job #${shortRef(booking._id)} for ${customer}.`
  }
}

function TechnicianNotifications() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [readIds, setReadIds] = useState(() => getReadIds(READ_KEY))
  const [activeFilter, setActiveFilter] = useState('all')

  async function fetchNotifications(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/bookings/my-assigned-bookings')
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
      const customer = booking.user?.username || 'a customer'
      const updatedAt = booking.updatedAt || booking.createdAt

      if (booking.status === 'assigned') {
        items.push({
          id: `job-${booking._id}`,
          type: 'jobs',
          title: 'New job assigned',
          description: `${label} repair for ${customer} — scheduled for ${formatDate(booking.bookingDate)}.`,
          time: updatedAt,
          to: '/technician/bookings',
          actionLabel: 'View job',
        })
      }

      if (
        isSameDay(booking.bookingDate) &&
        ['assigned', 'in-progress'].includes(booking.status)
      ) {
        items.push({
          id: `today-${booking._id}`,
          type: 'schedule',
          title: 'Job scheduled for today',
          description: `${label} for ${customer} at ${booking.address || 'the customer address'}.`,
          time: booking.bookingDate,
          to: '/technician/bookings',
          actionLabel: 'Open today\u2019s job',
        })
      }

      if (booking.status !== 'assigned') {
        items.push({
          id: `status-${booking._id}-${booking.status}`,
          type: 'updates',
          title: statusTitles[booking.status] || 'Job updated',
          description: statusDescriptions(booking),
          time: updatedAt,
          to: '/technician/bookings',
          actionLabel: 'Open job',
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
      panelTitle="Technician Panel"
      roleLabel="Technician"
      fallbackName="Technician"
      navItems={TECHNICIAN_NAV_ITEMS}
      searchPlaceholder="Search notifications..."
    >
      <PageBanner title="Notifications" />

      <div className="mx-auto max-w-[64rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Notifications" className="technician-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Notifications
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {unreadCount}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                New job assignments, today&apos;s schedule and status updates.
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
                  ? 'New jobs assigned by the admin will appear here.'
                  : 'Try another notification category.'}
              </p>
              {allItems.length === 0 && (
                <Link
                  to="/technician/bookings"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  <i className="ri-calendar-check-line" aria-hidden="true" />
                  My Bookings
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

export default TechnicianNotifications

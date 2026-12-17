import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../components/dashboard-shell'
import PageBanner from '../../components/page-banner'
import axiosInstance from '../../utils/axiosInstance'
import { getLoggedInUser } from '../../utils/getLoggedInUser'
import UserAvatar from './user-avatar'
import {
  USER_NAV_ITEMS,
  bookingStatusStyles,
  formatDate,
  formatMoney,
  formatStatus,
  getApiError,
  orderStatusStyles,
  resolveImageUrl,
  shortBookingId,
  shortOrderId,
} from './userDashboardUtils'
import './user-dashboard.css'

const quickActions = [
  {
    label: 'Book an Appliance Repair',
    description: 'Schedule a technician visit',
    icon: 'ri-tools-line',
    to: '/user/book-appliance',
  },
  {
    label: 'My Bookings',
    description: 'Track all your service requests',
    icon: 'ri-calendar-check-line',
    to: '/user/bookings',
  },
  {
    label: 'My Orders',
    description: 'Track your marketplace purchases',
    icon: 'ri-shopping-bag-3-line',
    to: '/orders',
  },
  {
    label: 'Edit My Profile',
    description: 'Update your name and picture',
    icon: 'ri-user-settings-line',
    to: '/user/profile',
  },
  {
    label: 'Shop Marketplace',
    description: 'Browse appliances and parts',
    icon: 'ri-store-3-line',
    to: '/market-place',
  },
]

function StatCard({ icon, label, value, tone = 'default' }) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm sm:p-5 ${
        tone === 'accent' ? 'border-[#F7CF21]/60 bg-[#FFF9DE]' : 'border-gray-200 bg-white'
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
        <i className={icon} aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-bold text-gray-950">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
    </div>
  )
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        bookingStatusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function OrderStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        orderStatusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function UserDashboard() {
  const [cachedUser] = useState(() => getLoggedInUser())
  const [profile, setProfile] = useState(null)
  const [bookings, setBookings] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [bookingsError, setBookingsError] = useState('')
  const [ordersError, setOrdersError] = useState('')

  async function fetchDashboard(silent = false) {
    if (!silent) setLoading(true)

    const [profileResult, bookingsResult, ordersResult] = await Promise.allSettled([
      axiosInstance.get('/auth/profile'),
      axiosInstance.get('/bookings/my-bookings'),
      axiosInstance.get('/orders/my-order'),
    ])

    if (profileResult.status === 'fulfilled') {
      setProfile(profileResult.value.data?.user || null)
      setProfileError('')
    } else {
      console.error('Profile API Error:', profileResult.reason)
      setProfileError(
        getApiError(profileResult.reason, 'Profile details load nahi ho sakin.')
      )
    }

    if (bookingsResult.status === 'fulfilled') {
      setBookings(bookingsResult.value.data?.bookings || [])
      setBookingsError('')
    } else {
      console.error('Bookings API Error:', bookingsResult.reason)
      setBookingsError(
        getApiError(bookingsResult.reason, 'Bookings load nahi ho sakin.')
      )
    }

    if (ordersResult.status === 'fulfilled') {
      setOrders(ordersResult.value.data?.orders || [])
      setOrdersError('')
    } else {
      console.error('Orders API Error:', ordersResult.reason)
      setOrdersError(
        getApiError(ordersResult.reason, 'Orders load nahi ho sakin.')
      )
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const stats = useMemo(() => {
    const count = (status) => bookings.filter((booking) => booking.status === status).length

    return {
      total: bookings.length,
      pending: count('pending'),
      active: count('assigned') + count('in-progress'),
      completed: count('completed'),
    }
  }, [bookings])

  const orderStats = useMemo(() => {
    const count = (statuses) =>
      orders.filter((order) => statuses.includes(order.status)).length

    return {
      total: orders.length,
      active: count(['pending', 'confirmed', 'processing', 'shipped']),
      delivered: count(['delivered']),
    }
  }, [orders])

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings])
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders])

  const upcomingBooking = useMemo(() => {
    const active = bookings.filter((booking) =>
      ['pending', 'assigned', 'in-progress'].includes(booking.status)
    )
    if (active.length === 0) return null

    const now = Date.now()
    const future = active
      .filter((booking) => new Date(booking.bookingDate).getTime() >= now)
      .sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate))

    return future[0] || active[0]
  }, [bookings])

  const displayName = profile?.username || cachedUser.name || 'Customer'
  const displayEmail = profile?.email || cachedUser.email || '—'

  return (
    <DashboardShell
      panelTitle="Customer Panel"
      roleLabel="Customer"
      fallbackName="Customer"
      navItems={USER_NAV_ITEMS}
      searchPlaceholder="Search dashboard..."
    >
      <PageBanner title="Dashboard" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Profile strip */}
        <section className="user-list-card p-5 sm:p-6">
          {loading ? (
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 animate-pulse rounded-full bg-gray-100" />
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-56 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <UserAvatar
                  user={{ username: displayName, image: profile?.image }}
                  sizeClass="h-16 w-16 text-lg sm:h-20 sm:w-20"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-gray-950 sm:text-2xl">
                    {displayName}
                  </h2>
                  <p className="truncate text-sm text-gray-500">{displayEmail}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                    <span className="rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-600">
                      Customer
                    </span>
                    <span>Joined {formatDate(profile?.createdAt)}</span>
                    {profile?.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-600">
                        <i className="ri-verified-badge-line" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  {profileError && (
                    <p className="mt-2 text-xs text-red-500">{profileError}</p>
                  )}
                </div>
              </div>

              <Link
                to="/user/profile"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a]"
              >
                Edit Profile
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        {/* Stats */}
        <section
          aria-label="Account summary"
          className="grid grid-cols-2 gap-4 xl:grid-cols-4"
        >
          <StatCard
            icon="ri-calendar-check-line"
            label="Total Bookings"
            value={loading ? '...' : stats.total}
            tone="accent"
          />
          <StatCard icon="ri-time-line" label="Pending" value={loading ? '...' : stats.pending} />
          <StatCard
            icon="ri-tools-line"
            label="In Progress"
            value={loading ? '...' : stats.active}
          />
          <StatCard
            icon="ri-checkbox-circle-line"
            label="Completed"
            value={loading ? '...' : stats.completed}
          />
        </section>

        {/* Recent marketplace orders */}
        <section className="user-list-card" aria-label="Recent orders">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-950">Recent Orders</h2>
                {!loading && orders.length > 0 && (
                  <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                    {orderStats.total}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Your latest marketplace purchases and delivery status.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!loading && orders.length > 0 && (
                <div className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
                  <span className="rounded-full bg-gray-50 px-2.5 py-1 font-medium">
                    {orderStats.active} active
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-600">
                    {orderStats.delivered} delivered
                  </span>
                </div>
              )}
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
              >
                View all
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 px-5 py-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-10 animate-pulse rounded bg-gray-100" />
              ))}
            </div>
          ) : ordersError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-red-600">
              <span className="flex items-center gap-2">
                <i className="ri-error-warning-line" aria-hidden="true" />
                {ordersError}
              </span>
              <button
                type="button"
                onClick={() => fetchDashboard()}
                className="font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                <i className="ri-shopping-bag-3-line" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-gray-900">No orders yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Shop appliances and parts, and your orders will appear here.
              </p>
              <Link
                to="/market-place"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
              >
                <i className="ri-store-3-line" aria-hidden="true" />
                Shop Marketplace
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="user-list-table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Items</th>
                    <th scope="col">Placed</th>
                    <th scope="col">Total</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const items = order.items || []
                    const firstItem = items[0]
                    const extraCount = Math.max(0, items.length - 1)
                    const imageUrl = resolveImageUrl(firstItem?.product?.image)

                    return (
                      <tr key={order._id}>
                        <td className="whitespace-nowrap font-semibold text-gray-900">
                          #{shortOrderId(order._id)}
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={firstItem?.product?.name || 'Product'}
                                className="h-10 w-10 shrink-0 rounded-lg border border-gray-200 object-cover"
                              />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400">
                                <i className="ri-image-line" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="max-w-[16rem] truncate text-sm font-medium text-gray-900">
                                {firstItem?.product?.name || 'Product unavailable'}
                              </p>
                              <p className="text-xs text-gray-400">
                                Qty {firstItem?.quantity || 0}
                                {extraCount > 0 ? ` • +${extraCount} more` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap text-gray-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap font-semibold text-gray-900">
                          {formatMoney(order.totalAmount)}
                        </td>
                        <td>
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td>
                          <div className="flex justify-end">
                            <Link
                              to="/orders"
                              aria-label={`View order ${shortOrderId(order._id)}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                            >
                              <i className="ri-eye-line text-base" aria-hidden="true" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {bookingsError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            <span className="flex items-center gap-2">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {bookingsError}
            </span>
            <button
              type="button"
              onClick={() => fetchDashboard()}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          {/* Recent bookings */}
          <section className="user-list-card xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-950">Recent Bookings</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your latest appliance repair requests.
                </p>
              </div>
              <Link
                to="/user/bookings"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
              >
                View all
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 px-5 py-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-10 animate-pulse rounded bg-gray-100" />
                ))}
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="py-16 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                  <i className="ri-calendar-check-line" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-gray-900">No bookings yet</p>
                <p className="mt-1 text-xs text-gray-500">
                  Book a technician and your requests will appear here.
                </p>
                <Link
                  to="/user/book-appliance"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  <i className="ri-add-line" aria-hidden="true" />
                  Book Appliance
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="user-list-table">
                  <thead>
                    <tr>
                      <th scope="col">Booking</th>
                      <th scope="col">Appliance</th>
                      <th scope="col">Scheduled</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr key={booking._id}>
                        <td className="whitespace-nowrap font-semibold text-gray-900">
                          #{shortBookingId(booking._id)}
                        </td>
                        <td>
                          <p className="text-sm font-medium text-gray-900">
                            {booking.appliance || '—'}
                          </p>
                          <p className="max-w-[16rem] truncate text-xs text-gray-400">
                            {booking.problem || '—'}
                          </p>
                        </td>
                        <td className="whitespace-nowrap text-gray-600">
                          {formatDate(booking.bookingDate)}
                        </td>
                        <td>
                          <StatusBadge status={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="space-y-6">
            {/* Upcoming service */}
            <section className="user-list-card p-5">
              <h2 className="text-lg font-semibold text-gray-950">Upcoming Service</h2>

              {loading ? (
                <div className="mt-4 h-40 animate-pulse rounded-lg bg-gray-100" />
              ) : upcomingBooking ? (
                <div className="mt-4 rounded-xl border border-[#F7CF21]/50 bg-[#FFF9DE] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7a6a2e]">
                      <i className="ri-calendar-event-line" aria-hidden="true" />
                      {formatDate(upcomingBooking.bookingDate)}
                    </span>
                    <StatusBadge status={upcomingBooking.status} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-gray-950">
                    {upcomingBooking.appliance || 'Appliance repair'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-600">
                    {upcomingBooking.problem || '—'}
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-gray-500">
                    <i className="ri-map-pin-line mt-0.5" aria-hidden="true" />
                    <span className="line-clamp-2">{upcomingBooking.address || '—'}</span>
                  </p>
                  {upcomingBooking.technician?.username && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <i className="ri-user-settings-line" aria-hidden="true" />
                      {upcomingBooking.technician.username}
                    </p>
                  )}
                  <Link
                    to="/user/bookings"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] hover:text-gray-900"
                  >
                    Manage booking
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-xl bg-[#FBEBA0]/60 px-4 py-8 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#7a6a2e]">
                    <i className="ri-calendar-check-line" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-gray-900">
                    No upcoming appointments
                  </p>
                  <p className="mt-1 text-xs text-gray-600">
                    Book a technician whenever you need a repair.
                  </p>
                  <Link
                    to="/user/book-appliance"
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2 text-xs font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                  >
                    Book a Repair
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </section>

            {/* Quick actions */}
            <section className="user-list-card">
              <h2 className="border-b border-gray-100 px-5 py-4 text-lg font-semibold text-gray-950">
                Quick Actions
              </h2>
              <ul>
                {quickActions.map((action) => (
                  <li key={action.label}>
                    <Link
                      to={action.to}
                      className="group flex items-center gap-3 border-b border-gray-100 px-5 py-3.5 transition hover:bg-gray-50 last:border-0"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
                        <i className={action.icon} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-gray-900">
                          {action.label}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                          {action.description}
                        </span>
                      </span>
                      <i
                        className="ri-arrow-right-line text-gray-400 transition group-hover:text-orange-500"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default UserDashboard

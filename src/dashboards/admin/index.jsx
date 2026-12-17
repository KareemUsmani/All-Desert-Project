import { Link } from 'react-router-dom'
import DashboardShell from '../../components/dashboard-shell'
import PageBanner from '../../components/page-banner'
import { useEffect, useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/admin/dashboard' },
  { label: 'Users', icon: 'ri-group-line', to: '/admin/users' },
  { label: 'Technicians', icon: 'ri-user-settings-line', to: '/admin/technicians' },
  { label: 'Products', icon: 'ri-store-3-line', to: '/admin/products' },
  { label: 'Orders', icon: 'ri-shopping-bag-3-line', to: '/admin/orders' },
  { label: 'Bookings', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
  { label: 'Revenue', icon: 'ri-line-chart-line', to: '/admin/revenue' },
  { label: 'Messages', icon: 'ri-mail-line', to: '/admin/messages' },
  { label: 'Reviews', icon: 'ri-star-line', to: '/admin/reviews' },
  { label: 'Bidding', icon: 'ri-hammer-line', to: '/admin/bidding' },
]

const quickActions = [
  { label: 'Add Product', description: 'Create a new listing', icon: 'ri-add-box-line', to: '/admin/products?add=1' },
  { label: 'Add Technician', description: 'Register a technician', icon: 'ri-user-add-line', to: '/admin/technicians' },
  { label: 'Manage Bookings', description: 'Assign technicians to repair requests', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
  { label: 'Manage Users', description: 'View and edit accounts', icon: 'ri-group-line', to: '/admin/users' },
]

const bookingStatusStyles = {
  pending: 'bg-amber-100 text-amber-700',
  assigned: 'bg-sky-100 text-sky-700',
  'in-progress': 'bg-violet-100 text-violet-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}

const formatBookingStatus = (status = '') =>
  status
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

const formatMoney = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTechnicians: 0,
    totalProducts: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingRevenue: 0,
  })

  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)
  const [activities, setActivities] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)


  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await axiosInstance.get('/admin/dashboard')

        if (response.data.success) {
          setStats(response.data.stats)
        }
      } catch (error) {
        console.error('Dashboard API Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardStats()
  }, [])

  useEffect(() => {
    const fetchRecentBookings = async () => {
      try {
        const response = await axiosInstance.get('/bookings')

        if (response.data.success) {
          setBookings(response.data.bookings)
        }
      } catch (error) {
        console.error('Bookings API Error:', error)
      } finally {
        setBookingsLoading(false)
      }
    }

    fetchRecentBookings()
  }, [])


  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        const response = await axiosInstance.get('/admin/recent-activity')

        if (response.data.success) {
          setActivities(response.data.activities)
        }
      } catch (error) {
        console.error('Recent Activity API Error:', error)
      } finally {
        setActivityLoading(false)
      }
    }

    fetchRecentActivity()
  }, [])


  const dashboardStats = [
    { label: 'Total Users', value: stats.totalUsers, icon: 'ri-group-line' },
    { label: 'Technicians', value: stats.totalTechnicians, icon: 'ri-user-settings-line' },
    { label: 'Products', value: stats.totalProducts, icon: 'ri-store-3-line' },
    { label: 'Bookings', value: stats.totalBookings, icon: 'ri-calendar-check-line' },
    { label: 'Active Bids', value: '0', icon: 'ri-auction-line' },
    { label: 'Revenue', value: formatMoney(stats.totalRevenue), icon: 'ri-wallet-3-line' },
  ]

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search dashboard..."
    >
      <PageBanner title="Admin Dashboard" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <section aria-label="Dashboard summary" className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {dashboardStats.map((stat) => (
            <div key={stat.label} className="rounded border border-gray-300 bg-white p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded bg-[#FBEBA0] text-base text-[#7a6a2e]">
                <i className={stat.icon} aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-bold text-gray-950">
                {loading ? '...' : stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-gray-500">{stat.label}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-3">
          {/* Recent bookings */}
          <section className="overflow-hidden rounded border border-gray-300 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-gray-950">Recent Bookings</h2>
                <p className="text-xs text-gray-500">Latest appliance repair requests from customers.</p>
              </div>
              <Link
                to="/admin/bookings"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 transition hover:text-orange-500"
              >
                View all
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Booking</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Appliance</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Scheduled</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsLoading ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-14 text-center">
                        Loading bookings...
                      </td>
                    </tr>
                  ) : bookings.length > 0 ? (
                    bookings.slice(0, 5).map((booking) => (
                      <tr key={booking._id} className="border-t border-gray-100">
                        <td className="px-5 py-4 font-medium text-gray-900">
                          #{booking._id.slice(-6)}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {booking.user?.username || 'N/A'}
                          <p className="text-xs text-gray-400">
                            {booking.user?.email || ''}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {booking.appliance}
                          <p className="max-w-[14rem] truncate text-xs text-gray-400">
                            {booking.problem}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              bookingStatusStyles[booking.status] ||
                              'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {formatBookingStatus(booking.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {new Date(booking.bookingDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-14 text-center">
                        <p className="text-sm font-medium text-gray-500">
                          No bookings yet
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick actions */}
          <section className="rounded border border-gray-300 bg-white">
            <h2 className="border-b border-gray-200 px-5 py-4 text-base font-semibold text-gray-950">Quick Actions</h2>
            <ul>
              {quickActions.map((action) => (
                <li key={action.label}>
                  <Link
                    to={action.to}
                    className="group flex items-center gap-3 border-b border-gray-100 px-5 py-3.5 transition hover:bg-gray-50 last:border-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#FBEBA0] text-base text-[#7a6a2e]">
                      <i className={action.icon} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-gray-900">{action.label}</span>
                      <span className="block truncate text-xs text-gray-500">{action.description}</span>
                    </span>
                    <i className="ri-arrow-right-line text-gray-400 transition group-hover:text-orange-500" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Activity */}
          <section className="rounded border border-gray-300 bg-white xl:col-span-2">
            <h2 className="border-b border-gray-200 px-5 py-4 text-base font-semibold text-gray-950">
              Recent Activity
            </h2>

            <div className="px-5 py-5">
              {activityLoading ? (
                <p className="py-6 text-center text-sm text-gray-500">
                  Loading activities...
                </p>
              ) : activities.length > 0 ? (
                activities.map((activity) => (
                  <div
                    key={activity._id}
                    className="flex items-start gap-3 border-b border-gray-100 py-4 last:border-0"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-100">
                      <i className="ri-user-add-line text-lg text-yellow-700" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {activity.description}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {activity.performedBy?.email || 'System'}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center">
                  <i className="ri-history-line text-3xl text-gray-300" />
                  <p className="mt-3 text-sm font-medium text-gray-500">
                    No activity yet
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    System events will be listed here.
                  </p>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </DashboardShell>
  )
}

export default AdminDashboard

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
  { label: 'Messages', icon: 'ri-mail-line', to: '/admin/messages' },
  { label: 'Reviews', icon: 'ri-star-line', to: '/admin/reviews' },
  { label: 'Bidding', icon: 'ri-hammer-line', to: '/admin/bidding' },
]

const statusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-sky-50 text-sky-600',
  processing: 'bg-violet-50 text-violet-600',
  shipped: 'bg-cyan-50 text-cyan-700',
  delivered: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
}

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to view revenue.'
  }
  return error.response?.data?.message || fallback
}

const formatMoney = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const formatCompactMoney = (value) => {
  const amount = Number(value || 0)
  if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}k`
  return `$${amount.toFixed(0)}`
}

const formatDate = (value) => {
  if (!value) return 'â€”'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'â€”'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatStatus = (status = '') =>
  status ? status.charAt(0).toUpperCase() + status.slice(1) : 'â€”'

const shortOrderId = (id = '') => id.slice(-6).toUpperCase()

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

const resolveImageUrl = (image) => {
  const value = (image || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/uploads/') || value.startsWith('uploads/')) {
    return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`
  }
  if (value.startsWith('/')) return value
  return `${API_ORIGIN}/uploads/${value.replace(/^\/+/, '')}`
}

function SummaryCard({ icon, label, value, hint, tone = 'default' }) {
  const isAccent = tone === 'accent'

  return (
    <div
      className={`rounded-xl border p-4 shadow-sm ${
        isAccent ? 'border-[#F7CF21]/60 bg-[#FFF9DE]' : 'border-gray-200 bg-white'
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
        <i className={icon} aria-hidden="true" />
      </span>
      <p className="mt-3 text-xl font-bold text-gray-950 sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  )
}

function AdminRevenue() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  async function fetchRevenue(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/admin/revenue')
      if (response.data.success) {
        setData(response.data)
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Revenue load nahi ho saka.')
      }
    } catch (error) {
      console.error('Revenue API Error:', error)
      setLoadError(getApiError(error, 'Revenue load nahi ho saka. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchRevenue()
  }, [])

  const summary = data?.summary || {}
  const monthly = data?.monthly || []
  const statusBreakdown = data?.statusBreakdown || []
  const topProducts = data?.topProducts || []
  const recentDelivered = data?.recentDelivered || []

  const maxMonthly = useMemo(
    () => Math.max(...monthly.map((month) => Number(month.revenue) || 0), 0),
    [monthly]
  )

  const maxStatusAmount = useMemo(
    () => Math.max(...statusBreakdown.map((entry) => Number(entry.amount) || 0), 0),
    [statusBreakdown]
  )

  const hasRevenue = Number(summary.totalRevenue) > 0

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search..."
    >
      <PageBanner title="Revenue" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[6.5rem] animate-pulse rounded-xl border border-gray-200 bg-white"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-xl border border-gray-200 bg-white" />
          </>
        ) : loadError ? (
          <div className="admin-list-card py-16 text-center">
            <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
            <button
              type="button"
              onClick={() => fetchRevenue()}
              className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <section
              aria-label="Revenue summary"
              className="grid grid-cols-2 gap-4 lg:grid-cols-5"
            >
              <SummaryCard
                icon="ri-wallet-3-line"
                label="Total Revenue"
                value={formatMoney(summary.totalRevenue)}
                hint={`${summary.deliveredOrders || 0} delivered order${
                  summary.deliveredOrders === 1 ? '' : 's'
                }`}
                tone="accent"
              />
              <SummaryCard
                icon="ri-calendar-line"
                label="This Month"
                value={formatMoney(summary.thisMonthRevenue)}
                hint={`${summary.thisMonthOrders || 0} order${
                  summary.thisMonthOrders === 1 ? '' : 's'
                } delivered`}
              />
              <SummaryCard
                icon="ri-calendar-2-line"
                label="This Year"
                value={formatMoney(summary.thisYearRevenue)}
                hint={`${summary.thisYearOrders || 0} order${
                  summary.thisYearOrders === 1 ? '' : 's'
                } delivered`}
              />
              <SummaryCard
                icon="ri-time-line"
                label="Pending Revenue"
                value={formatMoney(summary.pendingRevenue)}
                hint={`${summary.pendingOrders || 0} active order${
                  summary.pendingOrders === 1 ? '' : 's'
                }`}
              />
              <SummaryCard
                icon="ri-bar-chart-box-line"
                label="Avg Order Value"
                value={formatMoney(summary.averageOrderValue)}
                hint="Per delivered order"
              />
            </section>

            <div className="grid gap-6 xl:grid-cols-3">
              {/* Monthly chart */}
              <section className="admin-list-card xl:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-5">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                      Monthly Revenue
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Delivered orders â€” last 12 months.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Peak month
                    </p>
                    <p className="text-sm font-bold text-gray-900">
                      {formatMoney(maxMonthly)}
                    </p>
                  </div>
                </div>

                {hasRevenue && maxMonthly > 0 ? (
                  <div className="px-5 pb-5 pt-6">
                    <div className="flex h-52 items-end gap-1.5 sm:gap-2">
                      {monthly.map((month) => {
                        const value = Number(month.revenue) || 0
                        const height = maxMonthly > 0 ? (value / maxMonthly) * 100 : 0

                        return (
                          <div
                            key={month.key}
                            className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                            title={`${month.label} ${month.year} â€” ${formatMoney(value)} (${
                              month.orders || 0
                            } order${month.orders === 1 ? '' : 's'})`}
                          >
                            <span className="text-[10px] font-semibold text-gray-400 opacity-0 transition group-hover:opacity-100">
                              {formatCompactMoney(value)}
                            </span>
                            <div className="flex w-full flex-1 items-end">
                              <div
                                style={{ height: `${Math.max(height, value > 0 ? 6 : 2)}%` }}
                                className={`w-full rounded-t-md transition ${
                                  value > 0
                                    ? 'bg-[#F7CF21] group-hover:bg-[#e7c01a]'
                                    : 'bg-gray-100'
                                }`}
                              />
                            </div>
                            <span className="text-[10px] font-medium text-gray-400">
                              {month.label}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="py-16 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                      <i className="ri-line-chart-line" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-sm font-semibold text-gray-900">
                      No revenue yet
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Revenue appears here when orders are marked as delivered.
                    </p>
                  </div>
                )}
              </section>

              {/* Status breakdown */}
              <section className="admin-list-card">
                <div className="border-b border-gray-100 px-5 py-5">
                  <h2 className="text-lg font-semibold text-gray-950">Orders by Status</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Order value split across statuses.
                  </p>
                </div>

                <ul className="divide-y divide-gray-100 px-5 py-2">
                  {statusBreakdown.map((entry) => {
                    const amount = Number(entry.amount) || 0
                    const width = maxStatusAmount > 0 ? (amount / maxStatusAmount) * 100 : 0

                    return (
                      <li key={entry.status} className="py-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                              statusStyles[entry.status] || 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {formatStatus(entry.status)}
                          </span>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-gray-900">
                              {formatMoney(amount)}
                            </p>
                            <p className="text-xs text-gray-400">
                              {entry.orders} order{entry.orders === 1 ? '' : 's'}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            style={{ width: `${width}%` }}
                            className={`h-full rounded-full ${
                              entry.status === 'delivered'
                                ? 'bg-emerald-400'
                                : entry.status === 'cancelled'
                                  ? 'bg-red-300'
                                  : 'bg-[#F7CF21]'
                            }`}
                          />
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
                  <span className="font-semibold text-gray-700">
                    {summary.totalOrders || 0}
                  </span>{' '}
                  total orders
                </div>
              </section>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              {/* Top products */}
              <section className="admin-list-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">Top Products</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Best selling products in delivered orders.
                    </p>
                  </div>
                  <Link
                    to="/admin/products"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
                  >
                    View products
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>

                {topProducts.length === 0 ? (
                  <div className="py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-xl text-[#b59b1a]">
                      <i className="ri-store-3-line" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-gray-900">
                      No product sales yet
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Product revenue appears after delivered orders.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="admin-list-table">
                      <thead>
                        <tr>
                          <th scope="col">#</th>
                          <th scope="col">Product</th>
                          <th scope="col">Units</th>
                          <th scope="col" className="text-right">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topProducts.map((product, index) => {
                          const imageSrc = resolveImageUrl(product.image)

                          return (
                            <tr key={product._id || `${product.name}-${index}`}>
                              <td className="text-gray-400">{index + 1}</td>
                              <td>
                                <div className="flex items-center gap-3">
                                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#FBEBA0]/40">
                                    <i
                                      className="ri-image-line text-base text-[#b59b1a]"
                                      aria-hidden="true"
                                    />
                                    {imageSrc && (
                                      <img
                                        src={imageSrc}
                                        alt=""
                                        className="absolute inset-0 h-full w-full object-cover"
                                        onError={(event) => {
                                          event.currentTarget.style.display = 'none'
                                        }}
                                      />
                                    )}
                                  </span>
                                  <span className="text-sm font-semibold text-gray-900">
                                    {product.name || 'Deleted product'}
                                  </span>
                                </div>
                              </td>
                              <td className="whitespace-nowrap text-gray-600">
                                {product.units || 0}
                              </td>
                              <td className="whitespace-nowrap text-right font-semibold text-gray-900">
                                {formatMoney(product.revenue)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Recent delivered */}
              <section className="admin-list-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">Recent Deliveries</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Latest orders that generated revenue.
                    </p>
                  </div>
                  <Link
                    to="/admin/orders"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
                  >
                    View orders
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>

                {recentDelivered.length === 0 ? (
                  <div className="py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-xl text-[#b59b1a]">
                      <i className="ri-truck-line" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-gray-900">
                      No deliveries yet
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Delivered orders will be listed here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="admin-list-table">
                      <thead>
                        <tr>
                          <th scope="col">Order</th>
                          <th scope="col">Customer</th>
                          <th scope="col">Items</th>
                          <th scope="col">Date</th>
                          <th scope="col" className="text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentDelivered.map((order) => (
                          <tr key={order._id}>
                            <td className="whitespace-nowrap font-semibold text-gray-900">
                              #{shortOrderId(order._id)}
                            </td>
                            <td>
                              <p className="text-sm font-medium text-gray-900">
                                {order.user?.username || 'Deleted user'}
                              </p>
                              <p className="text-xs text-gray-400">
                                {order.user?.email || 'â€”'}
                              </p>
                            </td>
                            <td className="whitespace-nowrap text-gray-600">
                              {order.itemCount || 0}
                            </td>
                            <td className="whitespace-nowrap text-gray-600">
                              {formatDate(order.updatedAt || order.createdAt)}
                            </td>
                            <td className="whitespace-nowrap text-right font-semibold text-gray-900">
                              {formatMoney(order.totalAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>

            {Number(summary.cancelledRevenue) > 0 && (
              <p className="text-xs text-gray-500">
                <i className="ri-information-line mr-1" aria-hidden="true" />
                Cancelled orders worth{' '}
                <span className="font-semibold text-gray-700">
                  {formatMoney(summary.cancelledRevenue)}
                </span>{' '}
                ({summary.cancelledOrders || 0}) are excluded from revenue totals.
              </p>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  )
}

export default AdminRevenue

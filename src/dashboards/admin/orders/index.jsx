import { useEffect, useMemo, useState } from 'react'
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

const STATUS_OPTIONS = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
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
    return 'Please sign in as an admin to manage orders.'
  }
  return error.response?.data?.message || fallback
}

const formatMoney = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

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

const formatDateTime = (value) => {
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

const formatStatus = (status = '') => {
  if (!status) return 'â€”'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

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

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'C'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [viewTarget, setViewTarget] = useState(null)
  const [statusDraft, setStatusDraft] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  async function fetchOrders(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/orders')
      if (response.data.success) {
        setOrders(response.data.orders || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Orders load nahi ho sake.')
      }
    } catch (error) {
      console.error('Orders API Error:', error)
      setLoadError(getApiError(error, 'Orders load nahi ho sake. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    if (!viewTarget) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setViewTarget(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [viewTarget])

  const filteredOrders = useMemo(() => {
    const search = query.trim().toLowerCase()

    return orders.filter((order) => {
      const products = (order.items || [])
        .map((item) => item.product?.name || '')
        .join(' ')
      const haystack = [
        order._id,
        shortOrderId(order._id),
        order.user?.username,
        order.user?.email,
        order.shippingAddress,
        products,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = !search || haystack.includes(search)
      const matchesStatus = !statusFilter || order.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [orders, query, statusFilter])

  function openOrder(order) {
    setViewTarget(order)
    setStatusDraft(order.status || 'pending')
    setActionError('')
    setActionMessage('')
  }

  function closeOrder() {
    setViewTarget(null)
    setActionError('')
    setActionMessage('')
    setUpdatingStatus(false)
    setCancelling(false)
  }

  function applyStatus(orderId, status) {
    setOrders((current) =>
      current.map((order) => (order._id === orderId ? { ...order, status } : order))
    )
    setViewTarget((current) =>
      current && current._id === orderId ? { ...current, status } : current
    )
  }

  async function handleUpdateStatus() {
    if (!viewTarget) return

    setUpdatingStatus(true)
    setActionError('')
    setActionMessage('')

    try {
      await axiosInstance.put(`/orders/${viewTarget._id}/status`, { status: statusDraft })
      applyStatus(viewTarget._id, statusDraft)
      setActionMessage('Order status updated successfully.')
    } catch (error) {
      console.error('Update order status error:', error)
      setActionError(getApiError(error, 'Order status update nahi ho saka.'))
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function handleCancelOrder() {
    if (!viewTarget) return

    setCancelling(true)
    setActionError('')
    setActionMessage('')

    try {
      await axiosInstance.put(`/orders/${viewTarget._id}/cancel`)
      applyStatus(viewTarget._id, 'cancelled')
      setStatusDraft('cancelled')
      setActionMessage('Order cancelled successfully.')
    } catch (error) {
      console.error('Cancel order error:', error)
      setActionError(getApiError(error, 'Order cancel nahi ho saka.'))
    } finally {
      setCancelling(false)
    }
  }

  function handleExport() {
    const rows = [
      ['Order ID', 'Customer', 'Email', 'Items', 'Amount', 'Status', 'Date', 'Shipping Address'],
      ...filteredOrders.map((order) => [
        order._id,
        order.user?.username || '',
        order.user?.email || '',
        (order.items || [])
          .map((item) => `${item.product?.name || 'Product'} x${item.quantity}`)
          .join('; '),
        Number(order.totalAmount) || 0,
        order.status || '',
        formatDate(order.createdAt),
        order.shippingAddress || '',
      ]),
    ]

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search orders..."
    >
      <PageBanner title="Orders" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Orders list" className="admin-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Orders
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {orders.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Track appliance orders, payments and delivery status.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search orders</span>
                <i
                  className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search order, customer, product..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-64"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              >
                <option value="">All Status</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExport}
                disabled={filteredOrders.length === 0}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <i className="ri-download-2-line text-base" aria-hidden="true" />
                Export
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="admin-list-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <tr key={`skeleton-${index}`}>
                      <td colSpan={6}>
                        <div className="h-10 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))
                ) : loadError ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => fetchOrders()}
                        className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const items = order.items || []
                    const itemCount = items.reduce(
                      (sum, item) => sum + (Number(item.quantity) || 0),
                      0
                    )
                    const customerName = order.user?.username || 'Deleted user'

                    return (
                      <tr key={order._id}>
                        <td>
                          <p className="text-sm font-semibold text-gray-900">
                            #{shortOrderId(order._id)}
                          </p>
                          <p className="text-xs text-gray-400">
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                          </p>
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBEBA0]/70 text-xs font-bold text-[#7a6a2e]">
                              {getInitials(customerName)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {customerName}
                              </p>
                              <p className="truncate text-xs text-gray-400">
                                {order.user?.email || 'â€”'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap font-medium text-gray-900">
                          {formatMoney(order.totalAmount)}
                        </td>
                        <td className="whitespace-nowrap text-gray-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td>
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                              statusStyles[order.status] || 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {formatStatus(order.status)}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => openOrder(order)}
                              aria-label={`View order ${shortOrderId(order._id)}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                            >
                              <i className="ri-eye-line text-base" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                        <i className="ri-shopping-bag-3-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {orders.length === 0 ? 'No orders yet' : 'No orders match your filters'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {orders.length === 0
                          ? 'Orders will appear here once customers check out.'
                          : 'Try a different search or status.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!loading && !loadError && orders.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{filteredOrders.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{orders.length}</span> orders
            </div>
          )}
        </section>
      </div>

      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="order-details-title" className="text-lg font-semibold text-gray-950">
                  Order #{shortOrderId(viewTarget._id)}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Placed on {formatDateTime(viewTarget.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeOrder}
                aria-label="Close order details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Customer
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {viewTarget.user?.username || 'Deleted user'}
                  </p>
                  <p className="truncate text-xs text-gray-500">{viewTarget.user?.email || 'â€”'}</p>
                </div>
                <div className="rounded-lg border border-gray-200 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Shipping address
                  </p>
                  <p className="mt-1 text-sm text-gray-700">{viewTarget.shippingAddress || 'â€”'}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-gray-900">Items</p>
                <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                  {(viewTarget.items || []).map((item, index) => {
                    const product = item.product
                    const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0)
                    const imageSrc = resolveImageUrl(product?.image)

                    return (
                      <li
                        key={item._id || `${item.product?._id || 'item'}-${index}`}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#FBEBA0]/40">
                          <i className="ri-image-line text-lg text-[#b59b1a]" aria-hidden="true" />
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-gray-900">
                            {product?.name || 'Product unavailable'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Qty {item.quantity} Ã— {formatMoney(item.price)}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-gray-900">
                          {formatMoney(lineTotal)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-sm font-medium text-gray-600">Total amount</span>
                  <span className="text-base font-bold text-gray-950">
                    {formatMoney(viewTarget.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 px-4 py-4">
                <p className="text-sm font-semibold text-gray-900">Order status</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={statusDraft}
                    onChange={(event) => {
                      setStatusDraft(event.target.value)
                      setActionError('')
                      setActionMessage('')
                    }}
                    aria-label="Order status"
                    className="h-11 flex-1 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleUpdateStatus}
                    disabled={updatingStatus || statusDraft === viewTarget.status}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updatingStatus ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="ri-check-line" aria-hidden="true" />
                        Update Status
                      </>
                    )}
                  </button>
                </div>

                {viewTarget.status === 'pending' && (
                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {cancelling ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <i className="ri-close-circle-line" aria-hidden="true" />
                        Cancel Order
                      </>
                    )}
                  </button>
                )}

                {actionError && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {actionError}
                  </p>
                )}
                {actionMessage && (
                  <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {actionMessage}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={closeOrder}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminOrders

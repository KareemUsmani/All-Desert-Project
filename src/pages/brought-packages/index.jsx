import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'
import axiosInstance from '../../utils/axiosInstance'
import { formatPrice, getApiError, resolveImageUrl } from '../../utils/productUtils'

const packageTabs = [
  { label: 'Active', statuses: ['pending', 'confirmed', 'processing', 'shipped'] },
  { label: 'Delivered', statuses: ['delivered'] },
  { label: 'Cancelled', statuses: ['cancelled'] },
]

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-sky-50 text-sky-700',
  processing: 'bg-violet-50 text-violet-700',
  shipped: 'bg-blue-50 text-blue-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-600',
}

const readTokenPayload = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

const shortOrderId = (id = '') => id.slice(-6).toUpperCase()

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function BroughtPackages() {
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isCustomer = Boolean(payload) && !isExpired && payload.role === 'user'

  const [activeTab, setActiveTab] = useState('Active')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!isCustomer) {
      setLoading(false)
      return undefined
    }

    let active = true

    async function loadOrders() {
      setLoading(true)
      setLoadError('')

      try {
        const response = await axiosInstance.get('/orders/my-order')
        if (!active) return
        setOrders(response.data?.orders || [])
      } catch (error) {
        if (!active) return
        console.error('Packages API error:', error)
        setLoadError(getApiError(error, 'Packages could not be loaded. Please try again.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrders()

    return () => {
      active = false
    }
  }, [isCustomer, reloadKey])

  const currentTab =
    packageTabs.find((tab) => tab.label === activeTab) || packageTabs[0]

  const counts = useMemo(() => {
    const result = {}
    packageTabs.forEach((tab) => {
      result[tab.label] = orders.filter((order) =>
        tab.statuses.includes(order.status)
      ).length
    })
    return result
  }, [orders])

  const visibleOrders = useMemo(
    () => orders.filter((order) => currentTab.statuses.includes(order.status)),
    [orders, currentTab]
  )

  const emptyCopy = {
    Active: {
      title: 'No active packages',
      description: 'Orders that are being prepared or shipped will appear here.',
    },
    Delivered: {
      title: 'No delivered packages yet',
      description: 'Delivered orders will appear here so you can review your purchase.',
    },
    Cancelled: {
      title: 'No cancelled packages',
      description: 'Orders you cancel will be listed here.',
    },
  }[activeTab]

  return (
    <>
      <PageBanner title="My Brought Packages" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            {!isCustomer ? (
              <div className="rounded-2xl border border-gray-300 bg-white">
                <EmptyState
                  title="Sign in to view your packages"
                  description="Please sign in with your customer account to track packages from your orders."
                  action={
                    <Link
                      to="/login"
                      state={{ userRequired: true, from: '/brought-packages' }}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                    >
                      Sign In
                    </Link>
                  }
                />
              </div>
            ) : (
              <>
                <div className="account-nav-scroll flex gap-12 overflow-x-auto border-b border-gray-200">
                  {packageTabs.map((tab) => (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setActiveTab(tab.label)}
                      aria-pressed={activeTab === tab.label}
                      className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition ${
                        activeTab === tab.label
                          ? 'border-orange-500 text-orange-500'
                          : 'border-transparent text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {tab.label} ({loading ? '…' : counts[tab.label] || 0})
                    </button>
                  ))}
                </div>

                <div className="mt-6 space-y-4">
                  {loading ? (
                    Array.from({ length: 2 }).map((_, index) => (
                      <div
                        key={`package-skeleton-${index}`}
                        className="rounded-2xl border border-gray-300 bg-white p-5"
                      >
                        <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                        <div className="mt-4 h-14 animate-pulse rounded bg-gray-100" />
                      </div>
                    ))
                  ) : loadError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
                      <p className="text-sm font-medium text-red-700">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => setReloadKey((key) => key + 1)}
                        className="mt-3 rounded bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : visibleOrders.length === 0 ? (
                    <div className="rounded-2xl border border-gray-300 bg-white">
                      <EmptyState
                        title={emptyCopy.title}
                        description={emptyCopy.description}
                        action={
                          <Link
                            to="/market-place"
                            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                          >
                            Browse Marketplace
                          </Link>
                        }
                      />
                    </div>
                  ) : (
                    visibleOrders.map((order) => (
                      <article
                        key={order._id}
                        className="overflow-hidden rounded-2xl border border-gray-300 bg-white"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              Package #{shortOrderId(order._id)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Ordered on {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                                statusStyles[order.status] || 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span className="text-sm font-semibold text-gray-900">
                              ${formatPrice(order.totalAmount)}
                            </span>
                          </div>
                        </div>

                        <div className="divide-y divide-gray-100">
                          {(order.items || []).map((item, index) => (
                            <div
                              key={`${order._id}-item-${item.product?._id || index}`}
                              className="flex items-center gap-4 px-5 py-3"
                            >
                              {resolveImageUrl(item.product?.image) ? (
                                <img
                                  src={resolveImageUrl(item.product.image)}
                                  alt={item.product?.name || 'Product'}
                                  className="h-14 w-14 shrink-0 rounded border border-gray-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-50 text-gray-400">
                                  <i className="ri-image-line text-xl" aria-hidden="true" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <Link
                                  to={
                                    item.product?._id
                                      ? `/product/${item.product._id}`
                                      : '/market-place'
                                  }
                                  className="block truncate text-sm font-medium text-gray-900 hover:underline"
                                >
                                  {item.product?.name || 'Product unavailable'}
                                </Link>
                                <p className="text-xs text-gray-500">
                                  Qty {item.quantity} × ${formatPrice(item.price)}
                                </p>
                              </div>
                              <p className="text-sm font-semibold text-gray-900">
                                ${formatPrice(item.price * item.quantity)}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
                          <span className="min-w-0 truncate">
                            <span className="font-medium text-gray-700">Shipping: </span>
                            {order.shippingAddress || '—'}
                          </span>
                          <Link
                            to="/orders"
                            className="shrink-0 font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                          >
                            View order details
                          </Link>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default BroughtPackages

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'
import axiosInstance from '../../utils/axiosInstance'
import { formatPrice, getApiError, resolveImageUrl } from '../../utils/productUtils'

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

const paymentLabel = (method) =>
  method === 'card' ? 'Card on Delivery' : 'Cash on Delivery'

function Payment() {
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isCustomer = Boolean(payload) && !isExpired && payload.role === 'user'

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
        console.error('Payment page orders error:', error)
        setLoadError(getApiError(error, 'Payment history could not be loaded. Please try again.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrders()

    return () => {
      active = false
    }
  }, [isCustomer, reloadKey])

  const totals = useMemo(() => {
    const paid = orders
      .filter((order) => order.paymentStatus === 'paid' && order.status !== 'cancelled')
      .reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0)
    const pending = orders
      .filter((order) => order.paymentStatus !== 'paid' && order.status !== 'cancelled')
      .reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0)
    return { paid, pending, count: orders.length }
  }, [orders])

  return (
    <>
      <PageBanner title="My Payment Options" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            {!isCustomer ? (
              <div className="rounded-2xl border border-gray-200 bg-white">
                <EmptyState
                  title="Sign in to view payment options"
                  description="Please sign in with your customer account to see payment methods and payment history."
                  action={
                    <Link
                      to="/login"
                      state={{ userRequired: true, from: '/payment' }}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                    >
                      Sign In
                    </Link>
                  }
                />
              </div>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-gray-950">Payment Methods</h2>
                <p className="mt-1 text-sm text-gray-500">
                  We do not store card numbers. Choose a method during checkout and pay when
                  your order arrives.
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <article className="rounded-2xl border border-[#F7CF21] bg-[#FFF9DE]/50 p-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl text-gray-950 shadow-sm">
                      <i className="ri-money-dollar-circle-line" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-gray-950">Cash on Delivery</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      Pay in cash when your order is delivered to your address.
                    </p>
                    <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                      Available
                    </span>
                  </article>

                  <article className="rounded-2xl border border-gray-200 bg-white p-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F6F6] text-xl text-gray-950">
                      <i className="ri-bank-card-line" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-gray-950">Card on Delivery</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      Swipe or insert your debit/credit card on the courier&apos;s terminal at
                      delivery.
                    </p>
                    <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                      Available
                    </span>
                  </article>

                  <article className="rounded-2xl border border-gray-200 bg-white p-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F6F6] text-xl text-gray-400">
                      <i className="ri-secure-payment-line" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-sm font-semibold text-gray-950">Online Payment</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      Pay online before delivery. Coming soon once our payment gateway is
                      connected.
                    </p>
                    <span className="mt-3 inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                      Coming Soon
                    </span>
                  </article>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">Payment Activity</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Payment status of your orders. Delivered orders are marked as paid.
                    </p>
                  </div>
                  <Link
                    to="/orders"
                    className="text-sm font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                  >
                    View My Orders
                  </Link>
                </div>

                {loading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={`payment-skeleton-${index}`}
                        className="h-20 animate-pulse rounded-2xl bg-gray-100"
                      />
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
                    <p className="text-sm font-medium text-red-700">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => setReloadKey((key) => key + 1)}
                      className="mt-3 rounded bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
                    >
                      Try Again
                    </button>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="mt-4 rounded-2xl border border-gray-200 bg-white">
                    <EmptyState
                      title="No payment activity yet"
                      description="Place your first order to see its payment status here."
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
                  <>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-gray-200 bg-white p-4">
                        <p className="text-xs text-gray-500">Total orders</p>
                        <p className="mt-1 text-xl font-bold text-gray-950">{totals.count}</p>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-4">
                        <p className="text-xs text-gray-500">Pending payment</p>
                        <p className="mt-1 text-xl font-bold text-amber-600">
                          ${formatPrice(totals.pending)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-4">
                        <p className="text-xs text-gray-500">Paid</p>
                        <p className="mt-1 text-xl font-bold text-emerald-600">
                          ${formatPrice(totals.paid)}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-3">
                      {orders.map((order) => {
                        const isCancelled = order.status === 'cancelled'
                        const isPaid = order.paymentStatus === 'paid' && !isCancelled
                        const firstItem = order.items?.[0]?.product
                        return (
                          <li
                            key={order._id}
                            className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                                {resolveImageUrl(firstItem?.image) ? (
                                  <img
                                    src={resolveImageUrl(firstItem.image)}
                                    alt={firstItem?.name || 'Order item'}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <i className="ri-shopping-bag-3-line text-gray-400" aria-hidden="true" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-950">
                                  Order #{shortOrderId(order._id)}
                                </p>
                                <p className="truncate text-xs text-gray-500">
                                  {formatDate(order.createdAt)} · {paymentLabel(order.paymentMethod)} ·{' '}
                                  {(order.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)}{' '}
                                  item(s)
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                              <span className="text-sm font-bold text-gray-950">
                                ${formatPrice(order.totalAmount)}
                              </span>
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                                  isCancelled
                                    ? 'bg-red-50 text-red-600'
                                    : isPaid
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {isCancelled ? 'Cancelled' : isPaid ? 'Paid' : 'Pay on Delivery'}
                              </span>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Payment

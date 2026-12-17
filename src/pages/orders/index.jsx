import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'
import axiosInstance from '../../utils/axiosInstance'
import {
  formatDate,
  formatMoney,
  formatStatus,
  orderStatusStyles,
  resolveImageUrl,
  getApiError,
  shortOrderId,
} from '../../dashboards/user/userDashboardUtils'

const orderTabs = [
  { label: 'All Orders', statuses: null },
  { label: 'To Ship', statuses: ['pending', 'confirmed', 'processing'] },
  { label: 'To Receive', statuses: ['shipped'] },
  { label: 'Delivered', statuses: ['delivered'] },
  { label: 'To Review', statuses: ['delivered'] },
]

const orderMatchesTab = (order, tab) =>
  !tab.statuses || tab.statuses.includes(order.status)

function Orders() {
  const [activeTab, setActiveTab] = useState('All Orders')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [authRequired, setAuthRequired] = useState(false)

  useEffect(() => {
    let active = true

    async function fetchOrders() {
      setLoading(true)
      setLoadError('')
      setAuthRequired(false)

      try {
        const response = await axiosInstance.get('/orders/my-order')
        if (!active) return
        setOrders(response.data?.orders || [])
      } catch (error) {
        if (!active) return
        const status = error.response?.status
        if (status === 401 || status === 403) {
          setAuthRequired(true)
          return
        }
        console.error('Orders API Error:', error)
        setLoadError(getApiError(error, 'Orders load nahi ho sakin.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchOrders()

    return () => {
      active = false
    }
  }, [])

  const currentTab = useMemo(
    () => orderTabs.find((tab) => tab.label === activeTab) || orderTabs[0],
    [activeTab]
  )

  const counts = useMemo(() => {
    const result = {}
    orderTabs.forEach((tab) => {
      result[tab.label] = orders.filter((order) => orderMatchesTab(order, tab)).length
    })
    return result
  }, [orders])

  const visibleOrders = useMemo(
    () => orders.filter((order) => orderMatchesTab(order, currentTab)),
    [orders, currentTab]
  )

  return (
    <>
      <PageBanner title="My Order" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            <div className="account-nav-scroll flex gap-8 overflow-x-auto border-b border-gray-200">
              {orderTabs.map((tab) => (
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
                Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={`order-skeleton-${index}`}
                    className="rounded border border-gray-300 bg-white p-5"
                  >
                    <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                    <div className="mt-4 h-14 animate-pulse rounded bg-gray-100" />
                  </div>
                ))
              ) : authRequired ? (
                <div className="rounded border border-gray-300 bg-white">
                  <EmptyState
                    title="Sign in to view your orders"
                    description="Please sign in with your customer account to see your order history."
                    action={
                      <Link
                        to="/login"
                        className="inline-flex h-10 items-center justify-center rounded bg-[#F7CF21] px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
                      >
                        Sign In
                      </Link>
                    }
                  />
                </div>
              ) : loadError ? (
                <div className="rounded border border-red-200 bg-red-50 px-5 py-8 text-center">
                  <p className="text-sm font-medium text-red-700">{loadError}</p>
                </div>
              ) : visibleOrders.length === 0 ? (
                <div className="rounded border border-gray-300 bg-white">
                  <EmptyState
                    title="Your order list is empty"
                    description="Orders you place will appear here with their delivery status."
                  />
                </div>
              ) : (
                visibleOrders.map((order) => (
                  <article
                    key={order._id}
                    className="overflow-hidden rounded border border-gray-300 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          Order #{shortOrderId(order._id)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            orderStatusStyles[order.status] || 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {formatStatus(order.status)}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {formatMoney(order.totalAmount)}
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
                              src={resolveImageUrl(item.product?.image)}
                              alt={item.product?.name || 'Product'}
                              className="h-14 w-14 shrink-0 rounded border border-gray-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-50 text-gray-400">
                              <i className="ri-image-line text-xl" aria-hidden="true" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">
                              {item.product?.name || 'Product unavailable'}
                            </p>
                            <p className="text-xs text-gray-500">
                              Qty {item.quantity} × {formatMoney(item.price)}
                            </p>
                          </div>

                          <p className="text-sm font-semibold text-gray-900">
                            {formatMoney(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
                      <span className="font-medium text-gray-700">Shipping: </span>
                      {order.shippingAddress || '—'}
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Orders

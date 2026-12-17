import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import EmptyState from '../../components/empty-state'
import AddressForm from '../../components/address-form'
import axiosInstance from '../../utils/axiosInstance'
import { useCart } from '../../context/CartContext'
import { formatPrice, getApiError, resolveImageUrl } from '../../utils/productUtils'

const PAYMENT_METHODS = [
  {
    value: 'cod',
    title: 'Cash on Delivery',
    description: 'Pay in cash when your order is delivered.',
    icon: 'ri-money-dollar-circle-line',
  },
  {
    value: 'card',
    title: 'Card on Delivery',
    description: 'Pay with a debit or credit card at delivery. Card details are never stored.',
    icon: 'ri-bank-card-line',
  },
]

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

const composeAddress = (address) => {
  if (!address) return ''
  const parts = [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postalCode,
  ].filter(Boolean)
  return `${address.fullName} (${address.phone}) — ${parts.join(', ')}`
}

function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, clearCart } = useCart()

  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isCustomer = Boolean(payload) && !isExpired && payload.role === 'user'

  const [addresses, setAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(false)
  const [addressError, setAddressError] = useState('')
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [placing, setPlacing] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  const total = subtotal

  useEffect(() => {
    if (!isCustomer) return undefined
    let active = true

    async function loadAddresses() {
      setAddressesLoading(true)
      setAddressError('')

      try {
        const response = await axiosInstance.get('/addresses')
        if (!active) return

        const list = response.data?.addresses || []
        setAddresses(list)

        const preferred = list.find((address) => address.isDefault) || list[0]
        setSelectedAddressId(preferred?._id || '')
        if (list.length === 0) setIsAddingAddress(true)
      } catch (error) {
        if (!active) return
        console.error('Addresses API error:', error)
        setAddressError(
          getApiError(error, 'Saved addresses could not be loaded. You can still add a new address.')
        )
        setIsAddingAddress(true)
      } finally {
        if (active) setAddressesLoading(false)
      }
    }

    loadAddresses()

    return () => {
      active = false
    }
  }, [isCustomer])

  const selectedAddress = useMemo(
    () => addresses.find((address) => address._id === selectedAddressId) || null,
    [addresses, selectedAddressId]
  )

  async function handleSaveAddress(values) {
    setSavingAddress(true)
    setAddressError('')

    try {
      const response = await axiosInstance.post('/addresses', values)
      const address = response.data?.address
      if (address) {
        setAddresses((current) => [address, ...current])
        setSelectedAddressId(address._id)
        setIsAddingAddress(false)
      }
    } catch (error) {
      console.error('Save address error:', error)
      setAddressError(getApiError(error, 'Address could not be saved. Please try again.'))
    } finally {
      setSavingAddress(false)
    }
  }

  async function handlePlaceOrder() {
    setOrderError('')

    if (items.length === 0) {
      setOrderError('Your cart is empty.')
      return
    }

    if (!selectedAddress) {
      setOrderError('Please choose or add a delivery address.')
      return
    }

    setPlacing(true)

    try {
      const response = await axiosInstance.post('/orders', {
        items: items.map((item) => ({
          product: item.id,
          quantity: item.quantity,
        })),
        shippingAddress: composeAddress(selectedAddress),
        contactPhone: selectedAddress.phone,
        paymentMethod,
      })

      setPlacedOrder(response.data?.order || null)
      clearCart()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      console.error('Place order error:', error)
      setOrderError(getApiError(error, 'Order could not be placed. Please try again.'))
    } finally {
      setPlacing(false)
    }
  }

  if (placedOrder) {
    return (
      <>
        <PageBanner title="Order Placed" />
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-10 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl text-emerald-600 shadow-sm">
              <i className="ri-checkbox-circle-line" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-2xl font-bold text-gray-950">Thank you for your order!</h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">
              Your order has been received. Our team will confirm it shortly and contact you on
              the phone number provided.
            </p>

            <dl className="mx-auto mt-6 max-w-md divide-y divide-emerald-100 rounded-xl border border-emerald-200 bg-white text-left">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Order ID</dt>
                <dd className="text-sm font-semibold text-gray-900">
                  #{shortOrderId(placedOrder._id || '')}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Total</dt>
                <dd className="text-sm font-semibold text-gray-900">
                  ${formatPrice(placedOrder.totalAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Payment</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {placedOrder.paymentMethod === 'card' ? 'Card on Delivery' : 'Cash on Delivery'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Status</dt>
                <dd>
                  <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600">
                    Pending
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
              <Link
                to="/market-place"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <i className="ri-store-3-line" aria-hidden="true" />
                Continue Shopping
              </Link>
              <Link
                to="/orders"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
              >
                View My Orders
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (!isCustomer) {
    return (
      <>
        <PageBanner title="Checkout" />
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gray-200 bg-white">
            <EmptyState
              title="Sign in to checkout"
              description="Please sign in with your customer account to place an order."
              action={
                <button
                  type="button"
                  onClick={() =>
                    navigate('/login', { state: { userRequired: true, from: '/checkout' } })
                  }
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  Sign In
                </button>
              }
            />
          </div>
        </div>
      </>
    )
  }

  if (items.length === 0) {
    return (
      <>
        <PageBanner title="Checkout" />
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gray-200 bg-white">
            <EmptyState
              title="Your cart is empty"
              description="Add products to your cart before checking out."
              action={
                <Link
                  to="/market-place"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  Browse Marketplace
                </Link>
              }
            />
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner title="Checkout" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-gray-950">Delivery Address</h2>
                <Link
                  to="/address"
                  className="text-sm font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                >
                  Manage addresses
                </Link>
              </div>

              {addressesLoading ? (
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={`address-skeleton-${index}`}
                      className="h-20 animate-pulse rounded-xl bg-gray-100"
                    />
                  ))}
                </div>
              ) : (
                <>
                  {addresses.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {addresses.map((address) => (
                        <label
                          key={address._id}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                            selectedAddressId === address._id
                              ? 'border-[#F7CF21] bg-[#FFF9DE]/60'
                              : 'border-gray-200 bg-white hover:border-[#F7CF21]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery-address"
                            checked={selectedAddressId === address._id}
                            onChange={() => setSelectedAddressId(address._id)}
                            className="mt-1 h-4 w-4 accent-[#F7CF21]"
                          />
                          <span className="min-w-0 flex-1 text-sm">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-gray-950">
                                {address.fullName}
                              </span>
                              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-600">
                                {address.label || 'Home'}
                              </span>
                              {address.isDefault && (
                                <span className="rounded-full bg-[#FBEBA0] px-2 py-0.5 text-[10px] font-semibold text-[#7a6a2e]">
                                  Default
                                </span>
                              )}
                            </span>
                            <span className="mt-1 block text-gray-600">
                              {[address.line1, address.line2].filter(Boolean).join(', ')}
                            </span>
                            <span className="block text-gray-600">
                              {[address.city, address.state, address.postalCode]
                                .filter(Boolean)
                                .join(', ')}
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                              {address.phone}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {isAddingAddress ? (
                    <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
                      <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-700">
                        Add a new address
                      </h3>
                      <AddressForm
                        onSubmit={handleSaveAddress}
                        submitting={savingAddress}
                        error={addressError}
                        submitLabel="Save & Use This Address"
                        onCancel={
                          addresses.length > 0
                            ? () => {
                                setIsAddingAddress(false)
                                setAddressError('')
                              }
                            : undefined
                        }
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(true)}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#F7CF21] hover:text-gray-950"
                    >
                      <i className="ri-add-line" aria-hidden="true" />
                      Add New Address
                    </button>
                  )}

                  {!isAddingAddress && addressError && (
                    <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                      <i className="ri-error-warning-line" aria-hidden="true" />
                      {addressError}
                    </p>
                  )}
                </>
              )}
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-gray-950">Payment Method</h2>
              <p className="mt-1 text-sm text-gray-600">
                Online card processing is not enabled yet — you can pay on delivery.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      paymentMethod === method.value
                        ? 'border-[#F7CF21] bg-[#FFF9DE]/60'
                        : 'border-gray-200 bg-white hover:border-[#F7CF21]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="mt-1 h-4 w-4 accent-[#F7CF21]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-sm font-semibold text-gray-950">
                        <i className={`${method.icon} text-base`} aria-hidden="true" />
                        {method.title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-gray-600">
                        {method.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="text-lg font-bold text-gray-950">Order Summary</h2>

            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                    {resolveImageUrl(item.image) ? (
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-gray-400">
                        <i className="ri-image-line" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 block text-sm font-medium text-gray-900">
                      {item.name}
                    </span>
                    <span className="text-xs text-gray-500">
                      Qty {item.quantity} × ${formatPrice(item.price)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    ${formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-3 border-t border-gray-200 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-gray-600">Subtotal</dt>
                <dd className="font-semibold text-gray-900">${formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-gray-600">Delivery</dt>
                <dd className="font-semibold text-emerald-600">Free</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-3 text-base">
                <dt className="font-semibold text-gray-950">Total</dt>
                <dd className="font-bold text-gray-950">${formatPrice(total)}</dd>
              </div>
            </dl>

            {orderError && (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                {orderError}
              </p>
            )}

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placing || addressesLoading || savingAddress}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {placing ? (
                <>
                  <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                  Placing order...
                </>
              ) : (
                <>
                  <i className="ri-secure-payment-line" aria-hidden="true" />
                  Place Order
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-gray-500">
              By placing this order you agree to our delivery and return policy.
            </p>
          </aside>
        </div>
      </div>
    </>
  )
}

export default Checkout

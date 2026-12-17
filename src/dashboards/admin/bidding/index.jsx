import { useEffect, useMemo, useState } from 'react'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import { formatPrice, resolveImageUrl } from '../../../utils/productUtils'
import { formatDateTime } from '../../../utils/biddingUtils'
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

const TABS = [
  { key: 'auctions', label: 'Auctions' },
  { key: 'inspections', label: 'Inspection Forms' },
]

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage bidding.'
  }
  return error.response?.data?.message || fallback
}

const toDateTimeLocal = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const initialForm = () => ({
  product: '',
  room: 'public',
  startingBid: '',
  buyNowPrice: '',
  minIncrement: '10',
  endsAt: toDateTimeLocal(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)),
})

function AdminBidding() {
  const [auctions, setAuctions] = useState([])
  const [inspections, setInspections] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('auctions')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingAuction, setEditingAuction] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(false)

  const [bidsModalAuction, setBidsModalAuction] = useState(null)
  const [bids, setBids] = useState([])
  const [bidsLoading, setBidsLoading] = useState(false)
  const [bidsError, setBidsError] = useState('')

  async function fetchAll() {
    setLoading(true)
    setLoadError('')

    try {
      const [auctionsRes, inspectionsRes] = await Promise.all([
        axiosInstance.get('/admin/auctions'),
        axiosInstance.get('/admin/inspections'),
      ])
      setAuctions(auctionsRes.data?.auctions || [])
      setInspections(inspectionsRes.data?.inspections || [])
    } catch (error) {
      console.error('Admin bidding API error:', error)
      setLoadError(getApiError(error, 'Bidding data could not be loaded. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  useEffect(() => {
    if (!formOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) setFormOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [formOpen, submitting])

  const filteredAuctions = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return auctions

    return auctions.filter((auction) => {
      const haystack = [
        auction.product?.name,
        auction.product?.category?.name,
        auction.room,
        auction.status,
        auction.winner?.username,
        auction.highestBidder?.username,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [auctions, query])

  const filteredInspections = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return inspections

    return inspections.filter((inspection) => {
      const haystack = [
        inspection.fullName,
        inspection.contactNumber,
        inspection.identification,
        inspection.notes,
        inspection.user?.username,
        inspection.user?.email,
        inspection.user?.contact,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [inspections, query])

  const counts = useMemo(
    () => ({
      auctions: auctions.length,
      inspections: inspections.length,
    }),
    [auctions, inspections]
  )

  const loadProducts = async () => {
    setProductsLoading(true)
    try {
      const response = await axiosInstance.get('/products')
      setProducts((response.data?.products || []).filter((product) => product.isActive !== false))
    } catch (error) {
      console.error('Products API error:', error)
      setFormError(getApiError(error, 'Products could not be loaded.'))
    } finally {
      setProductsLoading(false)
    }
  }

  const openCreateForm = () => {
    setEditingAuction(null)
    setForm(initialForm())
    setFormError('')
    setNotice('')
    setFormOpen(true)
    if (products.length === 0) loadProducts()
  }

  const openEditForm = (auction) => {
    setEditingAuction(auction)
    setForm({
      product: auction.product?._id || '',
      room: auction.room || 'public',
      startingBid: String(auction.startingBid ?? ''),
      buyNowPrice: String(auction.buyNowPrice ?? ''),
      minIncrement: String(auction.minIncrement ?? 10),
      endsAt: toDateTimeLocal(auction.endsAt),
    })
    setFormError('')
    setNotice('')
    setFormOpen(true)
  }

  const handleFormChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleFormSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setNotice('')

    const startingBid = Number(form.startingBid)
    const buyNowPrice = Number(form.buyNowPrice)
    const minIncrement = Number(form.minIncrement)

    if (!editingAuction && !form.product) {
      setFormError('Please select a product to auction.')
      return
    }

    if (!editingAuction && (!Number.isFinite(startingBid) || startingBid <= 0)) {
      setFormError('Starting bid must be greater than 0.')
      return
    }

    if (!Number.isFinite(buyNowPrice) || buyNowPrice <= 0) {
      setFormError('Buy Now price must be greater than 0.')
      return
    }

    if (!Number.isFinite(minIncrement) || minIncrement < 1) {
      setFormError('Minimum increment must be at least 1.')
      return
    }

    if (!form.endsAt) {
      setFormError('Please choose an end date and time.')
      return
    }

    const endsDate = new Date(form.endsAt)
    if (Number.isNaN(endsDate.getTime()) || endsDate <= new Date()) {
      setFormError('End date must be a future date and time.')
      return
    }

    const editingHasBids = Boolean(editingAuction && (editingAuction.bidCount > 0 || editingAuction.status !== 'live'))

    const payload = {
      room: form.room,
      buyNowPrice,
      minIncrement,
      endsAt: endsDate.toISOString(),
    }

    if (!editingAuction) {
      payload.product = form.product
      payload.startingBid = startingBid
    } else if (!editingHasBids) {
      payload.startingBid = startingBid
    }

    setSubmitting(true)

    try {
      if (editingAuction) {
        const response = await axiosInstance.put(`/admin/auctions/${editingAuction._id}`, payload)
        const updated = response.data?.auction
        if (updated) {
          setAuctions((current) =>
            current.map((item) => (item._id === updated._id ? updated : item))
          )
        }
        setNotice(response.data?.message || 'Auction updated successfully.')
      } else {
        const response = await axiosInstance.post('/admin/auctions', payload)
        const created = response.data?.auction
        if (created) setAuctions((current) => [created, ...current])
        setNotice(response.data?.message || 'Auction created successfully.')
      }
      setFormOpen(false)
    } catch (error) {
      console.error('Save auction error:', error)
      setFormError(getApiError(error, 'Auction could not be saved. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (auction) => {
    if (
      !window.confirm(
        `Delete the auction for "${auction.product?.name || 'this product'}"? This also removes its bid history.`
      )
    ) {
      return
    }

    setBusyId(auction._id)
    setActionError('')
    setNotice('')

    try {
      await axiosInstance.delete(`/admin/auctions/${auction._id}`)
      setAuctions((current) => current.filter((item) => item._id !== auction._id))
      setNotice('Auction deleted successfully.')
    } catch (error) {
      console.error('Delete auction error:', error)
      setActionError(getApiError(error, 'Auction could not be deleted.'))
    } finally {
      setBusyId('')
    }
  }

  const openBidsModal = async (auction) => {
    setBidsModalAuction(auction)
    setBids([])
    setBidsError('')
    setBidsLoading(true)

    try {
      const response = await axiosInstance.get(`/admin/auctions/${auction._id}`)
      setBids(response.data?.bids || [])
      if (response.data?.auction) setBidsModalAuction(response.data.auction)
    } catch (error) {
      console.error('Auction bids error:', error)
      setBidsError(getApiError(error, 'Bids could not be loaded.'))
    } finally {
      setBidsLoading(false)
    }
  }

  const statusBadgeClass = (status) => {
    if (status === 'live') return 'bg-emerald-50 text-emerald-700'
    if (status === 'sold') return 'bg-[#FFF9DE] text-[#8a6d00]'
    if (status === 'cancelled') return 'bg-red-50 text-red-600'
    return 'bg-gray-100 text-gray-600'
  }

  const availableProducts = useMemo(() => {
    const auctionedProductIds = new Set(
      auctions
        .filter((auction) => auction._id !== editingAuction?._id)
        .map((auction) => auction.product?._id)
        .filter(Boolean)
    )
    return products.filter((product) => !auctionedProductIds.has(product._id))
  }, [products, auctions, editingAuction])

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Admin"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search auctions and inspections..."
    >
      <PageBanner title="Bidding" />

      <div className="mx-auto max-w-[84rem] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const active = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    active
                      ? 'border-[#F7CF21] bg-[#F7CF21] text-gray-950'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-[#F7CF21]'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active ? 'bg-gray-950/10 text-gray-900' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex items-center">
              <span className="sr-only">Search</span>
              <i
                className="fa-solid fa-magnifying-glass absolute left-3 text-sm text-gray-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search..."
                className="h-10 w-60 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              />
            </label>
            {activeTab === 'auctions' && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                <i className="ri-add-line text-base" aria-hidden="true" />
                New Auction
              </button>
            )}
          </div>
        </div>

        {notice && (
          <p className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <i className="ri-checkbox-circle-line" aria-hidden="true" />
            {notice}
          </p>
        )}

        {actionError && (
          <p className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <i className="ri-error-warning-line" aria-hidden="true" />
            {actionError}
          </p>
        )}

        {loadError && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {loadError}
            </span>
            <button
              type="button"
              onClick={fetchAll}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={`bidding-skeleton-${index}`}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 animate-pulse rounded-lg bg-gray-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-72 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : activeTab === 'auctions' ? (
          filteredAuctions.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
              <i className="ri-hammer-line text-4xl text-gray-300" aria-hidden="true" />
              <p className="mt-3 text-sm text-gray-500">
                {auctions.length === 0
                  ? 'No auctions yet. Create your first auction from a product.'
                  : 'No auctions match this search.'}
              </p>
              {auctions.length === 0 && (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  <i className="ri-add-line" aria-hidden="true" />
                  New Auction
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredAuctions.map((auction) => {
                const busy = busyId === auction._id
                const editable = auction.status === 'live'
                const bidCount = Number(auction.bidCount) || 0
                const currentBid = Number(auction.currentBid) || 0
                const buyNowPrice = Number(auction.buyNowPrice) || 0
                return (
                  <li
                    key={auction._id}
                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        {resolveImageUrl(auction.product?.image) ? (
                          <img
                            src={resolveImageUrl(auction.product.image)}
                            alt={auction.product?.name || 'Product'}
                            className="h-16 w-16 shrink-0 rounded-lg border border-gray-100 object-cover"
                          />
                        ) : (
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-gray-100 bg-gray-50 text-gray-300">
                            <i className="ri-image-line text-xl" aria-hidden="true" />
                          </span>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-gray-950">
                              {auction.product?.name || 'Product'}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusBadgeClass(
                                auction.status
                              )}`}
                            >
                              {auction.status}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                auction.room === 'inspection'
                                  ? 'bg-violet-50 text-violet-700'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {auction.room === 'inspection' ? 'Inspection Room' : 'Public Room'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {auction.product?.category?.name || 'Appliance'} · Ends{' '}
                            {formatDateTime(auction.endsAt)}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600">
                            <span>
                              Current bid:{' '}
                              <strong className="text-gray-950">${formatPrice(currentBid)}</strong>
                            </span>
                            <span>
                              Buy Now:{' '}
                              <strong className="text-gray-950">${formatPrice(buyNowPrice)}</strong>
                            </span>
                            <span>
                              Bids: <strong className="text-gray-950">{bidCount}</strong>
                            </span>
                            {auction.highestBidder?.username && (
                              <span>
                                Highest:{' '}
                                <strong className="text-gray-950">
                                  {auction.highestBidder.username}
                                </strong>
                              </span>
                            )}
                            {auction.winner?.username && (
                              <span>
                                Winner:{' '}
                                <strong className="text-gray-950">
                                  {auction.winner.username}
                                </strong>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openBidsModal(auction)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                          <i className="ri-list-ordered" aria-hidden="true" />
                          View Bids
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(auction)}
                          disabled={!editable || busy}
                          title={editable ? 'Edit auction' : 'Only live auctions can be edited'}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <i className="ri-edit-line" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(auction)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <i className="ri-delete-bin-6-line" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )
        ) : filteredInspections.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
            <i className="ri-file-user-line text-4xl text-gray-300" aria-hidden="true" />
            <p className="mt-3 text-sm text-gray-500">
              {inspections.length === 0
                ? 'No inspection forms submitted yet.'
                : 'No inspection forms match this search.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredInspections.map((inspection) => (
              <li
                key={inspection._id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-950">
                      {inspection.fullName}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {inspection.user?.email || '—'}
                      {inspection.user?.username ? ` · Account: ${inspection.user.username}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                    Submitted {formatDateTime(inspection.createdAt)}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <p className="text-gray-600">
                    <span className="font-semibold text-gray-900">Contact: </span>
                    {inspection.contactNumber}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold text-gray-900">Identification: </span>
                    {inspection.identification}
                  </p>
                  {inspection.notes && (
                    <p className="whitespace-pre-line text-gray-600 sm:col-span-2">
                      <span className="font-semibold text-gray-900">Notes: </span>
                      {inspection.notes}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auction-form-title"
            className="relative my-8 w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              aria-label="Close auction form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-[#F7CF21] hover:bg-[#F7CF21] hover:text-gray-950 disabled:opacity-50"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <h2 id="auction-form-title" className="pr-10 text-lg font-bold text-gray-950">
              {editingAuction ? 'Edit Auction' : 'New Auction'}
            </h2>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="auction-product" className="mb-1.5 block text-sm font-semibold text-gray-900">
                  Product
                </label>
                {editingAuction ? (
                  <input
                    id="auction-product"
                    value={editingAuction.product?.name || ''}
                    disabled
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-600"
                  />
                ) : (
                  <select
                    id="auction-product"
                    value={form.product}
                    onChange={handleFormChange('product')}
                    disabled={submitting || productsLoading}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  >
                    <option value="">
                      {productsLoading ? 'Loading products...' : 'Select a product'}
                    </option>
                    {availableProducts.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.name} — stock {product.stock}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auction-room" className="mb-1.5 block text-sm font-semibold text-gray-900">
                    Room
                  </label>
                  <select
                    id="auction-room"
                    value={form.room}
                    onChange={handleFormChange('room')}
                    disabled={submitting}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  >
                    <option value="public">Public Room</option>
                    <option value="inspection">Inspection Room (Gated)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="auction-increment" className="mb-1.5 block text-sm font-semibold text-gray-900">
                    Min. Increment ($)
                  </label>
                  <input
                    id="auction-increment"
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.minIncrement}
                    onChange={handleFormChange('minIncrement')}
                    disabled={submitting}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  />
                </div>

                <div>
                  <label htmlFor="auction-starting" className="mb-1.5 block text-sm font-semibold text-gray-900">
                    Starting Bid ($)
                  </label>
                  <input
                    id="auction-starting"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.startingBid}
                    onChange={handleFormChange('startingBid')}
                    disabled={submitting || Boolean(editingAuction && editingAuction.bidCount > 0)}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  {editingAuction && editingAuction.bidCount > 0 && (
                    <p className="mt-1 text-[11px] text-gray-500">
                      Locked because bids have already been placed.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="auction-buynow" className="mb-1.5 block text-sm font-semibold text-gray-900">
                    Buy Now Price ($)
                  </label>
                  <input
                    id="auction-buynow"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.buyNowPrice}
                    onChange={handleFormChange('buyNowPrice')}
                    disabled={submitting}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auction-ends" className="mb-1.5 block text-sm font-semibold text-gray-900">
                  Ends At
                </label>
                <input
                  id="auction-ends"
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={handleFormChange('endsAt')}
                  disabled={submitting}
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                />
              </div>

              {formError && (
                <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                  <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </p>
              )}

              <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : editingAuction ? (
                    'Save Changes'
                  ) : (
                    'Create Auction'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bidsModalAuction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auction-bids-title"
            className="relative my-8 w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setBidsModalAuction(null)}
              aria-label="Close bids list"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-[#F7CF21] hover:bg-[#F7CF21] hover:text-gray-950"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <h2 id="auction-bids-title" className="pr-10 text-lg font-bold text-gray-950">
              Bids — {bidsModalAuction.product?.name || 'Auction'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {Number(bidsModalAuction.bidCount) || 0} total bids · Current bid $
              {formatPrice(bidsModalAuction.currentBid)}
            </p>

            <div className="mt-4 max-h-80 overflow-y-auto pr-1">
              {bidsLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-14 animate-pulse rounded-lg bg-gray-100" />
                  ))}
                </div>
              ) : bidsError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                  {bidsError}
                </p>
              ) : bids.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                  No bids have been placed on this auction yet.
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {bids.map((bid) => (
                    <li key={bid._id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {bid.user?.username || 'Customer'}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {bid.user?.email || '—'} · {formatDateTime(bid.createdAt)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-gray-950">
                          ${formatPrice(bid.amount)}
                        </p>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                          {bid.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminBidding

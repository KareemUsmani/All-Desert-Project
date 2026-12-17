import { useEffect, useMemo, useState } from 'react'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import { resolveImageUrl } from '../../../utils/productUtils'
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
  { key: 'all', label: 'All' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
]

const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage reviews.'
  }
  return error.response?.data?.message || fallback
}

function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  async function fetchReviews() {
    setLoading(true)
    setLoadError('')

    try {
      const response = await axiosInstance.get('/admin/reviews')
      if (response.data?.success) {
        setReviews(response.data.reviews || [])
      } else {
        setLoadError(response.data?.message || 'Reviews could not be loaded.')
      }
    } catch (error) {
      console.error('Admin reviews API error:', error)
      setLoadError(getApiError(error, 'Reviews could not be loaded. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [])

  const counts = useMemo(
    () => ({
      all: reviews.length,
      approved: reviews.filter((review) => review.status === 'approved').length,
      rejected: reviews.filter((review) => review.status === 'rejected').length,
    }),
    [reviews]
  )

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()

    return reviews.filter((review) => {
      const matchesTab = activeTab === 'all' || review.status === activeTab
      if (!matchesTab) return false
      if (!term) return true

      const haystack = [
        review.name,
        review.user?.email,
        review.product?.name,
        review.message,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [reviews, activeTab, query])

  async function handleStatus(review, status) {
    setBusyId(review._id)
    setActionError('')
    setNotice('')

    try {
      const response = await axiosInstance.put(`/admin/reviews/${review._id}/status`, { status })
      const updated = response.data?.review
      if (updated) {
        setReviews((current) =>
          current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item))
        )
      }
      setNotice(status === 'approved' ? 'Review approved and published.' : 'Review rejected and hidden.')
    } catch (error) {
      console.error('Update review status error:', error)
      setActionError(getApiError(error, 'Review status could not be updated.'))
    } finally {
      setBusyId('')
    }
  }

  async function handleDelete(review) {
    if (!window.confirm(`Delete the review by "${review.name}" permanently?`)) return

    setBusyId(review._id)
    setActionError('')
    setNotice('')

    try {
      await axiosInstance.delete(`/admin/reviews/${review._id}`)
      setReviews((current) => current.filter((item) => item._id !== review._id))
      setNotice('Review deleted successfully.')
    } catch (error) {
      console.error('Delete review error:', error)
      setActionError(getApiError(error, 'Review could not be deleted.'))
    } finally {
      setBusyId('')
    }
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Admin"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search reviews..."
    >
      <PageBanner title="Reviews" />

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

          <label className="relative flex items-center">
            <span className="sr-only">Search reviews</span>
            <i
              className="fa-solid fa-magnifying-glass absolute left-3 text-sm text-gray-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by customer, product or text..."
              className="h-10 w-72 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
            />
          </label>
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
              onClick={fetchReviews}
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
                key={`review-skeleton-${index}`}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-40 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-64 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
            <i className="ri-star-line text-4xl text-gray-300" aria-hidden="true" />
            <p className="mt-3 text-sm text-gray-500">
              {reviews.length === 0
                ? 'No reviews yet. Customer reviews will appear here.'
                : 'No reviews match this filter.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((review) => {
              const busy = busyId === review._id
              const rated = Number(review.rating) || 0
              return (
                <li
                  key={review._id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      {resolveImageUrl(review.image) ? (
                        <img
                          src={resolveImageUrl(review.image)}
                          alt={review.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBEBA0] text-base font-bold text-[#7a6a2e]">
                          {(review.name || 'C').slice(0, 1).toUpperCase()}
                        </span>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-gray-950">{review.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              review.status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            {review.status}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                            {review.product?.name ? review.product.name : 'General / Service'}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          {review.user?.email || '—'} · {formatDateTime(review.createdAt)}
                        </p>
                        <span
                          role="img"
                          aria-label={`${rated} out of 5 stars`}
                          className="mt-2 block text-base leading-none text-[#F7CF21]"
                        >
                          {Array.from({ length: 5 }, (_, index) => (
                            <span key={index} aria-hidden="true">
                              {index < rated ? '★' : '☆'}
                            </span>
                          ))}
                          <span className="ml-1.5 text-xs text-gray-500">{rated}/5</span>
                        </span>
                        <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-gray-700">
                          {review.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                      {review.status === 'approved' ? (
                        <button
                          type="button"
                          onClick={() => handleStatus(review, 'rejected')}
                          disabled={busy}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <i className="ri-eye-off-line" aria-hidden="true" />
                          Reject
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStatus(review, 'approved')}
                          disabled={busy}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F7CF21] px-3 py-1.5 text-xs font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <i className="ri-check-line" aria-hidden="true" />
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(review)}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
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
        )}
      </div>
    </DashboardShell>
  )
}

export default AdminReviews

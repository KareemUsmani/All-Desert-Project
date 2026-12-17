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

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'contact', label: 'Contact' },
  { key: 'financing', label: 'Financing' },
]

const typeStyles = {
  contact: 'bg-sky-50 text-sky-600',
  financing: 'bg-violet-50 text-violet-600',
}

const formatType = (type = '') =>
  type ? type.charAt(0).toUpperCase() + type.slice(1) : '—'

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
    return 'Please sign in as an admin to manage messages.'
  }
  return error.response?.data?.message || fallback
}

function AdminMessages() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  async function fetchInquiries() {
    setLoading(true)
    try {
      const response = await axiosInstance.get('/inquiries')
      if (response.data?.success) {
        setInquiries(response.data.inquiries || [])
        setLoadError('')
      } else {
        setLoadError(response.data?.message || 'Messages could not be loaded.')
      }
    } catch (error) {
      console.error('Inquiries API error:', error)
      setLoadError(getApiError(error, 'Messages could not be loaded. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInquiries()
  }, [])

  useEffect(() => {
    if (!selected) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [selected])

  const counts = useMemo(() => {
    return {
      all: inquiries.length,
      contact: inquiries.filter((item) => item.type === 'contact').length,
      financing: inquiries.filter((item) => item.type === 'financing').length,
      unread: inquiries.filter((item) => item.status === 'unread').length,
    }
  }, [inquiries])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()

    return inquiries.filter((item) => {
      const matchesTab = activeTab === 'all' || item.type === activeTab
      const haystack = [
        item.name,
        item.email,
        item.phone,
        item.subject,
        item.message,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const matchesSearch = !term || haystack.includes(term)
      return matchesTab && matchesSearch
    })
  }, [inquiries, activeTab, query])

  async function openInquiry(inquiry) {
    setSelected(inquiry)
    setActionError('')

    if (inquiry.status === 'unread') {
      try {
        await axiosInstance.put(`/inquiries/${inquiry._id}/read`)
        setInquiries((current) =>
          current.map((item) =>
            item._id === inquiry._id ? { ...item, status: 'read' } : item
          )
        )
        setSelected((current) =>
          current && current._id === inquiry._id
            ? { ...current, status: 'read' }
            : current
        )
      } catch (error) {
        console.error('Mark message read error:', error)
        setActionError(getApiError(error, 'Could not mark this message as read.'))
      }
    }
  }

  async function handleDelete() {
    if (!selected) return
    if (!window.confirm('Delete this message permanently?')) return

    setDeleting(true)
    setActionError('')

    try {
      await axiosInstance.delete(`/inquiries/${selected._id}`)
      setInquiries((current) => current.filter((item) => item._id !== selected._id))
      setSelected(null)
    } catch (error) {
      console.error('Delete message error:', error)
      setActionError(getApiError(error, 'Could not delete this message.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Admin"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search messages..."
    >
      <PageBanner title="Messages" />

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

          <div className="flex flex-wrap items-center gap-3">
            {counts.unread > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                <i className="ri-mail-unread-line" aria-hidden="true" />
                {counts.unread} unread
              </span>
            )}
            <label className="relative flex items-center">
              <span className="sr-only">Search messages</span>
              <i
                className="fa-solid fa-magnifying-glass absolute left-3 text-sm text-gray-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, email or message..."
                className="h-10 w-72 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              />
            </label>
          </div>
        </div>

        {loadError && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {loadError}
            </span>
            <button
              type="button"
              onClick={fetchInquiries}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`message-skeleton-${index}`}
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
            <i className="ri-mail-line text-4xl text-gray-300" aria-hidden="true" />
            <p className="mt-3 text-sm text-gray-500">
              {inquiries.length === 0
                ? 'No messages yet. Contact and financing form submissions will appear here.'
                : 'No messages match this filter.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((item) => (
              <li key={item._id}>
                <button
                  type="button"
                  onClick={() => openInquiry(item)}
                  className="flex w-full flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-[#F7CF21] hover:shadow-md sm:flex-row sm:items-center sm:gap-4 sm:p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                    <i
                      className={
                        item.type === 'financing'
                          ? 'ri-bank-card-line'
                          : 'ri-mail-line'
                      }
                      aria-hidden="true"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-gray-950">
                        {item.name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          typeStyles[item.type] || 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {formatType(item.type)}
                      </span>
                      {item.status === 'unread' && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          Unread
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block truncate text-xs text-gray-500">
                      {item.email}
                      {item.phone ? ` · ${item.phone}` : ''}
                    </span>
                    <span className="mt-1 line-clamp-1 block text-sm text-gray-600">
                      {item.subject ? `${item.subject}: ` : ''}
                      {item.message}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-2 text-xs text-gray-400">
                    <i className="ri-time-line" aria-hidden="true" />
                    {formatDateTime(item.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Message from ${selected.name}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null)
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-950">{selected.name}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      typeStyles[selected.type] || 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {formatType(selected.type)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {formatDateTime(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close message"
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5 sm:px-6">
              <dl className="grid gap-3 rounded-xl border border-gray-200 bg-gray-50/60 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-gray-500">Email</dt>
                  <dd className="mt-0.5 break-all font-medium text-gray-900">
                    <a href={`mailto:${selected.email}`} className="hover:underline">
                      {selected.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Phone</dt>
                  <dd className="mt-0.5 font-medium text-gray-900">
                    {selected.phone || '—'}
                  </dd>
                </div>
                {selected.subject && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-gray-500">Subject</dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                      {selected.subject}
                    </dd>
                  </div>
                )}
                {selected.type === 'financing' && selected.amount !== null && selected.amount !== undefined && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-gray-500">Approximate amount</dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                      ${Number(selected.amount).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </dd>
                  </div>
                )}
              </dl>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Message
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                  {selected.message}
                </p>
              </div>

              {actionError && (
                <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  <i className="ri-error-warning-line" aria-hidden="true" />
                  {actionError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    'Re: ' + (selected.subject || 'Your message to All Desert Appliance')
                  )}`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  <i className="ri-mail-send-line" aria-hidden="true" />
                  Reply by email
                </a>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <i
                    className={deleting ? 'ri-loader-4-line animate-spin' : 'ri-delete-bin-line'}
                    aria-hidden="true"
                  />
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminMessages

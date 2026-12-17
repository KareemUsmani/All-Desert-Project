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

const BOOKING_STATUSES = [
  'pending',
  'assigned',
  'in-progress',
  'completed',
  'cancelled',
]

const statusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  assigned: 'bg-sky-50 text-sky-600',
  'in-progress': 'bg-violet-50 text-violet-600',
  completed: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
}

const formatStatus = (status = '') => {
  if (!status) return '—'
  return status
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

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

const shortBookingId = (id = '') => id.slice(-6).toUpperCase()

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage bookings.'
  }
  return error.response?.data?.message || fallback
}

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'C'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        statusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [viewTarget, setViewTarget] = useState(null)
  const [technicianDraft, setTechnicianDraft] = useState('')
  const [statusDraft, setStatusDraft] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  async function fetchBookings(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/bookings')
      if (response.data.success) {
        const list = response.data.bookings || []
        setBookings(list)
        setLoadError('')
        return list
      }
      setLoadError(response.data.message || 'Bookings load nahi ho sakin.')
      return null
    } catch (error) {
      console.error('Bookings API Error:', error)
      setLoadError(getApiError(error, 'Bookings load nahi ho sakin. Please try again.'))
      return null
    } finally {
      if (!silent) setLoading(false)
    }
  }

  async function fetchTechnicians() {
    try {
      const response = await axiosInstance.get('/admin/technicians')
      if (response.data.success) {
        setTechnicians(response.data.technicians || [])
      }
    } catch (error) {
      console.error('Technicians API Error:', error)
    }
  }

  useEffect(() => {
    fetchBookings()
    fetchTechnicians()
  }, [])

  const isOverlayOpen = Boolean(viewTarget) || Boolean(cancelTarget)

  useEffect(() => {
    if (!isOverlayOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setViewTarget(null)
        setCancelTarget(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOverlayOpen])

  const counts = useMemo(() => {
    const map = { all: bookings.length }
    BOOKING_STATUSES.forEach((status) => {
      map[status] = bookings.filter((booking) => booking.status === status).length
    })
    return map
  }, [bookings])

  const filteredBookings = useMemo(() => {
    const search = query.trim().toLowerCase()

    return bookings.filter((booking) => {
      const haystack = [
        booking._id,
        shortBookingId(booking._id),
        booking.user?.username,
        booking.user?.email,
        booking.appliance,
        booking.problem,
        booking.address,
        booking.technician?.username,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = !search || haystack.includes(search)
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [bookings, query, statusFilter])

  function openBooking(booking) {
    setViewTarget(booking)
    setTechnicianDraft(booking.technician?._id || '')
    setStatusDraft(booking.status || 'pending')
    setActionError('')
    setActionMessage('')
  }

  function closeBooking() {
    setViewTarget(null)
    setActionError('')
    setActionMessage('')
    setAssigning(false)
    setUpdatingStatus(false)
  }

  async function refreshViewTarget(id) {
    const list = await fetchBookings(true)
    const next = list?.find((booking) => booking._id === id)
    if (next) {
      setViewTarget(next)
      setTechnicianDraft(next.technician?._id || '')
      setStatusDraft(next.status || 'pending')
    }
  }

  async function handleAssign() {
    if (!viewTarget || !technicianDraft) {
      setActionError('Please select a technician.')
      return
    }

    setAssigning(true)
    setActionError('')
    setActionMessage('')

    try {
      await axiosInstance.put(`/bookings/${viewTarget._id}/assign-technician`, {
        technicianId: technicianDraft,
      })
      await refreshViewTarget(viewTarget._id)
      setActionMessage('Technician assigned successfully.')
    } catch (error) {
      console.error('Assign technician error:', error)
      setActionError(getApiError(error, 'Technician assign nahi ho saka.'))
    } finally {
      setAssigning(false)
    }
  }

  async function handleStatusUpdate() {
    if (!viewTarget) return

    setUpdatingStatus(true)
    setActionError('')
    setActionMessage('')

    try {
      await axiosInstance.put(`/admin/bookings/${viewTarget._id}/status`, {
        status: statusDraft,
      })
      await refreshViewTarget(viewTarget._id)
      setActionMessage('Booking status updated successfully.')
    } catch (error) {
      console.error('Update booking status error:', error)
      setActionError(getApiError(error, 'Booking status update nahi ho saka.'))
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function handleCancelBooking() {
    if (!cancelTarget) return

    setCancelling(true)
    setActionError('')

    try {
      await axiosInstance.put(`/admin/bookings/${cancelTarget._id}/status`, {
        status: 'cancelled',
      })
      await fetchBookings(true)
      setViewTarget((current) =>
        current && current._id === cancelTarget._id
          ? { ...current, status: 'cancelled' }
          : current
      )
      setActionMessage('Booking cancelled successfully.')
      setCancelTarget(null)
    } catch (error) {
      console.error('Cancel booking error:', error)
      setActionError(getApiError(error, 'Booking cancel nahi ho saki.'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search bookings..."
    >
      <PageBanner title="Bookings" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Bookings list" className="admin-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Bookings
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {bookings.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Assign technicians and manage appliance repair requests.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search bookings</span>
                <i
                  className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search customer, appliance, address..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-72"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  fetchBookings()
                  fetchTechnicians()
                }}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <i className="ri-refresh-line text-base" aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <div className="account-nav-scroll flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-3">
            {[{ key: 'all', label: 'All' }, ...BOOKING_STATUSES.map((status) => ({ key: status, label: formatStatus(status) }))].map(
              (tab) => {
                const active = statusFilter === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#F7CF21] text-gray-950'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        active ? 'bg-gray-950/10 text-gray-800' : 'bg-white text-gray-500'
                      }`}
                    >
                      {counts[tab.key] || 0}
                    </span>
                  </button>
                )
              }
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="admin-list-table">
              <thead>
                <tr>
                  <th scope="col">Booking</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Appliance</th>
                  <th scope="col">Scheduled</th>
                  <th scope="col">Technician</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <tr key={`skeleton-${index}`}>
                      <td colSpan={7}>
                        <div className="h-10 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))
                ) : loadError ? (
                  <tr>
                    <td colSpan={7} className="py-14 text-center">
                      <i
                        className="ri-error-warning-line text-3xl text-red-300"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => fetchBookings()}
                        className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        <p className="text-sm font-semibold text-gray-900">
                          #{shortBookingId(booking._id)}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatDate(booking.createdAt)}
                        </p>
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBEBA0]/70 text-xs font-bold text-[#7a6a2e]">
                            {getInitials(booking.user?.username || '')}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {booking.user?.username || 'Deleted user'}
                            </p>
                            <p className="truncate text-xs text-gray-400">
                              {booking.user?.email || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm font-medium text-gray-900">
                          {booking.appliance || '—'}
                        </p>
                        <p className="max-w-[15rem] truncate text-xs text-gray-400">
                          {booking.problem || '—'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap text-gray-600">
                        {formatDate(booking.bookingDate)}
                      </td>
                      <td className="text-gray-600">
                        {booking.technician?.username || (
                          <span className="text-xs text-gray-400">Not assigned</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openBooking(booking)}
                            aria-label={`View booking ${shortBookingId(booking._id)}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                          >
                            <i className="ri-eye-line text-base" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                        <i className="ri-calendar-check-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {bookings.length === 0
                          ? 'No bookings yet'
                          : 'No bookings match your filters'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {bookings.length === 0
                          ? 'Customer booking requests will appear here.'
                          : 'Try a different search or status.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!loading && !loadError && bookings.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-700">
                {filteredBookings.length}
              </span>{' '}
              of <span className="font-semibold text-gray-700">{bookings.length}</span>{' '}
              bookings
            </div>
          )}
        </section>
      </div>

      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-booking-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="admin-booking-title" className="text-lg font-semibold text-gray-950">
                  Booking #{shortBookingId(viewTarget._id)}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Requested on {formatDateTime(viewTarget.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeBooking}
                aria-label="Close booking details"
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
                  <p className="truncate text-xs text-gray-500">
                    {viewTarget.user?.email || '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Status
                  </p>
                  <div className="mt-1.5">
                    <StatusBadge status={viewTarget.status} />
                  </div>
                </div>
              </div>

              <dl className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Appliance</dt>
                  <dd className="text-right text-sm font-medium text-gray-900">
                    {viewTarget.appliance || '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Problem</dt>
                  <dd className="max-w-[60%] text-right text-sm text-gray-700">
                    {viewTarget.problem || '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Scheduled date</dt>
                  <dd className="text-right text-sm font-medium text-gray-900">
                    {formatDate(viewTarget.bookingDate)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Address</dt>
                  <dd className="max-w-[60%] text-right text-sm text-gray-700">
                    {viewTarget.address || '—'}
                  </dd>
                </div>
              </dl>

              {/* Assign technician */}
              <div className="rounded-lg border border-gray-200 px-4 py-4">
                <p className="text-sm font-semibold text-gray-900">Assign technician</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={technicianDraft}
                    onChange={(event) => {
                      setTechnicianDraft(event.target.value)
                      setActionError('')
                      setActionMessage('')
                    }}
                    aria-label="Select technician"
                    className="h-11 flex-1 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  >
                    <option value="">Select technician</option>
                    {technicians.map((technician) => (
                      <option key={technician._id} value={technician.user?._id || ''}>
                        {technician.user?.username || 'Technician'}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAssign}
                    disabled={assigning || !technicianDraft}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {assigning ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Assigning...
                      </>
                    ) : (
                      <>
                        <i className="ri-user-add-line" aria-hidden="true" />
                        Assign
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-400">
                  {viewTarget.technician?.username
                    ? `Currently assigned to ${viewTarget.technician.username}.`
                    : 'No technician assigned yet.'}
                </p>
              </div>

              {/* Status update */}
              <div className="rounded-lg border border-gray-200 px-4 py-4">
                <p className="text-sm font-semibold text-gray-900">Booking status</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={statusDraft}
                    onChange={(event) => {
                      setStatusDraft(event.target.value)
                      setActionError('')
                      setActionMessage('')
                    }}
                    aria-label="Booking status"
                    className="h-11 flex-1 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                  >
                    {BOOKING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleStatusUpdate}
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

                {viewTarget.status !== 'cancelled' && viewTarget.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCancelTarget(viewTarget)
                      setActionError('')
                      setActionMessage('')
                    }}
                    className="mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <i className="ri-close-circle-line" aria-hidden="true" />
                    Cancel Booking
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
                onClick={closeBooking}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              <i className="ri-close-circle-line" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Cancel Booking?</h2>
            <p className="mt-1 text-sm text-gray-500">
              Booking{' '}
              <span className="font-medium text-gray-800">
                #{shortBookingId(cancelTarget._id)}
              </span>{' '}
              for {cancelTarget.appliance || 'this appliance'} will be marked as cancelled.
            </p>
            {actionError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {actionError}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setCancelTarget(null)
                  setActionError('')
                }}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminBookings

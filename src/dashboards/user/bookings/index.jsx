import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import {
  BOOKING_STATUSES,
  USER_NAV_ITEMS,
  bookingStatusStyles,
  formatDate,
  formatDateTime,
  formatStatus,
  getApiError,
  shortBookingId,
} from '../userDashboardUtils'
import '../user-dashboard.css'

const tabs = [
  { key: 'all', label: 'All' },
  ...BOOKING_STATUSES.map((status) => ({ key: status, label: formatStatus(status) })),
]

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        bookingStatusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function UserBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [viewTarget, setViewTarget] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  async function fetchBookings(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/bookings/my-bookings')
      if (response.data.success) {
        setBookings(response.data.bookings || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Bookings load nahi ho sakin.')
      }
    } catch (error) {
      console.error('Bookings API Error:', error)
      setLoadError(getApiError(error, 'Bookings load nahi ho sakin. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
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
        setActionError('')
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

  function openDetails(booking) {
    setViewTarget(booking)
    setActionError('')
    setActionMessage('')
  }

  function closeDetails() {
    setViewTarget(null)
    setActionError('')
  }

  function openCancel(booking) {
    setCancelTarget(booking)
    setActionError('')
    setActionMessage('')
  }

  async function handleCancel() {
    if (!cancelTarget) return

    setCancelling(true)
    setActionError('')

    try {
      await axiosInstance.put(`/bookings/${cancelTarget._id}/cancel`)

      setBookings((current) =>
        current.map((booking) =>
          booking._id === cancelTarget._id
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      )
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
      panelTitle="Customer Panel"
      roleLabel="Customer"
      fallbackName="Customer"
      navItems={USER_NAV_ITEMS}
      searchPlaceholder="Search bookings..."
    >
      <PageBanner title="My Bookings" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Bookings list" className="user-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Bookings
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {bookings.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Track your appliance repair requests and cancel pending bookings.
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
                  placeholder="Search appliance, problem, address..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-72"
                />
              </label>

              <Link
                to="/user/book-appliance"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a]"
              >
                <i className="ri-add-line text-base" aria-hidden="true" />
                Book Appliance
              </Link>
            </div>
          </div>

          <div className="account-nav-scroll flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-3">
            {tabs.map((tab) => {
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
            })}
          </div>

          {actionMessage && (
            <div className="flex items-start justify-between gap-3 border-b border-emerald-100 bg-emerald-50 px-5 py-3 text-sm text-emerald-700">
              <span className="flex items-center gap-2">
                <i className="ri-checkbox-circle-line" aria-hidden="true" />
                {actionMessage}
              </span>
              <button
                type="button"
                onClick={() => setActionMessage('')}
                aria-label="Dismiss message"
                className="text-emerald-600"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="user-list-table">
              <thead>
                <tr>
                  <th scope="col">Booking</th>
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
                      <td colSpan={6}>
                        <div className="h-10 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))
                ) : loadError ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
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
                        <p className="text-sm font-medium text-gray-900">
                          {booking.appliance || '—'}
                        </p>
                        <p className="max-w-[16rem] truncate text-xs text-gray-400">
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
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetails(booking)}
                            aria-label={`View booking ${shortBookingId(booking._id)}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                          >
                            <i className="ri-eye-line text-base" aria-hidden="true" />
                          </button>
                          {booking.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => openCancel(booking)}
                              aria-label={`Cancel booking ${shortBookingId(booking._id)}`}
                              title="Cancel booking"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-500 transition hover:bg-red-50"
                            >
                              <i className="ri-close-circle-line text-base" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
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
                          ? 'Book your first appliance repair to get started.'
                          : 'Try a different search or status.'}
                      </p>
                      {bookings.length === 0 && (
                        <Link
                          to="/user/book-appliance"
                          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                        >
                          <i className="ri-add-line" aria-hidden="true" />
                          Book Appliance
                        </Link>
                      )}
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

      {/* Details modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            className="relative my-auto w-full max-w-lg rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2
                  id="booking-details-title"
                  className="text-lg font-semibold text-gray-950"
                >
                  Booking #{shortBookingId(viewTarget._id)}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Requested on {formatDateTime(viewTarget.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">Status</span>
                <StatusBadge status={viewTarget.status} />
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
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Technician</dt>
                  <dd className="text-right">
                    {viewTarget.technician?.username ? (
                      <>
                        <p className="text-sm font-medium text-gray-900">
                          {viewTarget.technician.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          {viewTarget.technician.email || ''}
                        </p>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500">Not assigned yet</span>
                    )}
                  </dd>
                </div>
              </dl>

              {actionError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {actionError}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-between">
              {viewTarget.status === 'pending' ? (
                <button
                  type="button"
                  onClick={() => {
                    closeDetails()
                    openCancel(viewTarget)
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-red-200 px-5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <i className="ri-close-circle-line" aria-hidden="true" />
                  Cancel Booking
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={closeDetails}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel confirm modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              <i className="ri-close-circle-line" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Cancel Booking?</h2>
            <p className="mt-1 text-sm text-gray-500">
              Are you sure you want to cancel booking{' '}
              <span className="font-medium text-gray-800">
                #{shortBookingId(cancelTarget._id)}
              </span>{' '}
              for {cancelTarget.appliance || 'this appliance'}? This action cannot be
              undone.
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
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {cancelling ? (
                  <>
                    <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                    Cancelling...
                  </>
                ) : (
                  'Cancel Booking'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default UserBookings

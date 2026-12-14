import { useEffect, useMemo, useState } from 'react'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import {
  JOB_STATUSES,
  TECHNICIAN_NAV_ITEMS,
  formatDate,
  formatDateTime,
  formatStatus,
  getApiError,
  getInitials,
  jobStatusStyles,
  shortJobId,
} from '../technicianDashboardUtils'
import '../technician-dashboard.css'

const tabs = [
  { key: 'all', label: 'All' },
  ...JOB_STATUSES.map((status) => ({ key: status, label: formatStatus(status) })),
]

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        jobStatusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function TechnicianBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [viewTarget, setViewTarget] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  async function fetchBookings(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/bookings/my-assigned-bookings')
      if (response.data.success) {
        setBookings(response.data.bookings || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Assigned jobs load nahi ho sakin.')
      }
    } catch (error) {
      console.error('Assigned bookings API Error:', error)
      setLoadError(getApiError(error, 'Assigned jobs load nahi ho sakin. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  useEffect(() => {
    if (!viewTarget) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setViewTarget(null)
        setActionError('')
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [viewTarget])

  const counts = useMemo(() => {
    const map = { all: bookings.length }
    JOB_STATUSES.forEach((status) => {
      map[status] = bookings.filter((booking) => booking.status === status).length
    })
    return map
  }, [bookings])

  const filteredBookings = useMemo(() => {
    const search = query.trim().toLowerCase()

    return bookings.filter((booking) => {
      const haystack = [
        booking._id,
        shortJobId(booking._id),
        booking.user?.username,
        booking.user?.email,
        booking.appliance,
        booking.problem,
        booking.address,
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
    setUpdatingStatus('')
  }

  async function handleStatusUpdate(nextStatus) {
    if (!viewTarget) return

    setUpdatingStatus(nextStatus)
    setActionError('')
    setActionMessage('')

    try {
      const response = await axiosInstance.put(`/bookings/${viewTarget._id}/status`, {
        status: nextStatus,
      })

      const updated = response.data?.booking || { ...viewTarget, status: nextStatus }

      // The status endpoint returns the raw booking (user id, not populated),
      // so keep the populated customer object already loaded in the list.
      const merged = {
        ...viewTarget,
        ...updated,
        user: updated.user?.username ? updated.user : viewTarget.user,
      }

      setBookings((current) =>
        current.map((booking) =>
          booking._id === viewTarget._id
            ? {
                ...booking,
                ...updated,
                user: updated.user?.username ? updated.user : booking.user,
              }
            : booking
        )
      )
      setViewTarget((current) =>
        current && current._id === viewTarget._id ? { ...current, ...merged } : current
      )
      setActionMessage(
        nextStatus === 'completed'
          ? 'Job marked as completed.'
          : 'Job status updated to in progress.'
      )
    } catch (error) {
      console.error('Update booking status error:', error)
      setActionError(getApiError(error, 'Job status update nahi ho saka.'))
    } finally {
      setUpdatingStatus('')
    }
  }

  return (
    <DashboardShell
      panelTitle="Technician Panel"
      roleLabel="Technician"
      fallbackName="Technician"
      navItems={TECHNICIAN_NAV_ITEMS}
      searchPlaceholder="Search jobs..."
    >
      <PageBanner title="My Bookings" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Assigned jobs" className="technician-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                Assigned Jobs
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {bookings.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Open a job to see customer details and update its status.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search jobs</span>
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
                onClick={() => fetchBookings()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <i className="ri-refresh-line text-base" aria-hidden="true" />
                Refresh
              </button>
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
            <table className="technician-list-table">
              <thead>
                <tr>
                  <th scope="col">Job</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Appliance</th>
                  <th scope="col">Scheduled</th>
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
                          #{shortJobId(booking._id)}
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
                              {booking.user?.username || 'Customer'}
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
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openDetails(booking)}
                            aria-label={`View job ${shortJobId(booking._id)}`}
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
                    <td colSpan={6} className="py-16 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                        <i className="ri-tools-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {bookings.length === 0
                          ? 'No assigned jobs yet'
                          : 'No jobs match your filters'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {bookings.length === 0
                          ? 'Jobs assigned to you by the admin will appear here.'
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
              <span className="font-semibold text-gray-700">{filteredBookings.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{bookings.length}</span> jobs
            </div>
          )}
        </section>
      </div>

      {/* Job details modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-details-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="job-details-title" className="text-lg font-semibold text-gray-950">
                  Job #{shortJobId(viewTarget._id)}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Requested on {formatDateTime(viewTarget.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close job details"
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
                    {viewTarget.user?.username || 'Customer'}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {viewTarget.user?.email || '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-gray-200 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Current status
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
                  <dt className="text-sm text-gray-500">Service address</dt>
                  <dd className="max-w-[60%] text-right text-sm text-gray-700">
                    {viewTarget.address || '—'}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-gray-200 px-4 py-4">
                <p className="text-sm font-semibold text-gray-900">Update job status</p>

                {viewTarget.status === 'completed' ? (
                  <p className="mt-2 flex items-center gap-2 text-sm text-emerald-600">
                    <i className="ri-checkbox-circle-line" aria-hidden="true" />
                    This job is completed.
                  </p>
                ) : viewTarget.status === 'cancelled' ? (
                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <i className="ri-forbid-line" aria-hidden="true" />
                    This job was cancelled.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    {viewTarget.status === 'assigned' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate('in-progress')}
                        disabled={Boolean(updatingStatus)}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingStatus === 'in-progress' ? (
                          <>
                            <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                            Starting...
                          </>
                        ) : (
                          <>
                            <i className="ri-play-circle-line" aria-hidden="true" />
                            Start Job
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleStatusUpdate('completed')}
                      disabled={Boolean(updatingStatus)}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-200 px-5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingStatus === 'completed' ? (
                        <>
                          <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="ri-checkbox-circle-line" aria-hidden="true" />
                          Mark as Completed
                        </>
                      )}
                    </button>
                  </div>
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
                onClick={closeDetails}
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

export default TechnicianBookings

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../components/dashboard-shell'
import PageBanner from '../../components/page-banner'
import axiosInstance from '../../utils/axiosInstance'
import UserAvatar from '../user/user-avatar'
import {
  JOB_STATUSES,
  TECHNICIAN_NAV_ITEMS,
  formatDate,
  formatStatus,
  getApiError,
  isSameDay,
  jobStatusStyles,
  shortJobId,
} from './technicianDashboardUtils'
import './technician-dashboard.css'

const quickActions = [
  {
    label: 'My Bookings',
    description: 'View and update your assigned jobs',
    icon: 'ri-calendar-check-line',
    to: '/technician/bookings',
  },
  {
    label: 'My Profile',
    description: 'See your account and professional details',
    icon: 'ri-user-3-line',
    to: '/technician/profile',
  },
  {
    label: 'View Website',
    description: 'Go back to the storefront',
    icon: 'ri-global-line',
    to: '/',
  },
]

function StatCard({ icon, label, value, tone = 'default' }) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm sm:p-5 ${
        tone === 'accent' ? 'border-[#F7CF21]/60 bg-[#FFF9DE]' : 'border-gray-200 bg-white'
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
        <i className={icon} aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-bold text-gray-950">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
    </div>
  )
}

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

function TechnicianDashboard() {
  const [profile, setProfile] = useState(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [bookingsError, setBookingsError] = useState('')

  async function fetchDashboard() {
    setLoading(true)

    const [profileResult, bookingsResult] = await Promise.allSettled([
      axiosInstance.get('/auth/profile'),
      axiosInstance.get('/bookings/my-assigned-bookings'),
    ])

    if (profileResult.status === 'fulfilled') {
      setProfile(profileResult.value.data?.user || null)
      setProfileError('')
    } else {
      console.error('Profile API Error:', profileResult.reason)
      setProfileError(getApiError(profileResult.reason, 'Profile load nahi ho saka.'))
    }

    if (bookingsResult.status === 'fulfilled') {
      setBookings(bookingsResult.value.data?.bookings || [])
      setBookingsError('')
    } else {
      console.error('Assigned bookings API Error:', bookingsResult.reason)
      setBookingsError(getApiError(bookingsResult.reason, 'Assigned jobs load nahi ho sakin.'))
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const stats = useMemo(() => {
    const count = (status) => bookings.filter((booking) => booking.status === status).length

    return {
      total: bookings.length,
      assigned: count('assigned'),
      inProgress: count('in-progress'),
      completed: count('completed'),
    }
  }, [bookings])

  const todayJobs = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            isSameDay(booking.bookingDate) &&
            ['assigned', 'in-progress'].includes(booking.status)
        )
        .sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate)),
    [bookings]
  )

  const recentJobs = useMemo(() => bookings.slice(0, 5), [bookings])

  const displayName = profile?.username || 'Technician'
  const displayEmail = profile?.email || '—'

  return (
    <DashboardShell
      panelTitle="Technician Panel"
      roleLabel="Technician"
      fallbackName="Technician"
      navItems={TECHNICIAN_NAV_ITEMS}
      searchPlaceholder="Search jobs..."
    >
      <PageBanner title="Technician Dashboard" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Profile strip */}
        <section className="technician-list-card p-5 sm:p-6">
          {loading ? (
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 animate-pulse rounded-full bg-gray-100" />
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-56 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <UserAvatar
                  user={{ username: displayName, image: profile?.image }}
                  sizeClass="h-16 w-16 text-lg sm:h-20 sm:w-20"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-gray-950 sm:text-2xl">
                    {displayName}
                  </h2>
                  <p className="truncate text-sm text-gray-500">{displayEmail}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 font-semibold text-sky-600">
                      Technician
                    </span>
                    <span>Joined {formatDate(profile?.createdAt)}</span>
                    {profile?.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-600">
                        <i className="ri-verified-badge-line" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  {profileError && <p className="mt-2 text-xs text-red-500">{profileError}</p>}
                </div>
              </div>

              <Link
                to="/technician/profile"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a]"
              >
                View Profile
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        {/* Stats */}
        <section aria-label="Job summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            icon="ri-tools-line"
            label="Total Jobs"
            value={loading ? '...' : stats.total}
            tone="accent"
          />
          <StatCard
            icon="ri-calendar-check-line"
            label="Assigned"
            value={loading ? '...' : stats.assigned}
          />
          <StatCard
            icon="ri-loader-3-line"
            label="In Progress"
            value={loading ? '...' : stats.inProgress}
          />
          <StatCard
            icon="ri-checkbox-circle-line"
            label="Completed"
            value={loading ? '...' : stats.completed}
          />
        </section>

        {bookingsError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            <span className="flex items-center gap-2">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {bookingsError}
            </span>
            <button type="button" onClick={fetchDashboard} className="font-semibold underline">
              Try again
            </button>
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          {/* Today's schedule */}
          <section className="technician-list-card xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-950">Today&apos;s Schedule</h2>
                <p className="mt-1 text-sm text-gray-500">Jobs assigned to you for today.</p>
              </div>
              <span className="rounded-full bg-[#FBEBA0] px-3 py-1 text-xs font-semibold text-[#7a6a2e]">
                {loading ? '...' : `${todayJobs.length} ${todayJobs.length === 1 ? 'Job' : 'Jobs'}`}
              </span>
            </div>

            {loading ? (
              <div className="space-y-3 px-5 py-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-10 animate-pulse rounded bg-gray-100" />
                ))}
              </div>
            ) : todayJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                  <i className="ri-calendar-check-line" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-gray-900">No jobs scheduled today</p>
                <p className="mt-1 max-w-sm text-xs text-gray-500">
                  New repair jobs assigned by the admin will appear here.
                </p>
                <Link
                  to="/technician/bookings"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-xs font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  View All Jobs
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {todayJobs.map((job) => (
                  <li key={job._id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
                      <i className="ri-tools-line" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-950">
                        {job.appliance || 'Appliance repair'}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {job.user?.username || 'Customer'} · {job.address || 'No address'}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                    <Link
                      to="/technician/bookings"
                      className="text-xs font-semibold text-[#8a7617] hover:text-gray-900"
                    >
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="space-y-6">
            {/* Quick actions */}
            <section className="technician-list-card">
              <h2 className="border-b border-gray-100 px-5 py-4 text-lg font-semibold text-gray-950">
                Quick Actions
              </h2>
              <ul>
                {quickActions.map((action) => (
                  <li key={action.label}>
                    <Link
                      to={action.to}
                      className="group flex items-center gap-3 border-b border-gray-100 px-5 py-3.5 transition hover:bg-gray-50 last:border-0"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
                        <i className={action.icon} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-gray-900">
                          {action.label}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                          {action.description}
                        </span>
                      </span>
                      <i
                        className="ri-arrow-right-line text-gray-400 transition group-hover:text-orange-500"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Status overview */}
            <section className="technician-list-card p-5">
              <h2 className="text-lg font-semibold text-gray-950">Job Status</h2>
              <ul className="mt-4 space-y-3">
                {JOB_STATUSES.map((status) => {
                  const count = bookings.filter((booking) => booking.status === status).length
                  const percent = stats.total ? Math.round((count / stats.total) * 100) : 0

                  return (
                    <li key={status}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-medium text-gray-700">{formatStatus(status)}</span>
                        <span className="text-gray-500">
                          {count} · {percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-[#F7CF21]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          </div>
        </div>

        {/* Recent jobs */}
        <section className="technician-list-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-950">Recent Jobs</h2>
              <p className="mt-1 text-sm text-gray-500">Your latest assigned repair requests.</p>
            </div>
            <Link
              to="/technician/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
            >
              View all
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 px-5 py-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-10 animate-pulse rounded bg-gray-100" />
              ))}
            </div>
          ) : recentJobs.length === 0 ? (
            <div className="py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                <i className="ri-tools-line" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-gray-900">No assigned jobs yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Jobs assigned to you by the admin will show up here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="technician-list-table">
                <thead>
                  <tr>
                    <th scope="col">Job</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Appliance</th>
                    <th scope="col">Scheduled</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map((job) => (
                    <tr key={job._id}>
                      <td className="whitespace-nowrap font-semibold text-gray-900">
                        #{shortJobId(job._id)}
                      </td>
                      <td>
                        <p className="max-w-[12rem] truncate text-sm font-medium text-gray-900">
                          {job.user?.username || 'Customer'}
                        </p>
                        <p className="max-w-[12rem] truncate text-xs text-gray-400">
                          {job.user?.email || '—'}
                        </p>
                      </td>
                      <td>
                        <p className="text-sm font-medium text-gray-900">
                          {job.appliance || '—'}
                        </p>
                        <p className="max-w-[16rem] truncate text-xs text-gray-400">
                          {job.problem || '—'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap text-gray-600">
                        {formatDate(job.bookingDate)}
                      </td>
                      <td>
                        <StatusBadge status={job.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}

export default TechnicianDashboard

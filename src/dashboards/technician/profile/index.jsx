import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import UserAvatar from '../../user/user-avatar'
import EmailChangeForm from '../../../components/email-change'
import {
  TECHNICIAN_NAV_ITEMS,
  formatDate,
  getApiError,
} from '../technicianDashboardUtils'
import '../technician-dashboard.css'

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="max-w-[60%] text-right text-sm font-medium text-gray-900">{value}</dd>
    </div>
  )
}

function TechnicianProfile() {
  const [user, setUser] = useState(null)
  const [technician, setTechnician] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  async function fetchProfile() {
    setLoading(true)
    try {
      const response = await axiosInstance.get('/technician/profile')
      if (response.data.success) {
        setUser(response.data.user || null)
        setTechnician(response.data.technician || null)
        setStats(response.data.stats || null)
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Profile load nahi ho saka.')
      }
    } catch (error) {
      console.error('Technician profile API Error:', error)
      setLoadError(getApiError(error, 'Profile load nahi ho saka. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  function handleEmailChanged(updated) {
    if (!updated) return
    setUser((current) => ({ ...(current || {}), ...updated }))

    try {
      const stored = JSON.parse(localStorage.getItem('user') || '{}')
      localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }))
    } catch {
      localStorage.setItem('user', JSON.stringify(updated))
    }

    window.dispatchEvent(new CustomEvent('all-desert:profile-updated', { detail: updated }))
  }

  const skills = (technician?.skills || []).filter((skill) => skill?.name)
  const displayName = user?.username || 'Technician'

  return (
    <DashboardShell
      panelTitle="Technician Panel"
      roleLabel="Technician"
      fallbackName="Technician"
      navItems={TECHNICIAN_NAV_ITEMS}
      searchPlaceholder="Search..."
    >
      <PageBanner title="My Profile" />

      <div className="mx-auto max-w-[64rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <section className="technician-list-card p-6">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 animate-pulse rounded-full bg-gray-100" />
              <div className="space-y-2">
                <div className="h-4 w-44 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-60 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-40 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          </section>
        ) : loadError ? (
          <section className="technician-list-card px-6 py-14 text-center">
            <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
            <button
              type="button"
              onClick={fetchProfile}
              className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
            >
              Try again
            </button>
          </section>
        ) : (
          <>
            {/* Identity card */}
            <section className="technician-list-card p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <UserAvatar
                    user={{ username: displayName, image: user?.image }}
                    sizeClass="h-16 w-16 text-lg sm:h-20 sm:w-20"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-semibold text-gray-950 sm:text-2xl">
                      {displayName}
                    </h2>
                    <p className="truncate text-sm text-gray-500">{user?.email || '—'}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 font-semibold text-sky-600">
                        Technician
                      </span>
                      <span>Joined {formatDate(user?.createdAt)}</span>
                      {user?.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-600">
                          <i className="ri-verified-badge-line" aria-hidden="true" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-semibold sm:self-center ${
                    technician?.isApproved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  <i
                    className={
                      technician?.isApproved ? 'ri-shield-check-line' : 'ri-time-line'
                    }
                    aria-hidden="true"
                  />
                  {technician?.isApproved ? 'Approved Technician' : 'Approval Pending'}
                </span>
              </div>
            </section>

            {/* Work summary */}
            <section
              aria-label="Job summary"
              className="grid grid-cols-2 gap-4 xl:grid-cols-4"
            >
              {[
                { label: 'Total Jobs', value: stats?.total ?? 0, icon: 'ri-tools-line' },
                { label: 'Assigned', value: stats?.assigned ?? 0, icon: 'ri-calendar-check-line' },
                { label: 'In Progress', value: stats?.inProgress ?? 0, icon: 'ri-loader-3-line' },
                { label: 'Completed', value: stats?.completed ?? 0, icon: 'ri-checkbox-circle-line' },
              ].map((item) => (
                <div key={item.label} className="technician-list-card p-4 sm:p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
                    <i className={item.icon} aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-2xl font-bold text-gray-950">{item.value}</p>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </section>

            {/* Professional details */}
            <section className="technician-list-card">
              <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                  <i className="ri-tools-line" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-gray-950">Professional Details</h2>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Details set by the admin for your technician account.
                  </p>
                </div>
              </div>

              {technician ? (
                <>
                  <dl className="divide-y divide-gray-100">
                    <InfoRow label="Phone" value={technician.phone || '—'} />
                    <InfoRow label="Address" value={technician.address || '—'} />
                    <InfoRow
                      label="Experience"
                      value={
                        technician.experience
                          ? `${technician.experience} ${
                              technician.experience === 1 ? 'year' : 'years'
                            }`
                          : '—'
                      }
                    />
                    <InfoRow
                      label="Approval status"
                      value={technician.isApproved ? 'Approved' : 'Pending approval'}
                    />
                    <InfoRow
                      label="Onboarded"
                      value={formatDate(technician.createdAt)}
                    />
                  </dl>

                  <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Skills
                    </p>
                    {skills.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <li
                            key={skill._id}
                            className="rounded-full bg-[#FBEBA0]/70 px-3 py-1 text-xs font-medium text-[#7a6a2e]"
                          >
                            {skill.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-gray-500">No skills assigned yet.</p>
                    )}
                  </div>
                </>
              ) : (
                <div className="px-5 py-8 text-center sm:px-6">
                  <p className="text-sm font-medium text-gray-700">
                    Professional profile not set up yet.
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Please contact the admin to add your phone, skills and approval.
                  </p>
                </div>
              )}
            </section>

            {/* Account information */}
            <section className="technician-list-card">
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <h2 className="text-base font-semibold text-gray-950">Account Information</h2>
                <p className="mt-0.5 text-sm text-gray-500">
                  Details linked to your All Desert account.
                </p>
              </div>

              <dl className="divide-y divide-gray-100">
                <InfoRow label="Username" value={user?.username || '—'} />
                <InfoRow label="Email" value={user?.email || '—'} />
                <InfoRow
                  label="Account type"
                  value={
                    <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-600">
                      Technician
                    </span>
                  }
                />
                <InfoRow label="Joined" value={formatDate(user?.createdAt)} />
                <InfoRow
                  label="Email status"
                  value={
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        user?.isVerified
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {user?.isVerified ? 'Verified' : 'Not verified'}
                    </span>
                  }
                />
              </dl>
            </section>

            {/* Email address */}
            <section className="technician-list-card">
              <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                  <i className="ri-mail-check-line" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-gray-950">Email Address</h2>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Change your login email. We&apos;ll send a verification code to the new address.
                  </p>
                </div>
              </div>

              <div className="px-5 py-5 sm:px-6">
                <EmailChangeForm
                  currentEmail={user?.email || ''}
                  pendingEmail={user?.pendingEmail || ''}
                  onChanged={handleEmailChanged}
                />
              </div>
            </section>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                to="/technician/bookings"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <i className="ri-calendar-check-line" aria-hidden="true" />
                My Bookings
              </Link>
              <Link
                to="/technician/dashboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
              >
                Back to Dashboard
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  )
}

export default TechnicianProfile

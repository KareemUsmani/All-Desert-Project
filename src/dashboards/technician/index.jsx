import { Link } from 'react-router-dom'
import DashboardShell from '../../components/dashboard-shell'
import PageBanner from '../../components/page-banner'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/technician/dashboard' },
  { label: 'Assigned Jobs', icon: 'ri-tools-line', to: '/technician/dashboard' },
  { label: 'My Schedule', icon: 'ri-calendar-line', to: '/technician/dashboard' },
  { label: 'Earnings', icon: 'ri-wallet-3-line', to: '/technician/dashboard' },
  { label: 'Reviews', icon: 'ri-star-line', to: '/technician/dashboard' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
]

const stats = [
  { label: 'Assigned Jobs', value: '0', icon: 'ri-tools-line' },
  { label: 'In Progress', value: '0', icon: 'ri-loader-3-line' },
  { label: 'Completed Jobs', value: '0', icon: 'ri-checkbox-circle-line' },
  { label: 'Total Earnings', value: '$0.00', icon: 'ri-wallet-3-line' },
]

const quickActions = [
  { label: 'Update Availability', description: 'Let dispatch know you are free', icon: 'ri-user-follow-line', to: '/technician/dashboard' },
  { label: 'View Full Schedule', description: 'See all upcoming visits', icon: 'ri-calendar-2-line', to: '/technician/dashboard' },
  { label: 'My Reviews', description: 'Read customer feedback', icon: 'ri-star-line', to: '/technician/dashboard' },
  { label: 'Account Settings', description: 'Update your details', icon: 'ri-settings-3-line', to: '/setting' },
]

function TechnicianDashboard() {
  return (
    <DashboardShell
      panelTitle="Technician Panel"
      roleLabel="Technician"
      fallbackName="Technician"
      navItems={navItems}
      searchPlaceholder="Search jobs..."
    >
      <PageBanner title="Technician Dashboard" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <section aria-label="Job summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded border border-gray-300 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                <i className={stat.icon} aria-hidden="true" />
              </span>
              <p className="mt-4 text-2xl font-bold text-gray-950 sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs font-medium text-gray-500">{stat.label}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-3">
          {/* Today's schedule */}
          <section className="rounded border border-gray-300 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-gray-950">Today&apos;s Schedule</h2>
                <p className="text-xs text-gray-500">Jobs assigned to you for today.</p>
              </div>
              <span className="rounded-full bg-[#FBEBA0] px-3 py-1 text-[11px] font-semibold text-[#7a6a2e]">0 Jobs</span>
            </div>
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                <i className="ri-calendar-check-line" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-gray-900">No jobs scheduled today</p>
              <p className="mt-1 max-w-sm text-xs text-gray-500">
                New repair jobs assigned by the admin will appear here.
              </p>
              <Link
                to="/technician/dashboard"
                className="mt-5 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-2.5 text-xs font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                View Full Schedule
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Availability */}
          <section className="flex flex-col gap-4 rounded border border-gray-300 bg-white p-5">
            <div>
              <h2 className="text-base font-semibold text-gray-950">Availability</h2>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Set your status so the admin can assign nearby jobs to you.
              </p>
            </div>
            <div className="rounded bg-[#FBEBA0]/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-gray-600">Current status</p>
                  <p className="mt-1 text-sm font-semibold text-gray-950">Available for jobs</p>
                </div>
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="w-full rounded bg-gray-950 px-4 py-2.5 text-xs font-semibold text-[#F7CF21] transition hover:bg-gray-800"
              >
                Update Availability
              </button>
              <Link
                to="/profile"
                className="flex w-full items-center justify-center gap-2 rounded border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                View Profile
              </Link>
            </div>
          </section>

          {/* Assigned jobs */}
          <section className="overflow-hidden rounded border border-gray-300 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <h2 className="text-base font-semibold text-gray-950">Assigned Jobs</h2>
              <span className="text-xs text-gray-500">All time</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Job ID</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Appliance</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Schedule</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center">
                      <i className="ri-tools-line text-3xl text-gray-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-medium text-gray-500">No assigned jobs yet</p>
                      <p className="mt-1 text-xs text-gray-400">Jobs assigned to you will show up here.</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick actions */}
          <section className="rounded border border-gray-300 bg-white">
            <h2 className="border-b border-gray-200 px-5 py-4 text-base font-semibold text-gray-950">Quick Actions</h2>
            <ul>
              {quickActions.map((action) => (
                <li key={action.label}>
                  <Link
                    to={action.to}
                    className="group flex items-center gap-3 border-b border-gray-100 px-5 py-3.5 transition hover:bg-gray-50 last:border-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#FBEBA0] text-base text-[#7a6a2e]">
                      <i className={action.icon} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-gray-900">{action.label}</span>
                      <span className="block truncate text-xs text-gray-500">{action.description}</span>
                    </span>
                    <i className="ri-arrow-right-line text-gray-400 transition group-hover:text-orange-500" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </DashboardShell>
  )
}

export default TechnicianDashboard

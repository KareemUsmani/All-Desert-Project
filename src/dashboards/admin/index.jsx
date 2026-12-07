import { Link } from 'react-router-dom'
import DashboardShell from '../../components/dashboard-shell'
import PageBanner from '../../components/page-banner'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/admin/dashboard' },
  { label: 'Users', icon: 'ri-group-line', to: '/admin/dashboard' },
  { label: 'Technicians', icon: 'ri-user-settings-line', to: '/admin/dashboard' },
  { label: 'Products', icon: 'ri-store-3-line', to: '/admin/dashboard' },
  { label: 'Orders', icon: 'ri-shopping-bag-3-line', to: '/admin/dashboard' },
  { label: 'Bidding', icon: 'ri-auction-line', to: '/admin/dashboard' },
  { label: 'Payments', icon: 'ri-bank-card-line', to: '/admin/dashboard' },
  { label: 'Reports', icon: 'ri-bar-chart-2-line', to: '/admin/dashboard' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
]

const stats = [
  { label: 'Total Users', value: '0', icon: 'ri-group-line' },
  { label: 'Technicians', value: '0', icon: 'ri-user-settings-line' },
  { label: 'Products', value: '0', icon: 'ri-store-3-line' },
  { label: 'Bookings', value: '0', icon: 'ri-calendar-check-line' },
  { label: 'Active Bids', value: '0', icon: 'ri-auction-line' },
  { label: 'Revenue', value: '$0.00', icon: 'ri-wallet-3-line' },
]

const quickActions = [
  { label: 'Add Product', description: 'Create a new listing', icon: 'ri-add-box-line', to: '/admin/dashboard' },
  { label: 'Add Technician', description: 'Register a technician', icon: 'ri-user-add-line', to: '/admin/dashboard' },
  { label: 'Manage Users', description: 'View and edit accounts', icon: 'ri-group-line', to: '/admin/dashboard' },
  { label: 'View Reports', description: 'Sales and booking reports', icon: 'ri-bar-chart-2-line', to: '/admin/dashboard' },
]

function AdminDashboard() {
  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search dashboard..."
    >
      <PageBanner title="Admin Dashboard" />

      <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <section aria-label="Dashboard summary" className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded border border-gray-300 bg-white p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded bg-[#FBEBA0] text-base text-[#7a6a2e]">
                <i className={stat.icon} aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-bold text-gray-950">{stat.value}</p>
              <p className="mt-0.5 text-[11px] font-medium text-gray-500">{stat.label}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-3">
          {/* Recent orders */}
          <section className="overflow-hidden rounded border border-gray-300 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-gray-950">Recent Orders</h2>
                <p className="text-xs text-gray-500">Latest appliance orders placed on the site.</p>
              </div>
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 transition hover:text-orange-500"
              >
                View all
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Order</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Amount</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center">
                      <i className="ri-shopping-bag-3-line text-3xl text-gray-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-medium text-gray-500">No orders yet</p>
                      <p className="mt-1 text-xs text-gray-400">New orders will appear here.</p>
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

          {/* Pending approvals */}
          <section className="rounded border border-gray-300 bg-white xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <h2 className="text-base font-semibold text-gray-950">Pending Approvals</h2>
              <span className="rounded-full bg-[#FBEBA0] px-3 py-1 text-[11px] font-semibold text-[#7a6a2e]">0 Pending</span>
            </div>
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                <i className="ri-checkbox-circle-line" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-semibold text-gray-900">Nothing waiting for approval</p>
              <p className="mt-1 max-w-sm text-xs text-gray-500">
                New technician accounts and product submissions will appear here for review.
              </p>
            </div>
          </section>

          {/* Activity */}
          <section className="rounded border border-gray-300 bg-white">
            <h2 className="border-b border-gray-200 px-5 py-4 text-base font-semibold text-gray-950">Recent Activity</h2>
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <i className="ri-history-line text-3xl text-gray-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-gray-500">No activity yet</p>
              <p className="mt-1 text-xs text-gray-400">System events will be listed here.</p>
            </div>
          </section>
        </div>
      </div>
    </DashboardShell>
  )
}

export default AdminDashboard

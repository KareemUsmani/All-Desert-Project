import { Link } from 'react-router-dom'
import { useState } from 'react'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'
import { getLoggedInUser } from '../../utils/getLoggedInUser'
import personAvatar from '../../assets/person 1.png'

const stats = [
  { label: 'My Orders', value: '0', icon: 'ri-stack-line' },
  { label: 'Bought Packages', value: '0', icon: 'ri-shopping-bag-3-line' },
  { label: 'Active Bids', value: '0', icon: 'ri-auction-line' },
  { label: 'Repair Bookings', value: '0', icon: 'ri-tools-line' },
]

const quickActions = [
  { label: 'Book a Repair', description: 'Schedule a technician visit', icon: 'ri-tools-line', to: '/appliance-repairs' },
  { label: 'Shop Marketplace', description: 'Browse appliances and parts', icon: 'ri-store-3-line', to: '/market-place' },
  { label: 'Place a Bid', description: 'Find deals in the bidding rooms', icon: 'ri-auction-line', to: '/bidding-marketplace' },
  { label: 'Edit My Profile', description: 'Update your account details', icon: 'ri-user-settings-line', to: '/profile' },
]

const orderTabs = ['All', 'Active', 'Completed']

function UserDashboard() {
  const [user] = useState(() => getLoggedInUser())
  const [orderTab, setOrderTab] = useState('All')

  return (
    <>
      <PageBanner title="Dashboard" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar extended />

          <div className="min-w-0 space-y-6">
            {/* Profile strip */}
            <section className="flex flex-col gap-5 rounded border border-gray-300 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <img
                  src={user.avatar || personAvatar}
                  alt=""
                  className="h-20 w-20 shrink-0 rounded-full border border-gray-200 object-cover"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-gray-950 sm:text-2xl">{user.name}</h2>
                  <p className="truncate text-sm text-gray-500">{user.email || 'Complete your profile details'}</p>
                </div>
              </div>
              <Link
                to="/profile"
                className="inline-flex shrink-0 items-center justify-center gap-3 rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                Edit Profile
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </section>

            {/* Stats */}
            <section aria-label="Account summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded border border-gray-300 bg-white p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                    <i className={stat.icon} aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-3xl font-bold text-gray-950">{stat.value}</p>
                  <p className="mt-1 text-xs font-medium text-gray-500">{stat.label}</p>
                </div>
              ))}
            </section>

            <div className="grid gap-6 xl:grid-cols-3">
              {/* Recent orders */}
              <section className="rounded border border-gray-300 bg-white xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
                  <h2 className="text-lg font-semibold text-gray-950">Recent Orders</h2>
                  <Link
                    to="/orders"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition hover:text-orange-500"
                  >
                    View all
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>

                <div className="account-nav-scroll mt-4 flex gap-6 overflow-x-auto border-b border-gray-200 px-5 sm:px-6">
                  {orderTabs.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setOrderTab(tab)}
                      aria-pressed={orderTab === tab}
                      className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition ${
                        orderTab === tab
                          ? 'border-orange-500 text-orange-500'
                          : 'border-transparent text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {tab} (0)
                    </button>
                  ))}
                </div>

                <EmptyState
                  title="Your order list is empty"
                  description="Orders you place will show up here once you start shopping."
                />
              </section>

              <div className="space-y-6">
                {/* Upcoming service */}
                <section className="rounded border border-gray-300 bg-white p-5">
                  <h2 className="text-lg font-semibold text-gray-950">Upcoming Service</h2>
                  <div className="mt-4 flex flex-col items-center rounded bg-[#FBEBA0]/60 px-4 py-8 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#7a6a2e]">
                      <i className="ri-calendar-check-line" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-gray-900">No upcoming appointments</p>
                    <p className="mt-1 text-xs text-gray-600">Book a technician whenever you need a repair.</p>
                    <Link
                      to="/appliance-repairs"
                      className="mt-4 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-4 py-2 text-xs font-semibold text-gray-950 transition hover:bg-yellow-400"
                    >
                      Book a Repair
                      <i className="ri-arrow-right-line" aria-hidden="true" />
                    </Link>
                  </div>
                </section>

                {/* Quick actions */}
                <section className="rounded border border-gray-300 bg-white">
                  <h2 className="border-b border-gray-200 px-5 py-4 text-lg font-semibold text-gray-950">Quick Actions</h2>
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
          </div>
        </div>
      </div>
    </>
  )
}

export default UserDashboard

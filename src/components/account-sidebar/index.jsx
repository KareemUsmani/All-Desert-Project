import { Link, useLocation } from 'react-router-dom'

const accountLinks = [
  { label: 'My Orders', icon: 'ri-stack-line', to: '/orders' },
  { label: 'My Brought Packages', icon: 'ri-shopping-bag-3-line', to: '/brought-packages' },
  { label: 'My Address', icon: 'ri-map-pin-line', to: '/address' },
  { label: 'My Payment Options', icon: 'ri-bank-card-line', to: '/payment' },
]

const dashboardLinks = [
  { label: 'Dashboard', icon: 'ri-dashboard-3-line', to: '/user/dashboard' },
  ...accountLinks,
  { label: 'Notifications', icon: 'ri-notification-3-line', to: '/notification' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
  { label: 'Help & Support', icon: 'ri-question-line', to: '/help' },
]

function AccountSidebar({ extended = false }) {
  const location = useLocation()
  const links = extended ? dashboardLinks : accountLinks

  return (
    <aside aria-label="Account navigation" className="min-w-0 lg:pt-1">
      <nav className="account-nav-scroll flex w-full max-w-full gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
        {links.map((link) => {
          const isActive = location.pathname === link.to
          return (
            <Link
              key={link.to}
              to={link.to}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded px-3 py-3 text-sm font-medium transition-colors lg:px-4 ${
                isActive ? 'text-orange-500' : 'text-gray-800 hover:text-orange-500'
              }`}
            >
              <i className={`${link.icon} text-lg`} aria-hidden="true" />
              <span className="whitespace-nowrap">{link.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

export default AccountSidebar

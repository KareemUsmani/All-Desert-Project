import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import logo from '../../assets/logo.png'
import axiosInstance from '../../utils/axiosInstance'
import { getLoggedInUser, normalizeUser } from '../../utils/getLoggedInUser'
import { fetchUnreadNotificationCount } from '../../dashboards/notificationCounts'
import { NOTIFICATIONS_UPDATED_EVENT } from '../../dashboards/notificationHelpers'

const profileLinks = [
  { label: 'View Website', icon: 'ri-global-line', to: '/' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/profile' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
]

const adminProfileLinks = [
  { label: 'View Website', icon: 'ri-global-line', to: '/' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/admin/settings' },
  { label: 'Notifications', icon: 'ri-notification-3-line', to: '/admin/notifications' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/admin/settings' },
]

const userProfileLinks = [
  { label: 'View Website', icon: 'ri-global-line', to: '/' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/user/profile' },
  { label: 'My Bookings', icon: 'ri-calendar-check-line', to: '/user/bookings' },
  { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
]

const technicianProfileLinks = [
  { label: 'View Website', icon: 'ri-global-line', to: '/' },
  { label: 'My Profile', icon: 'ri-user-3-line', to: '/technician/profile' },
  { label: 'My Bookings', icon: 'ri-calendar-check-line', to: '/technician/bookings' },
]

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

const resolveAvatarUrl = (image) => {
  const value = (image || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/uploads/') || value.startsWith('uploads/')) {
    return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`
  }
  if (value.startsWith('/')) return value
  return `${API_ORIGIN}/uploads/${value.replace(/^\/+/, '')}`
}

function DashboardShell({ panelTitle, roleLabel, fallbackName = 'User', navItems, searchPlaceholder = 'Search...', children }) {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [user, setUser] = useState(() => getLoggedInUser(fallbackName))
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const profileRef = useRef(null)

  const isAdminArea = location.pathname.startsWith('/admin')
  const isUserArea = location.pathname.startsWith('/user')
  const isTechnicianArea = location.pathname.startsWith('/technician')
  let activeProfileLinks = profileLinks
  if (isAdminArea) activeProfileLinks = adminProfileLinks
  else if (isUserArea) activeProfileLinks = userProfileLinks
  else if (isTechnicianArea) activeProfileLinks = technicianProfileLinks
  let notificationsTo = '/notification'
  if (isAdminArea) notificationsTo = '/admin/notifications'
  else if (isUserArea) notificationsTo = '/user/notifications'
  else if (isTechnicianArea) notificationsTo = '/technician/notifications'

  const notificationRole = isAdminArea
    ? 'admin'
    : isTechnicianArea
      ? 'technician'
      : isUserArea
        ? 'user'
        : user.role === 'admin'
          ? 'admin'
          : user.role === 'technician'
            ? 'technician'
            : 'user'
  const avatarSrc = resolveAvatarUrl(user.avatar)

  // Show the real logged-in account (name, email, avatar) instead of stale
  // localStorage data left behind by a previous session.
  useEffect(() => {
    let active = true

    const applyProfile = (profile) => {
      if (active && profile) {
        setUser(normalizeUser(profile, fallbackName))
      }
    }

    const loadProfile = () => {
      axiosInstance
        .get('/auth/profile')
        .then((response) => {
          applyProfile(response.data?.user)
        })
        .catch(() => {
          // Keep the locally cached identity when the profile call fails.
        })
    }

    loadProfile()

    const handleProfileUpdated = (event) => {
      if (event.detail) applyProfile(event.detail)
      else loadProfile()
    }

    window.addEventListener('all-desert:profile-updated', handleProfileUpdated)

    return () => {
      active = false
      window.removeEventListener('all-desert:profile-updated', handleProfileUpdated)
    }
  }, [fallbackName])

  const handleSignOut = () => {
    ;['token', 'user', 'authUser', 'currentUser'].forEach((key) => {
      localStorage.removeItem(key)
      sessionStorage.removeItem(key)
    })
    setProfileOpen(false)
    setSidebarOpen(false)
  }

  useEffect(() => {
    let active = true

    const refreshUnreadCount = () => {
      fetchUnreadNotificationCount(notificationRole)
        .then((count) => {
          if (active) setUnreadNotifications(count)
        })
        .catch(() => {
          if (active) setUnreadNotifications(0)
        })
    }

    refreshUnreadCount()

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshUnreadCount)
    window.addEventListener('focus', refreshUnreadCount)
    window.addEventListener('storage', refreshUnreadCount)

    const interval = window.setInterval(refreshUnreadCount, 60000)

    return () => {
      active = false
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshUnreadCount)
      window.removeEventListener('focus', refreshUnreadCount)
      window.removeEventListener('storage', refreshUnreadCount)
      window.clearInterval(interval)
    }
  }, [notificationRole])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-gray-900">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-gray-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        aria-label={`${panelTitle} navigation`}
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="All Desert home">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F7CF21]/20 p-1">
              <img src={logo} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0">
              <span
                className="block truncate text-sm font-bold tracking-tight text-gray-950"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                All Desert
              </span>
              <span className="block truncate text-[11px] font-medium text-gray-500">{roleLabel} Panel</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 lg:hidden"
          >
            <i className="ri-close-line" aria-hidden="true" />
          </button>
        </div>

        <nav className="dashboard-scrollbar flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">Menu</p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#F7CF21] font-semibold text-gray-950 shadow-sm shadow-yellow-200'
                        : 'font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-950'
                    }`}
                  >
                    <i
                      className={`${item.icon} text-lg ${
                        isActive ? 'text-gray-950' : 'text-gray-400 group-hover:text-gray-700'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F7CF21] text-xs font-bold text-gray-950">
              {user.initials}
              {avatarSrc && (
                <img
                  src={avatarSrc}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-gray-950">{user.name}</span>
              <span className="block truncate text-xs text-gray-500">{roleLabel}</span>
            </span>
          </div>
          <Link
            to="/login"
            onClick={handleSignOut}
            className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <i className="ri-logout-box-r-line text-lg" aria-hidden="true" />
            Sign out
          </Link>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-gray-200/70 bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-xl text-gray-600 transition hover:text-gray-950 lg:hidden"
            >
              <i className="ri-menu-2-line" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1
                className="truncate text-base font-bold text-gray-950 sm:text-lg"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {panelTitle}
              </h1>
              <p className="hidden text-[11px] text-gray-500 sm:block">Welcome back, {user.firstName}</p>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <label className="relative hidden items-center sm:flex">
                <span className="sr-only">Search</span>
                <i
                  className="fa-solid fa-magnifying-glass absolute left-3.5 text-sm text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder={searchPlaceholder}
                  className="h-10 w-48 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 lg:w-64"
                />
              </label>

              <Link
                to={notificationsTo}
                aria-label={`Notifications${
                  unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ''
                }`}
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-lg text-gray-600 transition hover:border-gray-300 hover:text-gray-950"
              >
                <i className="ri-notification-3-line" aria-hidden="true" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#F7CF21] px-1 text-[10px] font-bold text-gray-950 shadow-sm ring-2 ring-white">
                    {unreadNotifications > 99 ? '99+' : unreadNotifications}
                  </span>
                )}
              </Link>

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-gray-200 bg-white p-1 pr-2 transition hover:border-gray-300"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#F7CF21] text-[11px] font-bold text-gray-950">
                    {user.initials}
                    {avatarSrc && (
                      <img
                        src={avatarSrc}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                      />
                    )}
                  </span>
                  <span className="hidden text-xs font-semibold text-gray-700 md:block">{user.firstName}</span>
                  <i className="ri-arrow-down-s-line text-base text-gray-400" aria-hidden="true" />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl"
                  >
                    <div className="border-b border-gray-100 px-4 py-3">
                      <p className="text-sm font-semibold text-gray-950">{user.name}</p>
                      {user.email && <p className="truncate text-xs text-gray-500">{user.email}</p>}
                    </div>
                    {activeProfileLinks.map((link) => (
                      <Link
                        key={link.label}
                        to={link.to}
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-gray-950"
                      >
                        <i className={`${link.icon} text-base`} aria-hidden="true" />
                        {link.label}
                      </Link>
                    ))}
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="mt-1 flex items-center gap-2.5 border-t border-gray-100 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <i className="ri-logout-box-r-line text-base" aria-hidden="true" />
                      Sign out
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  )
}

export default DashboardShell

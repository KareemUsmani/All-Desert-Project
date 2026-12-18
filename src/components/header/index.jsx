import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.webp'
import { getLoggedInUser } from '../../utils/getLoggedInUser'
import { useCart } from '../../context/CartContext'

const primaryLinks = [
    { label: 'Home', to: '/' },
    { label: 'Market Place', to: '/market-place' },
    { label: 'Current Inventory', to: '/current-inventory' },
    { label: 'Bidding Place', to: '/bidding-place' },
]

const applianceLinks = [
    {
        label: 'Appliance Repairs',
        description: 'Doorstep repair service',
        to: '/appliance-repairs',
    },
    {
        label: 'Appliance Parts',
        description: 'Genuine replacement parts',
        to: '/appliance-parts',
    },
    {
        label: 'Used Appliances',
        description: 'Tested and ready to use',
        to: '/used-appliances',
    },
]

const secondaryLinks = [
    { label: 'Financing', to: '/financing' },
    { label: 'Contact Us', to: '/contact-us' },
]

const socialLinks = [
    { label: 'TikTok', href: 'https://www.tiktok.com/', icon: 'ri-tiktok-fill' },
    { label: 'Instagram', href: 'https://www.instagram.com/', icon: 'ri-instagram-line' },
    { label: 'X', href: 'https://twitter.com/', icon: 'ri-twitter-x-fill' },
]

const iconButtonClass =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-lg text-gray-700 transition-colors hover:border-[#F7CF21] hover:bg-[#FFF9DE] hover:text-gray-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21]'

const activeIconButtonClass =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F7CF21] bg-[#FFF7D6] text-lg text-gray-950 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21]'

function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
    const [isAppliancesMenuOpen, setIsAppliancesMenuOpen] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const { itemCount } = useCart()
    const user = getLoggedInUser()
    const searchInputRef = useRef(null)
    const headerRef = useRef(null)
    const location = useLocation()
    const navigate = useNavigate()

    const isLoggedIn = Boolean(localStorage.getItem('token'))
    const role = user.role
    const isAdmin = role === 'admin'
    const isTechnician = role === 'technician'
    const roleLabel = isAdmin ? 'Administrator' : isTechnician ? 'Technician' : 'Customer'

    const dashboardLink = isAdmin
        ? '/admin/dashboard'
        : isTechnician
            ? '/technician/dashboard'
            : '/user/dashboard'

    const profileLink = isAdmin
        ? '/admin/settings'
        : isTechnician
            ? '/technician/profile'
            : '/user/profile'

    const notificationsLink = isAdmin
        ? '/admin/notifications'
        : isTechnician
            ? '/technician/notifications'
            : '/user/notifications'

    const profileMenuItems = isLoggedIn
        ? [
            { label: 'Dashboard', icon: 'ri-dashboard-3-line', to: dashboardLink },
            ...(isAdmin
                ? [
                    { label: 'Users', icon: 'ri-group-line', to: '/admin/users' },
                    { label: 'Bookings', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
                ]
                : [
                    { label: 'My Bookings', icon: 'ri-calendar-check-line', to: isTechnician ? '/technician/bookings' : '/user/bookings' },
                ]),
            { label: 'Notifications', icon: 'ri-notification-3-line', to: notificationsLink },
            { label: isAdmin ? 'Settings' : 'My Profile', icon: 'ri-user-3-line', to: profileLink },
            ...(!isAdmin && !isTechnician
                ? [
                    { label: 'My Orders', icon: 'ri-stack-line', to: '/orders' },
                    { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
                    { label: 'Help', icon: 'ri-question-line', to: '/help' },
                ]
                : []),
        ]
        : []

    const closeMenus = () => {
        setIsMenuOpen(false)
        setIsProfileMenuOpen(false)
        setIsAppliancesMenuOpen(false)
    }

    const closeAllMenus = () => {
        closeMenus()
        setIsSearchOpen(false)
    }

    const isNavActive = (path) => {
        if (path === '/') return location.pathname === '/'
        if (path === '/market-place') {
            return location.pathname === '/market-place' || location.pathname === '/product-details'
        }
        if (path === '/bidding-place') {
            return ['/bidding-place', '/bidding-place-details', '/bidding-marketplace'].includes(location.pathname)
        }
        return location.pathname === path || location.pathname.startsWith(`${path}/`)
    }

    const isApplianceActive = applianceLinks.some((link) => isNavActive(link.to))

    const navLinkClass = (active) =>
        `relative flex items-center gap-1 rounded-lg px-2.5 py-2 text-[13px] transition-colors xl:px-3 ${
            active
                ? 'font-semibold text-[#8a7617]'
                : 'font-medium text-gray-600 hover:text-gray-950'
        }`

    useEffect(() => {
        if (isSearchOpen) {
            searchInputRef.current?.focus()
        }
    }, [isSearchOpen])

    // Close open panels when the route changes.
    useEffect(() => {
        closeAllMenus()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, location.search])

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (headerRef.current && !headerRef.current.contains(event.target)) {
                closeMenus()
            }
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                closeAllMenus()
            }
        }

        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [])

    const handleLogout = () => {
        ;['token', 'user', 'authUser', 'currentUser'].forEach((key) => {
            localStorage.removeItem(key)
            sessionStorage.removeItem(key)
        })
        closeAllMenus()
    }

    const handleSearchSubmit = (event) => {
        event.preventDefault()
        const term = searchValue.trim()
        navigate(term ? `/market-place?search=${encodeURIComponent(term)}` : '/market-place')
        setIsSearchOpen(false)
        setIsMenuOpen(false)
    }

    return (
        <>
            {/* Slim utility bar */}
            <div className="bg-gray-950 text-gray-300">
                <div className="mx-auto flex h-9 max-w-[84rem] items-center justify-between gap-3 px-4 text-[11px] sm:text-xs md:px-7">
                    <div className="flex min-w-0 items-center gap-4">
                        <a
                            href="tel:+923338185347"
                            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#F7CF21]"
                        >
                            <i aria-hidden="true" className="ri-phone-fill text-[#F7CF21]"></i>
                            <span>0333 8185347</span>
                        </a>
                        <a
                            href="mailto:kareemusmani80@gmail.com"
                            className="hidden items-center gap-1.5 transition-colors hover:text-[#F7CF21] md:inline-flex"
                        >
                            <i aria-hidden="true" className="ri-mail-fill text-[#F7CF21]"></i>
                            <span>kareemusmani80@gmail.com</span>
                        </a>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                        <span className="hidden items-center gap-1.5 text-gray-400 sm:inline-flex">
                            <i aria-hidden="true" className="ri-map-pin-2-fill text-[#F7CF21]"></i>
                            <span>Cathedral City, CA</span>
                        </span>
                        <div className="flex items-center gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={social.label}
                                    className="text-sm text-gray-400 transition-colors hover:text-[#F7CF21]"
                                >
                                    <i aria-hidden="true" className={social.icon}></i>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main sticky header */}
            <header
                ref={headerRef}
                className="header sticky top-0 z-50 w-full border-b border-gray-200/80 bg-white/95 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.35)] backdrop-blur"
            >
                <div className="mx-auto flex h-[84px] max-w-[84rem] items-center gap-2 px-4 md:px-7">
                    <Link
                        to="/"
                        aria-label="All Desert Appliance home"
                        className="logo relative top-0 flex shrink-0 items-center rounded-full bg-white p-1.5"
                    >
                        <img
                            src={logo}
                            alt="All Desert Logo"
                            className="h-16 w-16 object-contain sm:h-[72px] sm:w-[72px]"
                        />
                    </Link>

                    {/* Desktop navigation */}
                    <nav
                        aria-label="Primary navigation"
                        className="ml-3 hidden flex-1 items-center justify-center gap-0.5 xl:flex"
                    >
                        {primaryLinks.map((link) => {
                            const active = isNavActive(link.to)
                            return (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    onClick={closeMenus}
                                    aria-current={active ? 'page' : undefined}
                                    className={navLinkClass(active)}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}

                        <div
                            className="relative"
                            onBlur={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget)) {
                                    setIsAppliancesMenuOpen(false)
                                }
                            }}
                        >
                            <button
                                type="button"
                                aria-expanded={isAppliancesMenuOpen}
                                aria-controls="appliances-menu"
                                onClick={() => {
                                    setIsAppliancesMenuOpen((open) => !open)
                                    setIsProfileMenuOpen(false)
                                }}
                                className={navLinkClass(isApplianceActive)}
                            >
                                Appliance
                                <i
                                    aria-hidden="true"
                                    className={`ri-arrow-down-s-line text-sm transition-transform ${
                                        isAppliancesMenuOpen ? 'rotate-180' : ''
                                    }`}
                                ></i>
                            </button>

                            {isAppliancesMenuOpen && (
                                <div
                                    id="appliances-menu"
                                    className="absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-2xl shadow-gray-900/10"
                                >
                                    <p className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                                        Appliance Services
                                    </p>
                                    {applianceLinks.map((link) => {
                                        const active = isNavActive(link.to)
                                        return (
                                            <Link
                                                key={link.to}
                                                to={link.to}
                                                onClick={closeMenus}
                                                className={`block rounded-xl px-3 py-2.5 transition-colors ${
                                                    active ? 'text-[#8a7617]' : 'hover:text-gray-950'
                                                }`}
                                            >
                                                <span className="block text-sm font-semibold">
                                                    {link.label}
                                                </span>
                                                <span className="mt-0.5 block text-[11px] text-gray-500">
                                                    {link.description}
                                                </span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {secondaryLinks.map((link) => {
                            const active = isNavActive(link.to)
                            return (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    onClick={closeMenus}
                                    aria-current={active ? 'page' : undefined}
                                    className={navLinkClass(active)}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Right actions */}
                    <div className="ml-auto flex items-center gap-1.5 sm:gap-2 xl:ml-0">
                        <button
                            type="button"
                            aria-label={isSearchOpen ? 'Close search' : 'Open search'}
                            aria-expanded={isSearchOpen}
                            aria-controls="header-search-panel"
                            onClick={() => {
                                setIsSearchOpen((open) => !open)
                                setIsProfileMenuOpen(false)
                                setIsAppliancesMenuOpen(false)
                            }}
                            className={isSearchOpen ? activeIconButtonClass : iconButtonClass}
                        >
                            <i
                                aria-hidden="true"
                                className={isSearchOpen ? 'ri-close-line' : 'ri-search-line'}
                            ></i>
                        </button>

                        <Link
                            to="/cart"
                            aria-label={`Shopping cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
                            className={`relative ${iconButtonClass}`}
                        >
                            <i aria-hidden="true" className="ri-shopping-bag-3-line"></i>
                            {itemCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#F7CF21] px-1 text-[10px] font-bold text-gray-950 shadow-sm ring-2 ring-white">
                                    {itemCount > 99 ? '99+' : itemCount}
                                </span>
                            )}
                        </Link>

                        {isLoggedIn ? (
                            <div className="relative">
                                <button
                                    type="button"
                                    aria-expanded={isProfileMenuOpen}
                                    aria-controls="profile-menu"
                                    aria-label="Open account menu"
                                    onClick={() => {
                                        setIsProfileMenuOpen((open) => !open)
                                        setIsAppliancesMenuOpen(false)
                                    }}
                                    className={`flex h-10 shrink-0 items-center gap-2 rounded-full border bg-white p-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21] ${
                                        isProfileMenuOpen
                                            ? 'border-[#F7CF21] bg-[#FFFDF5]'
                                            : 'border-gray-200 hover:border-[#F7CF21]'
                                    }`}
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7CF21] text-[11px] font-bold text-gray-950">
                                        {user.initials}
                                    </span>
                                    <span className="hidden max-w-[6.5rem] truncate pr-1 text-xs font-semibold text-gray-800 xl:block">
                                        {user.firstName}
                                    </span>
                                    <i
                                        aria-hidden="true"
                                        className={`hidden pr-1 text-base text-gray-400 transition-transform sm:block ${
                                            isProfileMenuOpen ? 'rotate-180' : ''
                                        } ri-arrow-down-s-line`}
                                    ></i>
                                </button>

                                {isProfileMenuOpen && (
                                    <div
                                        id="profile-menu"
                                        role="menu"
                                        className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white py-1.5 shadow-2xl shadow-gray-900/10"
                                    >
                                        <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7CF21] text-xs font-bold text-gray-950">
                                                {user.initials}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-gray-950">
                                                    {user.name}
                                                </p>
                                                <p className="truncate text-xs text-gray-500">
                                                    {user.email || roleLabel}
                                                </p>
                                                <span className="mt-1 inline-flex rounded-full bg-[#FBEBA0]/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7a6a2e]">
                                                    {roleLabel}
                                                </span>
                                            </div>
                                        </div>

                                        {profileMenuItems.map((item) => (
                                            <Link
                                                key={item.label}
                                                to={item.to}
                                                role="menuitem"
                                                onClick={closeMenus}
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-[#FFF9DE] hover:text-gray-950"
                                            >
                                                <i
                                                    aria-hidden="true"
                                                    className={`${item.icon} text-base text-gray-400`}
                                                ></i>
                                                {item.label}
                                            </Link>
                                        ))}

                                        <Link
                                            to="/login"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            className="mt-1 flex items-center gap-3 border-t border-gray-100 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            <i aria-hidden="true" className="ri-logout-box-r-line text-base"></i>
                                            Logout
                                        </Link>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="hidden items-center gap-2 sm:flex">
                                <Link
                                    to="/login"
                                    className="inline-flex h-10 items-center justify-center rounded-full px-3.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="inline-flex h-10 items-center justify-center rounded-full bg-[#F7CF21] px-4 text-xs font-bold text-gray-950 shadow-sm shadow-yellow-200 transition-colors hover:bg-yellow-400"
                                >
                                    Register
                                </Link>
                            </div>
                        )}

                        <button
                            type="button"
                            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-navigation"
                            onClick={() => {
                                setIsMenuOpen((open) => !open)
                                setIsProfileMenuOpen(false)
                                setIsAppliancesMenuOpen(false)
                            }}
                            className={`${
                                isMenuOpen ? activeIconButtonClass : iconButtonClass
                            } text-xl xl:hidden`}
                        >
                            <i
                                aria-hidden="true"
                                className={isMenuOpen ? 'ri-close-line' : 'ri-menu-2-line'}
                            ></i>
                        </button>
                    </div>
                </div>

                {/* Search panel */}
                {isSearchOpen && (
                    <div id="header-search-panel" className="border-t border-gray-100 bg-gray-50/90">
                        <div className="mx-auto max-w-[84rem] px-4 py-4 md:px-7">
                            <form
                                role="search"
                                onSubmit={handleSearchSubmit}
                                className="mx-auto flex max-w-4xl items-center gap-2"
                            >
                                <label htmlFor="header-search" className="sr-only">
                                    Search our website
                                </label>
                                <div className="relative min-w-0 flex-1">
                                    <i
                                        aria-hidden="true"
                                        className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400"
                                    ></i>
                                    <input
                                        ref={searchInputRef}
                                        id="header-search"
                                        type="search"
                                        placeholder="Search appliances, parts, inventory..."
                                        value={searchValue}
                                        onChange={(event) => setSearchValue(event.target.value)}
                                        className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F7CF21] px-4 text-sm font-bold text-gray-950 transition-colors hover:bg-yellow-400 sm:px-5"
                                >
                                    <i aria-hidden="true" className="ri-search-line sm:hidden"></i>
                                    <span className="hidden sm:inline">Search</span>
                                </button>
                                <button
                                    type="button"
                                    aria-label="Close search"
                                    onClick={() => setIsSearchOpen(false)}
                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                >
                                    <i aria-hidden="true" className="ri-close-line"></i>
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Mobile navigation */}
                {isMenuOpen && (
                    <div
                        id="mobile-navigation"
                        className="max-h-[calc(100vh-84px)] overflow-y-auto border-t border-gray-100 bg-white shadow-xl xl:hidden"
                    >
                        <div className="mx-auto max-w-[84rem] px-4 py-5 md:px-7">
                            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                                Menu
                            </p>
                            <nav
                                aria-label="Mobile navigation"
                                className="divide-y divide-gray-100 border-y border-gray-100"
                            >
                                {primaryLinks.map((link) => {
                                    const active = isNavActive(link.to)
                                    return (
                                        <Link
                                            key={link.to}
                                            to={link.to}
                                            onClick={closeMenus}
                                            aria-current={active ? 'page' : undefined}
                                            className={`flex items-center px-3 py-3.5 text-[15px] transition-colors ${
                                                active
                                                    ? 'font-semibold text-[#8a7617]'
                                                    : 'font-medium text-gray-700 hover:text-gray-950'
                                            }`}
                                        >
                                            {link.label}
                                        </Link>
                                    )
                                })}
                            </nav>

                            <div className="mt-5">
                                <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                                    Appliance Services
                                </p>
                                <div className="divide-y divide-gray-100 border-y border-gray-100">
                                    {applianceLinks.map((link) => {
                                        const active = isNavActive(link.to)
                                        return (
                                            <Link
                                                key={link.to}
                                                to={link.to}
                                                onClick={closeMenus}
                                                className={`block px-3 py-3 transition-colors ${
                                                    active
                                                        ? 'text-[#8a7617]'
                                                        : 'text-gray-700 hover:text-gray-950'
                                                }`}
                                            >
                                                <span className="block text-[15px] font-semibold">
                                                    {link.label}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-gray-500">
                                                    {link.description}
                                                </span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="mt-5">
                                <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                                    More
                                </p>
                                <div className="divide-y divide-gray-100 border-y border-gray-100">
                                    {secondaryLinks.map((link) => {
                                        const active = isNavActive(link.to)
                                        return (
                                            <Link
                                                key={link.to}
                                                to={link.to}
                                                onClick={closeMenus}
                                                aria-current={active ? 'page' : undefined}
                                                className={`flex items-center px-3 py-3.5 text-[15px] transition-colors ${
                                                    active
                                                        ? 'font-semibold text-[#8a7617]'
                                                        : 'font-medium text-gray-700 hover:text-gray-950'
                                                }`}
                                            >
                                                {link.label}
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="mt-5">
                                {isLoggedIn ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            to={dashboardLink}
                                            onClick={closeMenus}
                                            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#F7CF21] text-sm font-bold text-gray-950 transition-colors hover:bg-yellow-400"
                                        >
                                            Dashboard
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleLogout()
                                                navigate('/login')
                                            }}
                                            className="inline-flex h-11 items-center justify-center rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            to="/login"
                                            onClick={closeMenus}
                                            className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/register"
                                            onClick={closeMenus}
                                            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#F7CF21] text-sm font-bold text-gray-950 transition-colors hover:bg-yellow-400"
                                        >
                                            Register
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </header>
        </>
    )
}

export default Header

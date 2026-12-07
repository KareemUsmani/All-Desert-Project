import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CommonButton from '../button'
import logo from '../../assets/logo.png'


function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
    const [isAppliancesMenuOpen, setIsAppliancesMenuOpen] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const searchInputRef = useRef(null)
    const location = useLocation()
    const isHomePage = location.pathname === '/'

    const isActive = (path) => location.pathname === path

    useEffect(() => {
        if (isSearchOpen) {
            searchInputRef.current?.focus()
        }
    }, [isSearchOpen])

    const profileMenuItems = [
        { label: 'Dashboard', icon: 'ri-dashboard-3-line', to: '/user/dashboard' },
        { label: 'My Orders', icon: 'ri-stack-line', to: '/orders' },
        { label: 'Payment Options', icon: 'ri-bank-card-line', to: '/payment' },
        { label: 'Address', icon: 'ri-map-pin-line', to: '/address' },
        { label: 'Bidding Marketplace', icon: 'ri-bar-chart-2-line', to: '/bidding-marketplace' },
        { label: 'Notifications', icon: 'ri-notification-3-line', to: '/notification' },
        { label: 'Help', icon: 'ri-question-line', to: '/help' },
        { label: 'Settings', icon: 'ri-settings-3-line', to: '/setting' },
        { label: 'Logout', icon: 'ri-logout-box-r-line', to: '/login' },
    ]

    const applianceLinks = [
        { label: 'Appliance Repairs', to: '/appliance-repairs' },
        { label: 'Appliance Parts', to: '/appliance-parts' },
        { label: 'Used Appliances', to: '/used-appliances' },
    ]

    const navigationLinks = [
        { label: 'Home', to: '/' },
        { label: 'Market Place', to: '/market-place' },
        { label: 'Current Inventory', to: '/current-inventory' },
        { label: 'Bidding Place', to: '/bidding-place' },
        { label: 'Privacy Policy', to: '/privacy-policy' },
        { label: 'Financing', to: '/financing' },
        { label: 'Contact Us', to: '/contact-us' },
    ]

    return (
        <>
            <header className="header w-full h-full flex justify-between flex-col items-center shadow-md">
                <div className="upper-header w-full bg-[#F7CF21] py-1.5">
                    <div className="mx-auto flex max-w-[84rem] flex-col items-center justify-between gap-1 px-4 sm:flex-row md:px-7">
                    <div className="hidden gap-4 text-lg sm:flex">
                        <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok">
                            <i className="ri-tiktok-fill"></i>
                        </a>
                        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                            <i className="ri-instagram-line"></i>
                        </a>
                        <a href="https://twitter.com/" target="_blank" rel="noreferrer" aria-label="X">
                            <i className="ri-twitter-x-fill"></i>
                        </a>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-medium sm:text-sm">
                        <a href="mailto:kareemusmani80@gmail.com" className="inline-flex items-center gap-1.5 hover:underline">
                            <i className="ri-mail-fill"></i> kareemusmani80@gmail.com
                        </a>
                        <a href="tel:+923338185347" className="inline-flex items-center gap-1.5 hover:underline">
                            <i className="ri-phone-fill"></i> 03338185347
                        </a>
                    </div>
                    </div>
                </div>

                <div className="lower-header mx-auto flex w-full max-w-[84rem] flex-wrap items-center justify-between gap-x-3 px-4 md:px-7">
                    <Link
                        to="/"
                        aria-label="All Desert home"
                        className={`logo relative top-0 flex items-center rounded-full bg-white p-1.5 ${isHomePage ? '' : 'lg:top-[18px]'}`}
                    >
                        <img src={logo} className="w-20 lg:w-[100px] h-auto object-contain" alt="All Desert Logo" />
                    </Link>
                    <CommonButton
                        type="button"
                        className="lg:hidden p-2 text-2xl text-gray-800"
                        aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isMenuOpen}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <i aria-hidden="true" className={isMenuOpen ? 'ri-close-line' : 'ri-menu-line'}></i>
                    </CommonButton>
                    <nav
                        id="header-navigation"
                        style={{ fontFamily: 'var(--font-heading)' }}
                        className={`${isMenuOpen ? 'block' : 'hidden'} w-full py-2 lg:block lg:w-auto lg:flex-1 lg:py-0`}
                    >
                        <ul className="flex flex-col items-stretch gap-1 lg:flex-row lg:flex-wrap lg:items-center lg:justify-end">
                            {navigationLinks.map((link) => (
                                <li key={link.to}>
                                    <Link
                                        to={link.to}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={`block rounded-md px-2 py-2 text-[13px] font-medium tracking-normal transition-colors ${
                                            isActive(link.to) || (link.to === '/bidding-place' && isActive('/bidding-place-details'))
                                                ? 'text-yellow-800'
                                                : 'text-gray-800 hover:text-yellow-700'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                            <li
                                className="relative w-full lg:w-auto"
                                onBlur={(event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) {
                                        setIsAppliancesMenuOpen(false)
                                    }
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === 'Escape') {
                                        setIsAppliancesMenuOpen(false)
                                    }
                                }}
                            >
                                <button
                                    type="button"
                                    aria-expanded={isAppliancesMenuOpen}
                                    aria-controls="appliances-menu"
                                    onClick={() => setIsAppliancesMenuOpen(!isAppliancesMenuOpen)}
                                    className={`flex w-full items-center justify-between gap-1 rounded-md px-2 py-2 text-[13px] font-medium tracking-normal transition-colors lg:w-auto ${
                                        applianceLinks.some((link) => isActive(link.to))
                                            ? 'text-yellow-800'
                                            : 'text-gray-800 hover:text-yellow-700'
                                    }`}
                                >
                                    Appliance
                                    <i aria-hidden="true" className="ri-arrow-down-s-line text-base"></i>
                                </button>
                                {isAppliancesMenuOpen && (
                                    <div
                                        id="appliances-menu"
                                        className="relative z-50 mt-1 w-full border border-gray-200 bg-white py-1 shadow-lg lg:absolute lg:left-0 lg:top-full lg:w-56"
                                    >
                                        {applianceLinks.map((link) => (
                                            <Link
                                                key={link.to}
                                                to={link.to}
                                                onClick={() => {
                                                    setIsAppliancesMenuOpen(false)
                                                    setIsMenuOpen(false)
                                                }}
                                                className={`block px-4 py-2.5 text-sm transition-colors ${
                                                    isActive(link.to)
                                                        ? 'text-yellow-800'
                                                        : 'text-gray-700 hover:text-yellow-700'
                                                }`}
                                            >
                                                {link.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </li>
                            <li
                                className="relative w-full lg:w-auto"
                                onBlur={(event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) {
                                        setIsProfileMenuOpen(false)
                                    }
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === 'Escape') {
                                        setIsProfileMenuOpen(false)
                                    }
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label={isSearchOpen ? 'Close search' : 'Open search'}
                                        aria-expanded={isSearchOpen}
                                        onClick={() => setIsSearchOpen(!isSearchOpen)}
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-800 transition-colors hover:text-yellow-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500"
                                    >
                                        <i aria-hidden="true" className={`fa-solid ${isSearchOpen ? 'fa-xmark' : 'fa-magnifying-glass'}`}></i>
                                    </button>
                                    <button
                                        type="button"
                                        aria-expanded={isProfileMenuOpen}
                                        aria-controls="profile-menu"
                                        onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-2 text-[13px] font-medium tracking-normal text-gray-800 transition-colors hover:text-yellow-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500"
                                    >
                                        <i aria-hidden="true" className="fa-solid fa-user text-sm"></i>
                                        Profile
                                        <i aria-hidden="true" className="ri-arrow-down-s-line text-base"></i>
                                    </button>
                                </div>
                                {isProfileMenuOpen && (
                                    <div
                                        id="profile-menu"
                                        className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden border border-gray-300 bg-white shadow-lg lg:left-auto lg:right-0"
                                    >
                                        <div className="grid grid-cols-2 gap-2 border-b border-gray-200 px-3 py-3">
                                            <Link
                                                to="/login"
                                                onClick={() => { setIsProfileMenuOpen(false); setIsMenuOpen(false) }}
                                                className="px-3 py-2 text-center text-sm font-semibold text-gray-800 transition-colors hover:text-yellow-700"
                                            >
                                                Login
                                            </Link>
                                            <Link
                                                to="/register"
                                                onClick={() => { setIsProfileMenuOpen(false); setIsMenuOpen(false) }}
                                                className="px-3 py-2 text-center text-sm font-semibold text-yellow-800 transition-colors hover:text-yellow-600"
                                            >
                                                Register
                                            </Link>
                                        </div>
                                        {profileMenuItems.map((item) => (
                                            <Link
                                                key={item.label}
                                                to={item.to}
                                                onClick={() => {
                                                    setIsProfileMenuOpen(false)
                                                    setIsMenuOpen(false)
                                                }}
                                                className="flex items-center gap-3 border-t border-gray-200 px-3 py-2.5 text-sm text-gray-900 transition-colors hover:text-yellow-700"
                                            >
                                                <i aria-hidden="true" className={`${item.icon} text-base`}></i>
                                                {item.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </li>
                        </ul>
                    </nav>
                </div>
                {isSearchOpen && (
                    <div className="w-full border-t border-gray-200 bg-white px-4 py-5 shadow-inner sm:px-6 lg:px-10">
                        <div className="mx-auto max-w-5xl">
                            <label htmlFor="header-search" className="mb-2 block text-sm font-semibold text-gray-700">
                                Search our website
                            </label>
                            <div className="relative">
                                <i aria-hidden="true" className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-lg text-gray-400"></i>
                                <input
                                    ref={searchInputRef}
                                    id="header-search"
                                    type="search"
                                    placeholder="Search appliances, parts, inventory..."
                                    value={searchValue}
                                    onChange={(event) => setSearchValue(event.target.value)}
                                    className="h-14 w-full rounded-xl border border-gray-300 bg-gray-50 pl-12 pr-5 text-base outline-none transition focus:border-yellow-500 focus:bg-white focus:ring-4 focus:ring-yellow-100 sm:text-lg"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </header>
        </>
    )
}

export default Header
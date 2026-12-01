import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CommonButton from '../button'
import logo from '../../assets/logo.png'


function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
    const isHomePage = useLocation().pathname === '/'

    const profileMenuItems = [
        { label: 'My Orders', icon: 'ri-stack-line', to: '/login' },
        { label: 'Payment Options', icon: 'ri-bank-card-line', to: '/login' },
        { label: 'Address', icon: 'ri-map-pin-line', to: '/login' },
        { label: 'Bidding Marketplace', icon: 'ri-bar-chart-2-line', to: '/market-place' },
        { label: 'Help', icon: 'ri-question-line', to: '/contact-us' },
        { label: 'Settings', icon: 'ri-settings-3-line', to: '/login' },
        { label: 'Logout', icon: 'ri-logout-box-r-line', to: '/login' },
    ]

    return (
        <>
            <header className="header w-full h-full flex justify-between flex-col items-center shadow-md">
                <div className="upper-header w-full px-3 sm:px-8 bg-[#F7CF21] flex flex-col sm:flex-row justify-between items-center gap-y-1 py-1">
                    <div className="icons flex gap-4 text-lg sm:text-xl">
                        <a href="#">
                            <i className="ri-tiktok-fill"></i>
                        </a>
                        <a href="#">
                            <i className="ri-instagram-line"></i>
                        </a>
                        <a href="#">
                            <i className="ri-twitter-x-fill"></i>
                        </a>
                    </div>
                    <div className="contact flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                        <a href="#">
                            <p><i className="ri-mail-fill"></i> help@alldesert.com</p>
                        </a>
                        <a href="#">
                            <p><i className="ri-phone-fill"></i> +1 234 456 678</p>
                        </a>
                    </div>
                </div>

                <div className="lower-header w-full flex flex-wrap justify-between px-4 md:px-7 items-center">
                    <Link
                        to="/"
                        aria-label="All Desert home"
                        className={`logo bg-white rounded-full p-1.5 relative top-0 flex items-center ${isHomePage ? '' : 'lg:top-[25px]'}`}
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
                        className={`${isMenuOpen ? 'block' : 'hidden'} w-full lg:block lg:w-auto py-2 lg:py-0`}
                    >
                        <ul className="flex flex-col lg:flex-row items-start lg:items-center gap-3 lg:gap-4">
                            <li><Link to='/' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Home</Link></li>
                            <li><Link to='/market-place' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Market Place</Link></li>
                            <li><Link to='/appliance-repairs' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Appliance Repairs</Link></li>
                            <li><Link to='/appliance-parts' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Appliance Parts</Link></li>
                            <li><Link to='/used-appliances' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Used Appliances</Link></li>
                            <li><Link to='/current-inventory' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Current Inventory</Link></li>
                            <li><Link to='/financing' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Financing</Link></li>
                            <li><Link to='/contact-us' onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-gray-800 hover:text-yellow-600">Contact Us</Link></li>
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
                                <button
                                    type="button"
                                    aria-expanded={isProfileMenuOpen}
                                    aria-controls="profile-menu"
                                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                    className="inline-flex items-center gap-1 text-sm font-medium text-gray-800 hover:text-yellow-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                >
                                    Profile
                                    <i aria-hidden="true" className="ri-arrow-down-s-line text-lg"></i>
                                </button>
                                {isProfileMenuOpen && (
                                    <div
                                        id="profile-menu"
                                        className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden border border-gray-300 bg-white shadow-lg lg:left-auto lg:right-0"
                                    >
                                        <Link
                                            to="/login"
                                            onClick={() => {
                                                setIsProfileMenuOpen(false)
                                                setIsMenuOpen(false)
                                            }}
                                            className="flex items-center gap-3 bg-[#F7CF21] px-3 py-2 text-gray-950 hover:bg-yellow-400"
                                        >
                                            <i aria-hidden="true" className="ri-user-3-fill text-lg"></i>
                                            <span className="flex flex-col text-xs">
                                                <span className="font-semibold">John Smith</span>
                                                <span className="underline">View Public Profile</span>
                                            </span>
                                        </Link>
                                        {profileMenuItems.map((item) => (
                                            <Link
                                                key={item.label}
                                                to={item.to}
                                                onClick={() => {
                                                    setIsProfileMenuOpen(false)
                                                    setIsMenuOpen(false)
                                                }}
                                                className="flex items-center gap-3 border-t border-gray-200 px-3 py-2.5 text-sm text-gray-900 hover:bg-gray-100"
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
            </header>
        </>
    )
}

export default Header
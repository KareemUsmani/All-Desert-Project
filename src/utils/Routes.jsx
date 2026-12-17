import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Routes as MainRoutes, Route, Outlet } from 'react-router-dom'
import Home from "../pages/home"
import MarketPlace from "../pages/market-place"
import Login from '../auth/login'
import Register from '../auth/register'
import ForgotPassword from '../auth/forgot-password'
import NewPassword from '../auth/new-password'
import OtpVerification from '../auth/otp-verification'
import PrivacyPolicy from '../pages/privacy-policy'
import ContactUs from '../pages/contact-us'
import ApplianceRepair from '../pages/appliance-repair'
import AppliancePart from '../pages/appliance-part'
import UsedAppliance from '../pages/used-appliance'
import CurrentInventory from '../pages/current-inventory'
import ApplianceFinance from '../pages/appliance-finance'
import ProductDetails from '../pages/product-details'
import Cart from '../pages/cart'
import Checkout from '../pages/checkout'
import BiddingPlace from '../pages/bidding-place'
import BiddingPlaceDetails from '../pages/bidding-place-details'
import Orders from '../pages/orders'
import Payment from '../pages/payment'
import Address from '../pages/address'
import Notification from '../pages/notification'
import Setting from '../pages/setting'
import Help from '../pages/help'
import Profile from '../pages/profile'
import BiddingMarketplace from '../pages/bidding-marketplace'
import BroughtPackages from '../pages/brought-packages'
import Header from '../components/header'
import Footer from '../components/footer'
import AdminDashboard from '../dashboards/admin'
import TechnicianDashboard from '../dashboards/technician'
import UserDashboard from '../dashboards/user'
import UserBookings from '../dashboards/user/bookings'
import UserBookAppliance from '../dashboards/user/book-appliance'
import UserProfile from '../dashboards/user/profile'
import UserNotifications from '../dashboards/user/notifications'
import AdminProducts from '../dashboards/admin/products'
import AdminUsers from '../dashboards/admin/users'
import AdminTechnicians from '../dashboards/admin/technicians'
import AdminOrders from '../dashboards/admin/orders'
import AdminBookings from '../dashboards/admin/bookings'
import AdminNotifications from '../dashboards/admin/notifications'
import AdminSettings from '../dashboards/admin/settings'
import AdminRevenue from '../dashboards/admin/revenue'
import AdminMessages from '../dashboards/admin/messages'
import AdminReviews from '../dashboards/admin/reviews'
import AdminBidding from '../dashboards/admin/bidding'
import AdminRoute from '../auth/admin-route'
import UserRoute from '../auth/user-route'
import TechnicianRoute from '../auth/technician-route'
import TechnicianBookings from '../dashboards/technician/bookings'
import TechnicianProfile from '../dashboards/technician/profile'
import TechnicianNotifications from '../dashboards/technician/notifications'

function SiteLayout() {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
        </>
    )
}

const Routes = () => {
    return (
        <BrowserRouter>
            <MainRoutes>
                <Route element={<SiteLayout />}>
                    <Route path='/' element={<Home />} />
                    <Route path='/market-place' element={<MarketPlace />} />
                    <Route path='/product/:id' element={<ProductDetails />} />
                    <Route path='/cart' element={<Cart />} />
                    <Route path='/checkout' element={<Checkout />} />
                    <Route path='/contact-us' element={<ContactUs />} />
                    <Route path='/appliance-repairs' element={<ApplianceRepair />} />
                    <Route path='/appliance-parts' element={<AppliancePart />} />
                    <Route path='/used-appliances' element={<UsedAppliance />} />
                    <Route path='/current-inventory' element={<CurrentInventory />} />
                    <Route path='/financing' element={<ApplianceFinance />} />
                    <Route path='/privacy-policy' element={<PrivacyPolicy />} />
                    <Route path='/bidding-place' element={<BiddingPlace />} />
                    <Route path='/bidding-place-details' element={<BiddingPlaceDetails />} />
                    <Route path='/orders' element={<Orders />} />
                    <Route path='/payment' element={<Payment />} />
                    <Route path='/address' element={<Address />} />
                    <Route path='/notification' element={<Notification />} />
                    <Route path='/setting' element={<Setting />} />
                    <Route path='/help' element={<Help />} />
                    <Route path='/profile' element={<Profile />} />
                    <Route path='/bidding-marketplace' element={<BiddingMarketplace />} />
                    <Route path='/brought-packages' element={<BroughtPackages />} />
                </Route>
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/forgot-password' element={<ForgotPassword />} />
                <Route path='/new-password' element={<NewPassword />} />
                <Route path='/otp-verification' element={<OtpVerification />} />
                <Route path='/verify-otp' element={<OtpVerification />} />

                {/* Admin Dashboard Routes (admin account required) */}
                <Route element={<AdminRoute />}>
                    <Route path='/admin/dashboard' element={<AdminDashboard />} />
                    <Route path='/admin/users' element={<AdminUsers />} />
                    <Route path='/admin/technicians' element={<AdminTechnicians />} />
                    <Route path='/admin/products' element={<AdminProducts />} />
                    <Route path='/admin/orders' element={<AdminOrders />} />
                    <Route path='/admin/bookings' element={<AdminBookings />} />
                    <Route path='/admin/revenue' element={<AdminRevenue />} />
                    <Route path='/admin/messages' element={<AdminMessages />} />
                    <Route path='/admin/reviews' element={<AdminReviews />} />
                    <Route path='/admin/bidding' element={<AdminBidding />} />
                    <Route path='/admin/notifications' element={<AdminNotifications />} />
                    <Route path='/admin/settings' element={<AdminSettings />} />
                </Route>

                {/* Customer Dashboard Routes (customer account required) */}
                <Route element={<UserRoute />}>
                    <Route path='/user/dashboard' element={<UserDashboard />} />
                    <Route path='/user/bookings' element={<UserBookings />} />
                    <Route path='/user/book-appliance' element={<UserBookAppliance />} />
                    <Route path='/user/profile' element={<UserProfile />} />
                    <Route path='/user/notifications' element={<UserNotifications />} />
                </Route>

                {/* Technician Dashboard Routes (technician account required) */}
                <Route element={<TechnicianRoute />}>
                    <Route path='/technician/dashboard' element={<TechnicianDashboard />} />
                    <Route path='/technician/bookings' element={<TechnicianBookings />} />
                    <Route path='/technician/profile' element={<TechnicianProfile />} />
                    <Route path='/technician/notifications' element={<TechnicianNotifications />} />
                </Route>

            </MainRoutes>
        </BrowserRouter>
    )
}

export default Routes
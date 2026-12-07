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
                    <Route path='/user/dashboard' element={<UserDashboard />} />
                </Route>
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/forgot-password' element={<ForgotPassword />} />
                <Route path='/new-password' element={<NewPassword />} />
                <Route path='/otp-verification' element={<OtpVerification />} />
                <Route path='/verify-otp' element={<OtpVerification />} />

                {/* Dashboard Routes */}
                <Route path='/admin/dashboard' element={<AdminDashboard />} />
                <Route path='/technician/dashboard' element={<TechnicianDashboard />} />

            </MainRoutes>
        </BrowserRouter>
    )
}

export default Routes
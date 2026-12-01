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
import PrivacyPolicy from '../auth/privacy-policy'
import ContactUs from '../pages/contact-us'
import ApplianceRepair from '../pages/appliance-repair'
import AppliancePart from '../pages/appliance-part'
import UsedAppliance from '../pages/used-appliance'
import CurrentInventory from '../pages/current-inventory'
import ApplianceFinance from '../pages/appliance-finance'
import Header from '../components/header'
import Footer from '../components/footer'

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
                </Route>
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/forgot-password' element={<ForgotPassword />} />
                <Route path='/new-password' element={<NewPassword />} />
                <Route path='/otp-verification' element={<OtpVerification />} />
                <Route path='/verify-otp' element={<OtpVerification />} />
                <Route path='/privacy-policy' element={<PrivacyPolicy />} />
            </MainRoutes>
        </BrowserRouter>
    )
}

export default Routes
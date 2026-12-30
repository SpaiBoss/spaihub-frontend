import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ContributorAuthProvider } from './context/ContributorAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import MarketingLayout from './components/layout/MarketingLayout';
import ContributorLayout, { ContributorProtectedRoute } from './components/layout/ContributorLayout';
import LocaleSync from './i18n/LocaleSync';
import HelpLayout from './pages/help/HelpLayout';
import HelpHome from './pages/help/HelpHome';
import HelpArticle from './pages/help/HelpArticle';
import HelpSection from './pages/help/HelpSection';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Home from './pages/dashboard/Home';
import Locations from './pages/dashboard/Locations';
import LocationPortalPromos from './pages/dashboard/LocationPortalPromos';
import Vouchers from './pages/dashboard/Vouchers';
import Transactions from './pages/dashboard/Transactions';
import Wallet from './pages/dashboard/Wallet';
import Settings from './pages/dashboard/Settings';

import Portal from './pages/portal/Portal';
import PortalPreviewHub from './pages/portal-preview/PortalPreviewHub';
import PortalPreviewState from './pages/portal-preview/PortalPreviewState';

const portalPreviewEnabled =
  import.meta.env.DEV || import.meta.env.VITE_PORTAL_PROMO_PREVIEW === 'true';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOwners from './pages/admin/AdminOwners';
import AdminLocations from './pages/admin/AdminLocations';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminWithdrawals from './pages/admin/AdminWithdrawals';
import AdminSecurity from './pages/admin/AdminSecurity';
import AdminPortalPromos from './pages/admin/AdminPortalPromos';
import AdminContributors from './pages/admin/AdminContributors';
import AdminContributorLinks from './pages/admin/AdminContributorLinks';
import AdminContributorWithdrawals from './pages/admin/AdminContributorWithdrawals';
import NotFound from './pages/NotFound';

import Landing from './pages/marketing/Landing';
import Features from './pages/marketing/Features';
import HowItWorks from './pages/marketing/HowItWorks';
import Pricing from './pages/marketing/Pricing';
import Faq from './pages/marketing/Faq';
import Contact from './pages/marketing/Contact';
import ForMikrotik from './pages/marketing/ForMikrotik';
import ForMobileMoney from './pages/marketing/ForMobileMoney';
import ForVouchers from './pages/marketing/ForVouchers';
import ForContributors from './pages/marketing/ForContributors';
import OwnerApp from './pages/marketing/OwnerApp';

import ContributorLogin from './pages/contributor/ContributorLogin';
import ContributorRegister from './pages/contributor/ContributorRegister';
import ContributorVerifyEmail from './pages/contributor/ContributorVerifyEmail';
import ContributorForgotPassword from './pages/contributor/ContributorForgotPassword';
import ContributorResetPassword from './pages/contributor/ContributorResetPassword';
import ContributorHome from './pages/contributor/ContributorHome';
import ContributorLinks from './pages/contributor/ContributorLinks';
import ContributorWallet from './pages/contributor/ContributorWallet';
import ContributorSettings from './pages/contributor/ContributorSettings';

export default function App() {
  return (
    <AuthProvider>
      <ContributorAuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0E141B',
                color: '#fff',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '500',
                padding: '12px 16px',
                fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
              },
              success: { iconTheme: { primary: '#0F766E', secondary: '#fff' } },
              error: { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
            }}
          />
          <LocaleSync />
          <Routes>
            <Route element={<MarketingLayout />}>
              <Route path="/" element={<Landing />} />
              <Route path="/features" element={<Features />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/app" element={<OwnerApp />} />
              <Route path="/for/mikrotik" element={<ForMikrotik />} />
              <Route path="/for/mobile-money" element={<ForMobileMoney />} />
              <Route path="/for/vouchers" element={<ForVouchers />} />
              <Route path="/for/contributors" element={<ForContributors />} />
              <Route path="/help" element={<HelpLayout />}>
                <Route index element={<HelpHome />} />
                <Route path="owners" element={<HelpSection />} />
                <Route path="contributors" element={<HelpSection />} />
                <Route path="tutorials" element={<HelpSection />} />
                <Route path="pro-tips" element={<HelpSection />} />
                <Route path="troubleshooting" element={<HelpSection />} />
                <Route path="glossary" element={<HelpSection />} />
                <Route path="reference" element={<HelpSection />} />
                <Route path=":slug" element={<HelpArticle />} />
              </Route>
            </Route>

              <Route path="/fr" element={<MarketingLayout />}>
              <Route index element={<Landing />} />
              <Route path="features" element={<Features />} />
              <Route path="how-it-works" element={<HowItWorks />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="faq" element={<Faq />} />
              <Route path="contact" element={<Contact />} />
              <Route path="app" element={<OwnerApp />} />
              <Route path="for/mikrotik" element={<ForMikrotik />} />
              <Route path="for/mobile-money" element={<ForMobileMoney />} />
              <Route path="for/vouchers" element={<ForVouchers />} />
              <Route path="for/contributors" element={<ForContributors />} />
              <Route path="help" element={<HelpLayout />}>
                <Route index element={<HelpHome />} />
                <Route path="owners" element={<HelpSection />} />
                <Route path="contributors" element={<HelpSection />} />
                <Route path="tutorials" element={<HelpSection />} />
                <Route path="pro-tips" element={<HelpSection />} />
                <Route path="troubleshooting" element={<HelpSection />} />
                <Route path="glossary" element={<HelpSection />} />
                <Route path="reference" element={<HelpSection />} />
                <Route path=":slug" element={<HelpArticle />} />
              </Route>
            </Route>

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route path="/contributor/login" element={<ContributorLogin />} />
            <Route path="/contributor/register" element={<ContributorRegister />} />
            <Route path="/contributor/verify-email" element={<ContributorVerifyEmail />} />
            <Route path="/contributor/forgot-password" element={<ContributorForgotPassword />} />
            <Route path="/contributor/reset-password" element={<ContributorResetPassword />} />

            <Route
              path="/contributor"
              element={
                <ContributorProtectedRoute>
                  <ContributorLayout />
                </ContributorProtectedRoute>
              }
            >
              <Route index element={<ContributorHome />} />
              <Route path="links" element={<ContributorLinks />} />
              <Route path="wallet" element={<ContributorWallet />} />
              <Route path="settings" element={<ContributorSettings />} />
            </Route>

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Home />} />
              <Route path="locations" element={<Locations />} />
              <Route path="locations/:locationId/portal-promos" element={<LocationPortalPromos />} />
              <Route path="vouchers" element={<Vouchers />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="wallet" element={<Wallet />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="/portal/:routerToken" element={<Portal />} />

            {portalPreviewEnabled ? (
              <>
                <Route path="/dev/portal-preview" element={<PortalPreviewHub />} />
                <Route path="/dev/portal-preview/:state" element={<PortalPreviewState />} />
              </>
            ) : null}

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/owners" element={<AdminOwners />} />
            <Route path="/admin/locations" element={<AdminLocations />} />
            <Route path="/admin/contributors" element={<AdminContributors />} />
            <Route path="/admin/contributor-links" element={<AdminContributorLinks />} />
            <Route path="/admin/contributor-withdrawals" element={<AdminContributorWithdrawals />} />
            <Route path="/admin/transactions" element={<AdminTransactions />} />
            <Route path="/admin/withdrawals" element={<AdminWithdrawals />} />
            <Route path="/admin/security" element={<AdminSecurity />} />
            <Route path="/admin/portal-promos" element={<AdminPortalPromos />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ContributorAuthProvider>
    </AuthProvider>
  );
}

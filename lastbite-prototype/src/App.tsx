import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { DemoRoleSwitcherBar } from './components/layout/DemoRoleSwitcherBar';
import { PublicNavbar } from './components/layout/PublicNavbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastContainer } from './components/shared/ToastContainer';

import { HomePage } from './features/public/HomePage';
import { ExplorePage } from './features/public/ExplorePage';
import { ProductDetailPage } from './features/public/ProductDetailPage';
import { MerchantDetailPage } from './features/public/MerchantDetailPage';
import { HowItWorksPage } from './features/public/HowItWorksPage';
import { ImpactPage } from './features/public/ImpactPage';
import { BecomePartnerPage } from './features/public/BecomePartnerPage';
import { DemoLoginPage } from './features/auth/DemoLoginPage';
import { NearbyDiscoveryPage } from './features/innovation/NearbyDiscoveryPage';
import { DonationChannelPage } from './features/innovation/DonationChannelPage';
import { CustomerDashboard } from './features/customer/CustomerDashboard';
import { MerchantDashboard } from './features/merchant/MerchantDashboard';
import { AdminDashboard } from './features/admin/AdminDashboard';

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-[#F8FAF7]">
    <PublicNavbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <DemoRoleSwitcherBar />
        <Routes>
          {/* Public & Shared Innovation Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/product/:productId" element={<ProductDetailPage />} />
            <Route path="/merchant/:merchantId" element={<MerchantDetailPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/partner" element={<BecomePartnerPage />} />
            <Route path="/nearby" element={<NearbyDiscoveryPage />} />
            <Route path="/donations" element={<DonationChannelPage />} />
            <Route path="/login" element={<DemoLoginPage />} />
          </Route>

          {/* Role-Protected Dashboards */}
          <Route
            path="/customer/*"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/merchant/*"
            element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <MerchantDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext';
import { CartProvider } from '../features/cart/CartContext';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { MerchantLayout } from '../layouts/MerchantLayout';
import { AdminLayout } from '../layouts/AdminLayout';

import { AccountPage } from '../features/auth/AccountPage';
import { VerifyEmailPage } from '../features/auth/VerifyEmailPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';

import { Home } from '../features/home/Home';
import { CategoryPage } from '../features/catalog/Category';
import { ProductPage } from '../features/catalog/Product';
import { SearchPage } from '../features/search/SearchPage';
import { CartPage } from '../features/cart/CartPage';
import { WishlistPage } from '../features/customer/WishlistPage';
import { CheckoutPage } from '../features/checkout/CheckoutPage';
import { CustomerOrders } from '../features/orders/CustomerOrders';
import { CustomerReturns } from '../features/orders/CustomerReturns';
import { PriceAlertsPage } from '../features/customer/PriceAlertsPage';

const MerchantDashboard = lazy(() =>
  import('../features/merchant/MerchantDashboard').then((m) => ({ default: m.MerchantDashboard })),
);
const MerchantListings = lazy(() =>
  import('../features/merchant/MerchantListings').then((m) => ({ default: m.MerchantListings })),
);
const MerchantInventory = lazy(() =>
  import('../features/merchant/MerchantInventory').then((m) => ({ default: m.MerchantInventory })),
);
const MerchantOrders = lazy(() =>
  import('../features/merchant/MerchantOrders').then((m) => ({ default: m.MerchantOrders })),
);
const MerchantOnboarding = lazy(() =>
  import('../features/merchant/MerchantOnboarding').then((m) => ({
    default: m.MerchantOnboarding,
  })),
);
const MerchantFinance = lazy(() =>
  import('../features/merchant/MerchantFinance').then((m) => ({ default: m.MerchantFinance })),
);
const MerchantFulfillment = lazy(() =>
  import('../features/merchant/MerchantFulfillment').then((m) => ({
    default: m.MerchantFulfillment,
  })),
);
const MerchantReturns = lazy(() =>
  import('../features/merchant/MerchantReturns').then((m) => ({ default: m.MerchantReturns })),
);
const MerchantSettings = lazy(() =>
  import('../features/merchant/MerchantSettings').then((m) => ({ default: m.MerchantSettings })),
);
const MerchantReviews = lazy(() =>
  import('../features/merchant/MerchantReviews').then((m) => ({ default: m.MerchantReviews })),
);

const AdminDashboard = lazy(() =>
  import('../features/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
);
const AdminMerchants = lazy(() =>
  import('../features/admin/AdminMerchants').then((m) => ({ default: m.AdminMerchants })),
);
const AdminSettlements = lazy(() =>
  import('../features/admin/AdminSettlements').then((m) => ({ default: m.AdminSettlements })),
);
const AdminUsers = lazy(() =>
  import('../features/admin/AdminUsers').then((m) => ({ default: m.AdminUsers })),
);
const AdminCatalog = lazy(() =>
  import('../features/admin/AdminCatalog').then((m) => ({ default: m.AdminCatalog })),
);
const AdminListings = lazy(() =>
  import('../features/admin/AdminListings').then((m) => ({ default: m.AdminListings })),
);
const AdminInventory = lazy(() =>
  import('../features/admin/AdminInventory').then((m) => ({ default: m.AdminInventory })),
);
const AdminOrders = lazy(() =>
  import('../features/admin/AdminOrders').then((m) => ({ default: m.AdminOrders })),
);
const AdminPayments = lazy(() =>
  import('../features/admin/AdminPayments').then((m) => ({ default: m.AdminPayments })),
);
const AdminEvents = lazy(() =>
  import('../features/admin/AdminEvents').then((m) => ({ default: m.AdminEvents })),
);
const AdminSecurity = lazy(() =>
  import('../features/admin/AdminSecurity').then((m) => ({ default: m.AdminSecurity })),
);
const AdminReviews = lazy(() =>
  import('../features/admin/AdminReviews').then((m) => ({ default: m.AdminReviews })),
);
const AdminNotifications = lazy(() =>
  import('../features/admin/AdminNotifications').then((m) => ({ default: m.AdminNotifications })),
);
const AdminWhatsApp = lazy(() =>
  import('../features/admin/AdminWhatsApp').then((m) => ({ default: m.AdminWhatsApp })),
);
const AdminBanners = lazy(() =>
  import('../features/admin/AdminBanners').then((m) => ({ default: m.AdminBanners })),
);
const AnalyticsDashboard = lazy(() =>
  import('../features/analytics/AnalyticsDashboard').then((m) => ({
    default: m.AnalyticsDashboard,
  })),
);
import { ShipmentTracker } from '../features/fulfillment/ShipmentTracker';
import { PromotionManagement } from '../features/promotions/PromotionManagement';

export const AppRoutes = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <p role="status" className="p-4">
                Loading page...
              </p>
            }
          >
            <Routes>
              {/* Customer & Marketplace Catalog Routes */}
              <Route path="/" element={<CustomerLayout />}>
                <Route index element={<Home />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="category/:id" element={<CategoryPage />} />
                <Route path="product/:id" element={<ProductPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="wishlist" element={<WishlistPage />} />
                <Route path="price-alerts" element={<PriceAlertsPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="orders" element={<CustomerOrders />} />
                <Route path="orders/:id" element={<CustomerOrders />} />
                <Route path="returns" element={<CustomerReturns />} />
                <Route path="fulfillment/:id" element={<ShipmentTracker />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
                {/* /account renders the profile + tab panel when already logged in */}
                <Route path="account" element={<AccountPage />} />
                <Route path="login" element={<Home />} />
                <Route path="verify-email" element={<VerifyEmailPage />} />
                <Route path="reset-password" element={<ResetPasswordPage />} />
              </Route>
              <Route path="/register" element={<AccountPage portal="CUSTOMER" signup />} />
              <Route path="/user-sign-in" element={<AccountPage key="user" portal="CUSTOMER" />} />
              <Route
                path="/merchant-sign-in"
                element={<AccountPage key="merchant" portal="MERCHANT" />}
              />

              {/* Merchant Seller Hub Routes */}
              <Route path="/merchant" element={<MerchantLayout />}>
                <Route index element={<MerchantDashboard />} />
                <Route path="listings" element={<MerchantListings />} />
                <Route path="products" element={<MerchantListings />} />
                <Route path="inventory" element={<MerchantInventory />} />
                <Route path="orders" element={<MerchantOrders />} />
                <Route path="fulfillment" element={<MerchantFulfillment />} />
                <Route path="returns" element={<MerchantReturns />} />
                <Route path="reviews" element={<MerchantReviews />} />
                <Route path="finance" element={<MerchantFinance />} />
                <Route path="promotions" element={<PromotionManagement role="MERCHANT" />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
                <Route path="onboarding" element={<MerchantOnboarding />} />
                <Route path="settings" element={<MerchantSettings />} />
              </Route>

              {/* Platform Admin Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="merchants" element={<AdminMerchants />} />
                <Route path="catalog" element={<AdminCatalog />} />
                <Route path="listings" element={<AdminListings />} />
                <Route path="inventory" element={<AdminInventory />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="payments" element={<AdminPayments />} />
                <Route path="promotions" element={<PromotionManagement role="ADMINISTRATOR" />} />
                <Route path="banners" element={<AdminBanners />} />
                <Route path="settlements" element={<AdminSettlements />} />
                <Route path="settlement" element={<AdminSettlements />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="security" element={<AdminSecurity />} />
                <Route path="reviews" element={<AdminReviews />} />
                <Route path="notifications" element={<AdminNotifications />} />
                <Route path="whatsapp" element={<AdminWhatsApp />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
};

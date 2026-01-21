
import { Routes, Route } from "react-router-dom";

/* USER */
import Landing from "./pages/landing";
import UserAuth from "./pages/UserAuth";
import UserLogin from "./pages/userLogin";
import UserSignup from "./pages/userSignup";
import UserDashboard from "./pages/userDashboard";
import Profile from "./pages/profile";
import TiffinDashboard from "./pages/TiffinDashboard";
import Myorders from "./pages/MyOrder";
import Logout from "./pages/logOut";
import CartPage from "./pages/CartPage";
import CardDetails from "./pages/CardDetails";
import Payment from "./pages/Payment";

/* DATA */
import DashboardOffer from "./data/dashboardoffer";

/* VENDOR */
import VendorAuth from "./pages/VendorAuth";
import VendorDashboard from "./pages/vendorDashboard";
import VendorOrdersPage from "./pages/VendorOrdersPage";
import VendorSubscriptionsPage from "./pages/VendorSubscriptionsPage";
// import VendorMenupage from "./pages/VendorMenupage";
import VendorMenuPage from "./pages/VendorMenupage";

import VendorLiveTrackingPage from "./pages/VendorLiveTrackingPage";
import VendorPaymentsPage from "./pages/VendorPaymentsPage";
import VendorShopProfilePage from "./pages/VendorShopProfilePage";
import VendorOtpDeliveryPage from "./pages/VendorOtpDeliveryPage";

function App() {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={<Landing />} />

      {/* USER */}
      <Route path="/user-auth" element={<UserAuth />} />
      <Route path="/user-login" element={<UserLogin />} />
      <Route path="/user-signup" element={<UserSignup />} />
      <Route path="/user-dashboard" element={<UserDashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/find-tiffin" element={<TiffinDashboard />} />
      <Route path="/my-orders" element={<Myorders />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/card-details/:id" element={<CardDetails />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/dash-offer" element={<DashboardOffer />} />

      {/* VENDOR AUTH */}
      <Route path="/vendor-auth" element={<VendorAuth />} />

      {/* ✅ VENDOR DASHBOARD (NESTED ROUTES — THIS FIXES EVERYTHING) */}
      <Route path="/vendor-dashboard" element={<VendorDashboard />}>
        <Route path="menu" element={<VendorMenuPage />} />
        <Route path="orders" element={<VendorOrdersPage />} />
        <Route path="subscriptions" element={<VendorSubscriptionsPage />} />
     

        <Route path="live-tracking" element={<VendorLiveTrackingPage />} />
        <Route path="payments" element={<VendorPaymentsPage />} />
        <Route path="shop-profile" element={<VendorShopProfilePage />} />
        <Route path="otp-delivery" element={<VendorOtpDeliveryPage />} />
      </Route>
    </Routes>
  );
}

export default App;

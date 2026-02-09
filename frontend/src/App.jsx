// // import { Routes, Route } from "react-router-dom";
// // import CartProvider from "./components/cartProviser";

// // /* USER PAGES */
// // import Landing from "./pages/landing";
// // import UserAuth from "./pages/UserAuth";
// // import UserLogin from "./pages/UserLogin";
// // import UserSignup from "./pages/UserSignup";
// // import UserDashboard from "./pages/UserDashboard";
// // import Profile from "./pages/profile";
// // import TiffinDashboard from "./pages/TiffinDashboard";
// // import MyOrders from "./pages/MyOrder";
// // import Logout from "./pages/Logout";
// // import CartPage from "./pages/CartPage";
// // import CardDetails from "./pages/CardDetails";
// // import Payment from "./pages/Payment";

// // /* VENDOR PAGES */
// // import VendorAuth from "./pages/VendorAuth";
// // import VendorDashboard from "./pages/VendorDashboard";
// // import VendorOrdersPage from "./pages/VendorOrdersPage";
// // import VendorSubscriptionsPage from "./pages/VendorSubscriptionsPage";
// // import VendorMenuPage from "./pages/VendorMenuPage";
// // import VendorLiveTrackingPage from "./pages/VendorLiveTrackingPage";
// // import VendorPaymentsPage from "./pages/VendorPaymentsPage";
// // import VendorShopProfilePage from "./pages/VendorShopProfilePage";
// // import VendorOtpDeliveryPage from "./pages/VendorOtpDeliveryPage";

// // /* ROUTES */
// // import PublicRoute from "./routes/PublicRoute";

// // function App() {
// //   return (
// //     <CartProvider>
// //       <Routes>
// //         {/* ================= USER ROUTES ================= */}
// //         <Route path="/" element={<Landing />} />
// //         <Route path="/landing" element={<Landing />} />

// //         <Route path="/user-auth" element={<UserAuth />} />
// //         <Route
// //           path="/user-login"
// //           element={
// //             <PublicRoute>
// //               <UserLogin />
// //             </PublicRoute>
// //           }
// //         />
// //         <Route path="/user-signup" element={<UserSignup />} />

// //         <Route path="/user-dashboard" element={<protectedRoute><UserDashboard /></protectedRoute>} />
// //         <Route path="/profile" element={<Profile />} />
// //         <Route path="/find-tiffin" element={<TiffinDashboard />} />
// //         <Route path="/my-orders" element={<MyOrders />} />

// //         <Route path="/cart" element={<CartPage />} />
// //         <Route path="/card-details/:id" element={<CardDetails />} />
// //         <Route path="/payment" element={<Payment />} />

// //         <Route path="/logout" element={<Logout />} />

// //         {/* ================= VENDOR ROUTES ================= */}
// //         <Route path="/vendor-auth" element={<VendorAuth />} />

// //         <Route path="/vendor-dashboard" element={<VendorDashboard />}>
// //           <Route path="menu" element={<VendorMenuPage />} />
// //           <Route path="orders" element={<VendorOrdersPage />} />
// //           <Route path="subscriptions" element={<VendorSubscriptionsPage />} />
// //           <Route path="live-tracking" element={<VendorLiveTrackingPage />} />
// //           <Route path="payments" element={<VendorPaymentsPage />} />
// //           <Route path="shop-profile" element={<VendorShopProfilePage />} />
// //           <Route path="otp-delivery" element={<VendorOtpDeliveryPage />} />
// //         </Route>
// //       </Routes>
// //     </CartProvider>
// //   );
// // }

// // export default App;

// import { Routes, Route } from "react-router-dom";
// import CartProvider from "./components/cartProviser";

// /* USER PAGES */
// import Landing from "./pages/landing";
// import UserAuth from "./pages/UserAuth";
// import UserLogin from "./pages/UserLogin";
// import UserSignup from "./pages/UserSignup";
// import UserDashboard from "./pages/UserDashboard";
// import Profile from "./pages/profile";
// import TiffinDashboard from "./pages/TiffinDashboard";
// import MyOrders from "./pages/MyOrder";
// import Logout from "./pages/Logout";
// import CartPage from "./pages/CartPage";
// import CardDetails from "./pages/CardDetails";
// import Payment from "./pages/Payment";
// import OrderDetails from "./pages/orderDetails";

// /* VENDOR PAGES */
// import VendorAuth from "./pages/VendorAuth";
// import VendorDashboard from "./pages/VendorDashboard";
// import VendorOrdersPage from "./pages/VendorOrdersPage";
// import VendorSubscriptionsPage from "./pages/VendorSubscriptionsPage";
// import VendorMenuPage from "./pages/VendorMenuPage";
// import VendorLiveTrackingPage from "./pages/VendorLiveTrackingPage";
// import VendorPaymentsPage from "./pages/VendorPaymentsPage";
// import VendorShopProfilePage from "./pages/VendorShopProfilePage";
// import VendorOtpDeliveryPage from "./pages/VendorOtpDeliveryPage";

// /* ROUTES */
// import PublicRoute from "./routes/PublicRoute";
// import ProtectedRoute from "./routes/ProtectedRoute"; // ✅ ADD THIS

// function App() {
//   return (
//     <CartProvider>
//       <Routes>
//         {/* ================= USER ROUTES ================= */}
//         <Route path="/" element={<Landing />} />
//         <Route path="/landing" element={<Landing />} />

//         <Route path="/user-auth" element={<UserAuth />} />

//         <Route
//           path="/user-login"
//           element={
//             <PublicRoute>
//               <UserLogin />
//             </PublicRoute>
//           }
//         />

//         <Route path="/user-signup" element={<UserSignup />} />

//         {/* ✅ FIXED PROTECTED ROUTE */}
//         <Route
//           path="/user-dashboard"
//           element={
//             <ProtectedRoute>
//               <UserDashboard />
//             </ProtectedRoute>
//           }
//         />

//         <Route path="/profile" element={<Profile />} />
//         <Route path="/find-tiffin" element={<TiffinDashboard />} />
//         <Route path="/my-orders" element={<MyOrders />} />

//         <Route path="/cart" element={<CartPage />} />
//         <Route path="/card-details/:id" element={<CardDetails />} />
//         <Route path="/payment/:orderId" element={<Payment />} />
//         <Route path="/orders/:orderId" element={<OrderDetails />} />

//         <Route path="/logout" element={<Logout />} />

//         {/* ================= VENDOR ROUTES ================= */}
//         <Route path="/vendor-auth" element={<VendorAuth />} />

//         <Route path="/vendor-dashboard" element={<VendorDashboard />}>
//           <Route path="menu" element={<VendorMenuPage />} />
//           <Route path="orders" element={<VendorOrdersPage />} />
//           <Route path="subscriptions" element={<VendorSubscriptionsPage />} />
//           <Route path="live-tracking" element={<VendorLiveTrackingPage />} />
//           <Route path="payments" element={<VendorPaymentsPage />} />
//           <Route path="shop-profile" element={<VendorShopProfilePage />} />
//           <Route path="otp-delivery" element={<VendorOtpDeliveryPage />} />
//         </Route>
//       </Routes>
//     </CartProvider>
//   );
// }

// export default App;







import { Routes, Route } from "react-router-dom";
import CartProvider from "./components/cartProviser";

/* ================= USER PAGES ================= */
import Landing from "./pages/landing";
import UserAuth from "./pages/UserAuth";
import UserLogin from "./pages/userLogin";
import UserSignup from "./pages/UserSignup";
import UserDashboard from "./pages/userDashboard";
import Profile from "./pages/profile";
import TiffinDashboard from "./pages/TiffinDashboard";
import MyOrders from "./pages/MyOrder";
import Logout from "./pages/Logout";
import CartPage from "./pages/CartPage";
import CardDetails from "./pages/CardDetails";
import Payment from "./pages/Payment";
import OrderDetails from "./pages/orderDetails";
import SelectLocation from "./pages/location";

/* ================= VENDOR PAGES ================= */
import VendorAuth from "./pages/VendorAuth";
import VendorDashboard from "./pages/vendorDashboard";
import VendorDashboardHome from "./pages/VendorDahboardHome";
import VendorOrdersPage from "./pages/VendorOrdersPage";
import VendorSubscriptionsPage from "./pages/VendorSubscriptionsPage";
import VendorMenuPage from "./pages/VendorMenupage";
import VendorLiveTrackingPage from "./pages/VendorLiveTrackingPage";
import VendorPaymentsPage from "./pages/VendorPaymentsPage";
import VendorShopProfilePage from "./pages/VendorShopProfilePage";
import VendorOtpDeliveryPage from "./pages/VendorOtpDeliveryPage";
import VendorReports from "./pages/VendorReports";
/* ================= ROUTES ================= */
import PublicRoute from "./routes/PublicRoute";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <CartProvider>
      <Routes>

        {/* ================= USER ROUTES ================= */}
        <Route path="/" element={<Landing />} />
        <Route path="/landing" element={<Landing />} />
        <Route path="/select-location" element={<SelectLocation />} />
        <Route path="/user-auth" element={<UserAuth />} />

        <Route
          path="/user-login"
          element={
            <PublicRoute>
              <UserLogin />
            </PublicRoute>
          }
        />

        <Route path="/user-signup" element={<UserSignup />} />

        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/profile" element={<Profile />} />
        <Route path="/find-tiffin" element={<TiffinDashboard />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/card-details/:id" element={<CardDetails />} />
        <Route path="/payment" element={<Payment />} />

        {/* ✅ FIX: ADD THIS ROUTE */}
        <Route path="/payment" element={<Payment />} />

        {/* EXISTING ROUTES (UNCHANGED) */}
        <Route path="/payment/:orderId" element={<Payment />} />
        <Route path="/orders/:orderId" element={<OrderDetails />} />

        <Route path="/logout" element={<Logout />} />

        {/* ================= VENDOR ROUTES ================= */}
        <Route path="/vendor-auth" element={<VendorAuth />} />

        <Route
          path="/vendor-dashboard"
          element={
              <VendorDashboard /> 
          }
        >
          {/* ✅ DEFAULT DASHBOARD */}
          <Route path="home" element={<VendorDashboardHome />} />

          <Route path="menu" element={<VendorMenuPage />} />
          <Route path="orders" element={<VendorOrdersPage />} />
          <Route path="subscriptions" element={<VendorSubscriptionsPage />} />
          <Route path="live-tracking" element={<VendorLiveTrackingPage />} />
          <Route path="payments" element={<VendorPaymentsPage />} />
          <Route path="shop-profile" element={<VendorShopProfilePage />} />
          <Route path="reports" element={<VendorReports />} />
          <Route path="otp-delivery" element={<VendorOtpDeliveryPage />} />
        </Route>

      </Routes>
    </CartProvider>
  );
}

export default App;

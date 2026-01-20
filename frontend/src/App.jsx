import { Routes, Route } from "react-router-dom";
// import { useState } from "react";
// import { BrowserRouter } from "react-router-dom";
import  CartProvider  from "./components/cartProviser";
// import AppRoutes from "./AppRoutes"; 


import Landing from "./pages/landing";
import UserLogin from "./pages/userLogin";
import UserSignup from "./pages/userSignup";
import UserDashboard from "./pages/userDashboard";
import UserAuth from "./pages/UserAuth";
import VendorAuth from "./pages/VendorAuth";
import Profile from "./pages/profile";
import TiffinDashboard from "./pages/TiffinDashboard";
import Myorders from "./pages/MyOrder";
import Logout from "./pages/logOut";
import DashboardOffer from "./data/dashboardoffer";
// import CartProvider from "./components/cartProviser";
import CardDetails from "./pages/CardDetails";
import CartPage from "./pages/CartPage";
import Payment from "./pages/Payment";
import PublicRoute from "./routes/PublicRoute";
// import ProtectedRoute from "./routes/ProtectedRoute";


function App() {

  return (
    <CartProvider>
    <Routes>
      <Route path="/landing" element={<Landing />} />
      <Route path="/user-auth" element={<UserAuth />} />
      <Route path="/user-login" element={<PublicRoute><UserLogin /></PublicRoute>} />
      <Route path="/user-signup" element={<UserSignup />} />
      <Route path="/user-dashboard" element={<UserDashboard />} />
      <Route path="/vendor-auth" element={<VendorAuth />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/find-tiffin" element={<TiffinDashboard />} />
      <Route path="/my-orders" element={<Myorders />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/dash-offer" element={<DashboardOffer />} />
      <Route  path="/card-details/:id" element={<CardDetails />}/>
      <Route path="/cart" element={<CartPage />}/>
      <Route path="/payment" element={<Payment />} />
    </Routes>
    </CartProvider>
  );
}

export default App;

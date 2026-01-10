import { Routes, Route } from "react-router-dom";

import Landing from "./pages/landing";
import UserLogin from "./pages/userLogin";
import UserSignup from "./pages/userSignup";
import UserDashboard from "./pages/userDashboard";
import UserAuth from "./pages/UserAuth";
import VendorAuth from "./pages/VendorAuth";
// import Users from "./components/Users";

function App() {
  return (
  
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/user-auth" element={<UserAuth />} />
      <Route path="/user-login" element={<UserLogin />} />
      <Route path="/user-signup" element={<UserSignup />} />
      <Route path="/user-dashboard" element={<UserDashboard />} />
      <Route path="/vendor-auth" element={<VendorAuth />} />
      {/* <Route path="users" element={<Users />} /> */}
    </Routes>
  );
}

export default App;

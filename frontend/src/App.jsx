import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/landing";
import UserAuth from "./pages/UserAuth";
import VendorAuth from "./pages/VendorAuth";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/user-auth" element={<UserAuth />} />
        <Route path="/vendor-auth" element={<VendorAuth />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

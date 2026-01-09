import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import AdminRoutes from "./components/AdminRoutes";
import AdminLayout from "./components/AdminLayout";
import Users from "./components/Users"; // ✅ ADD THIS

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* 🔓 Public */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* 🔐 Protected Admin */}
        <Route path="/admin" element={<AdminRoutes />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />

            {/* ✅ USERS ROUTE */}
            <Route path="users" element={<Users />} />

            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>

        {/* 🔁 Fallback */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

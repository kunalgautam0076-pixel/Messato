import React, { useState } from "react";
import "./AdminLogin.css";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // ✅ Save JWT
      localStorage.setItem("adminToken", data.token);

      // ✅ Redirect
      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError("Server not reachable");
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-card">

        {/* LEFT */}
        <div className="admin-left">
          <h2>Admin Login</h2>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">Login as Admin</button>

            {error && <p className="error">{error}</p>}
          </form>
        </div>

        {/* RIGHT */}
        <div className="admin-right">
          <h1>Messato</h1>
          <h3>Admin Panel</h3>
          <p>
            Secure access for Messato administrators to manage vendors,
            menus, orders and commissions.
          </p>

          <button className="ghost-btn">Authorized Access Only</button>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AuthTabs = ({ role }) => {
  const [tab, setTab] = useState("login");

  // 🔹 common state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 signup only
  const [name, setName] = useState("");

  const navigate = useNavigate();

  // ✅ LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", res.data.token);
      alert(res.data.message);

      navigate("/user-dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  // ✅ SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/signup",
        { name, email, password }
      );

      alert(res.data.message);

      // reset
      setTab("login");
      setName("");
      setPassword("");
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div>
      <h2>{role === "user" ? "User" : "Vendor"} Access</h2>

      <div style={{ marginBottom: "15px" }}>
        <button onClick={() => setTab("login")}>Login</button>
        <button onClick={() => setTab("signup")}>Signup</button>
      </div>

      {/* 🔐 LOGIN */}
      {tab === "login" && (
        <form onSubmit={handleLogin}>
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Login</button>
        </form>
      )}

      {/* 📝 SIGNUP */}
      {tab === "signup" && (
        <form onSubmit={handleSignup}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Signup</button>
        </form>
      )}
    </div>
  );
};

export default AuthTabs;

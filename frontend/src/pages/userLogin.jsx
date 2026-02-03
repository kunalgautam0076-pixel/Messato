import { useState } from "react";
import axios from "axios";
import "../pages/userLogin.css"
import { useNavigate } from "react-router-dom";
import "./userSignup.css";


function UserLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
    const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password },
        { withCredentials: true }
      );
      localStorage.setItem("user", JSON.stringify(res.data.user,));
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("token", res.data.token);
      
// localStorage.setItem( "user", JSON.stringify({
//     name: res.name,
//     email: res.email,
//     role: "user",
//     isLoggedIn: true
//   })
// );

      // 🔥 REDIRECT (YOU ALREADY HAVE THIS)
      // navigate("/user-dashboard", { replace: true });
      navigate("/select-location", { replace: true });
      alert(res.data.message); 
    } catch (err) {
      alert(err.response.data.message); 
    }
  };
  


  return (
   <div className="login-page">
      <div className="login-card">

        {/* LEFT PANEL */}
        <div className="login-left">
          <h1>Messato</h1>
          <h3>Welcome Back</h3>
          <p>
            Order fresh homemade tiffins from trusted vendors near you.
          </p>

          <button className="outline-btn"onClick={() => navigate("/user-signup")}>
            New User? Register
          </button>
        </div>

        {/* RIGHT PANEL */}
        <div className="login-right">
          <h2>User Login</h2>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="login-btn">
              Login
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

export default UserLogin;
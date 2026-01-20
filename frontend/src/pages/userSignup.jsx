import { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserSignup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const navigate = useNavigate();

  // ✅ SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();

    if (!otpVerified) {
      alert("Please verify phone number first");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const res = await fetch(
      "http://localhost:5000/api/auth/signup",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          user_number: phone
        })
      }
    );

    const data = await res.json();

    if (res.ok) {
      alert("Signup successful");
      navigate("/user-login");
    } else {
      alert(data.message || "Signup failed");
    }
  };

  // ✅ SEND OTP
  const sendOtp = async () => {
    if (phone.length !== 10) {
      alert("Enter valid 10-digit phone number");
      return;
    }

    const res = await fetch(
      "http://localhost:5000/api/send-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      }
    );

    const data = await res.json();

    if (res.ok) {
      setOtpSent(true);
      alert("OTP sent successfully");
    } else {
      alert(data.message || "Failed to send OTP");
    }
  };

  // ✅ VERIFY OTP
  const verifyOtp = async () => {
    const res = await fetch(
      "http://localhost:5000/api/verify-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp })
      }
    );

    const data = await res.json();

    if (res.ok) {
      setOtpVerified(true);
      alert(data.message);
    } else {
      alert(data.message || "Invalid OTP");
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">

        <div className="signup-left">
          <h1>Messato</h1>
          <p>Create your account and enjoy homemade meals near you</p>
        </div>

        <div className="signup-right">
          
          <h2>User Signup</h2>

          <form onSubmit={handleSignup}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email Address"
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

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <button type="button" onClick={sendOtp} className="otp-btn send">
              Send OTP
            </button>

            {otpSent && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />

                <button
                  type="button"
                  onClick={verifyOtp}
                  className="otp-btn verify"
                >
                  Verify OTP
                </button>
              </>
            )}

            {otpVerified && (
              <p style={{ color: "green" }}>
                Phone number verified ✔
              </p>
            )}

            <button type="submit" className="signup-btn">
              Create Account
            </button>
          </form>

          <p className="login-link">
            Already have an account?{" "}
            <span onClick={() => navigate("/user-login")}>
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserSignup;

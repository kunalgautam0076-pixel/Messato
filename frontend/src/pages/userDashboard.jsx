import { Navigate } from "react-router-dom";

function UserDashboard() {
  const token = localStorage.getItem("token");

  // 🔴 NOT LOGGED IN → GO BACK
  if (!token) {
    return <Navigate to="/user-login" />;
  }

  return <h1>Dashboard</h1>;
}

export default UserDashboard;

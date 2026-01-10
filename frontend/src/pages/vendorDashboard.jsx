import { Navigate } from "react-router-dom";

function UserDashboard() {
  const token = localStorage.getItem("token");

  // 🔴 NOT LOGGED IN → GO BACK
  if (!token) {
    return <Navigate to="/vensor-login" />;
  }

  return <h1>Dashboard</h1>;
}

export default UserDashboard;

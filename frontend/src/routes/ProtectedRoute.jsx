import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem("user");

  // ❌ Not logged in
  if (!user) {
    return <Navigate to="/user-login" replace />;
  }

  // ✅ Logged in
  return children;
};

export default ProtectedRoute;

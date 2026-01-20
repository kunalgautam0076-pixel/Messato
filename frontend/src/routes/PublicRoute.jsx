import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "false";

  return isLoggedIn ? <Navigate to="/user-dashboard" replace /> : children;
};

export default PublicRoute;

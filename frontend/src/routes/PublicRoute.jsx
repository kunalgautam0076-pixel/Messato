import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (token) {
    return <Navigate to="/user-dashboard" replace />;
  }
  // const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  // return isLoggedIn ? <Navigate to="/user-dashboard" replace /> : children;
  return children;
};

export default PublicRoute;

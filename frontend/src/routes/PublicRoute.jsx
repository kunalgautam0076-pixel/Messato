import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  // already logged in → dashboard
  if (token) {
    return <Navigate to="/user-dashboard" replace />;
  }

  // not logged in → allow page
  return children;
};

export default PublicRoute;

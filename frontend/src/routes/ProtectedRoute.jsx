// import { Navigate } from "react-router-dom";

// const ProtectedRoute = ({ children, role }) => {
//   const user = JSON.parse(localStorage.getItem("user"));
//   const token = localStorage.getItem("token");

//   if (!user || !token) {
//     return <Navigate to="/" replace />;
//   }

//   // Optional role check
//   if (role && user.role !== role) {
//     return <Navigate to="/user-login" replace />;
//   }

//   return children;
// };

// export default ProtectedRoute;


import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const userData = localStorage.getItem("user");

  // ❌ Not logged in
  if (!token || !userData) {
    return (
      <Navigate
        to="/user-login"
        replace
        state={{ from: location }}
      />
    );
  }

  let user;
  try {
    user = JSON.parse(userData);
  } catch (err) {
    localStorage.clear();
    return <Navigate to="/user-login" replace />;
  }

  // ❌ Role mismatch
  if (role && user.role !== role) {
    return <Navigate to="/user-dashboard" replace />;
  }

  // ✅ Allowed
  return children;
};

export default ProtectedRoute;

// import { Navigate } from "react-router-dom";
// import { getAdminToken } from "../services/adminAuth";

// export default function AdminProtectedRoute({ children }) {
//   const token = getAdminToken();
//   if (!token) {
//     return <Navigate to="/admin-login" replace />;
//   }
//   return children;
// }


import { Navigate } from "react-router-dom";

const AdminProtectedRoute = ({ children }) => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
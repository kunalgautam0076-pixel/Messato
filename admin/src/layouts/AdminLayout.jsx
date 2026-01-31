// import { useState } from "react";
// import { Outlet } from "react-router-dom";
// import Sidebar from "./Sidebar";
// import Navbar from "./Navbar";
// import "./adminLayout.css";

// const AdminLayout = () => {
//   const [open, setOpen] = useState(false);

//   return (
//     <div className="admin-layout">
//       <Sidebar open={open} setOpen={setOpen} />
//       <div className="admin-main">
//         <Navbar setOpen={setOpen} />
//         <div className="admin-content">
//           <Outlet />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminLayout;



import { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "./adminLayout.css";

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const token = localStorage.getItem("adminToken");

  // 🔐 PROTECT ADMIN ROUTES
  if (!token) {
    return <Navigate to="/admin-login" replace />;
  }

  return (
    <div className="admin-layout">
      <Sidebar open={open} setOpen={setOpen} />

      <div className="admin-main">
        <Navbar setOpen={setOpen} />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

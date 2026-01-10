import React from "react";
import { NavLink } from "react-router-dom";

// const AdminSidebar = () => {
//   return (
//     <aside className="sidebar">
//       <h2 className="logo">Messato</h2>

//       <nav>
//         <NavLink to="/admin/dashboard">Dashboard</NavLink>
//         <NavLink to="/admin/vendors">Vendors</NavLink>
//         <NavLink to="/admin/orders">Orders</NavLink>
//         <NavLink to="/admin/menus">Menus</NavLink>
//         <NavLink to="/admin/earnings">Earnings</NavLink>
//         <NavLink to="/admin/users">Users</NavLink>

//       </nav>
//     </aside>
//   );
// };

// export default AdminSidebar;

const AdminSidebar = ({ open }) => {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <h2 className="logo">Messato</h2>
      <nav>
        <NavLink to="/admin/dashboard">Dashboard</NavLink>
        <NavLink to="/admin/vendors">Vendors</NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
        <NavLink to="/admin/menus">Menus</NavLink>
        <NavLink to="/admin/earnings">Earnings</NavLink>
        <NavLink to="/admin/users">Users</NavLink>
      </nav>
    </aside>
  );
};
export default AdminSidebar;

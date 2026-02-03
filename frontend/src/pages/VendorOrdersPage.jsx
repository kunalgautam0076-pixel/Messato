
// import { useEffect, useState } from "react";
// import axios from "axios";
// import "./VendorOrdersPage.css";

// const VendorOrdersPage = () => {
//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchOrders();
//   }, []);

// const fetchOrders = async () => {
//   try {
//     setLoading(true);
//     const res = await axios.get(
//       "http://localhost:5000/api/vendor/orders",
//       { withCredentials: true }
//     );

//     const fixedOrders = (Array.isArray(res.data) ? res.data : []).map(o => ({
//       ...o,
//       meal: o.meal_type, // ✅ SINGLE SOURCE OF TRUTH
//     }));

//     console.log("ORDERS FROM BACKEND:", fixedOrders);
//     setOrders(fixedOrders);
//   } catch (err) {
//     console.error("FETCH ORDERS ERROR:", err);
//     setOrders([]);
//   } finally {
//     setLoading(false);
//   }
// };


//   const updateStatus = async (id, order_status, reason = null) => {
//     try {
//       await axios.put(
//         `http://localhost:5000/api/vendor/orders/${id}`,
//         { order_status, reason },
//         { withCredentials: true }
//       );
//       fetchOrders();
//     } catch (err) {
//       console.error("UPDATE STATUS ERROR:", err);
//     }
//   };

//   // ✅ CORRECT FILTERING
//   const breakfastOrders = orders.filter(o => o.meal === "breakfast");
//   const lunchOrders = orders.filter(o => o.meal === "lunch");
//   const dinnerOrders = orders.filter(o => o.meal === "dinner");

//   const summary = {
//     total: orders.length,
//     breakfast: breakfastOrders.length,
//     lunch: lunchOrders.length,
//     dinner: dinnerOrders.length,
//     delivered: orders.filter(o => o.order_status === "Delivered").length,
//     pending: orders.filter(o => o.order_status === "Pending").length,
//     totalAmount: orders.reduce(
//       (sum, o) => sum + Number(o.amount || 0),
//       0
//     ),
//   };

//   const renderTable = (title, data) => (
//     <>
//       <h3 className="section-title">{title}</h3>

//       <table className="orders-table">
//         <thead>
//           <tr>
//             <th>ID</th>
//             <th>User</th>
//             <th>Mobile</th>
//             <th>Address</th>
//             <th>Amount</th>
//             <th>Menu</th>
//             <th>Payment</th>
//             <th>Status</th>
//             <th>Action</th>
//           </tr>
//         </thead>

//         <tbody>
//           {data.length === 0 && (
//             <tr>
//               <td colSpan="9" style={{ textAlign: "center" }}>
//                 No orders
//               </td>
//             </tr>
//           )}

//           {data.map(o => (
//             <tr key={o.id}>
//               <td>{o.id}</td>
//               <td>{o.user_name || "-"}</td>
//               <td>{o.phone || "-"}</td>
//               <td>{o.address}</td>
//               <td>₹ {o.amount}</td>
//               <td>{o.item || "-"}</td>
//               <td>{o.payment_status}</td>
//               <td>{o.order_status}</td>
//               <td>
//                 {o.order_status === "Pending" && (
//                   <>
//                     <button
//                       className="accept-btn"
//                       onClick={() => updateStatus(o.id, "Accepted")}
//                     >
//                       Accept
//                     </button>
//                     <button
//                       className="reject-btn"
//                       onClick={() => {
//                         const reason = prompt("Reason?");
//                         if (reason) updateStatus(o.id, "Cancelled", reason);
//                       }}
//                     >
//                       Reject
//                     </button>
//                   </>
//                 )}

//                 {o.order_status === "Accepted" && (
//                   <button
//                     className="deliver-btn"
//                     onClick={() => updateStatus(o.id, "Delivered")}
//                   >
//                     Mark Delivered
//                   </button>
//                 )}

//                 {(o.order_status === "Delivered" ||
//                   o.order_status === "Cancelled") && <span>-</span>}
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </>
//   );

//   if (loading) {
//     return <div className="vendor-orders-page">Loading orders...</div>;
//   }

//   return (
//     <div className="vendor-orders-page">
//       <h2>Today’s Orders</h2>

//       <div className="summary-grid">
//         <div>Total Orders<br /><b>{summary.total}</b></div>
//         <div>Breakfast<br /><b>{summary.breakfast}</b></div>
//         <div>Lunch<br /><b>{summary.lunch}</b></div>
//         <div>Dinner<br /><b>{summary.dinner}</b></div>
//         <div className="green">Delivered<br /><b>{summary.delivered}</b></div>
//         <div className="orange">Pending<br /><b>{summary.pending}</b></div>
//         <div className="blue">Total ₹<br /><b>{summary.totalAmount}</b></div>
//       </div>

//       {renderTable("🍳 Breakfast Orders", breakfastOrders)}
//       {renderTable("🍛 Lunch Orders", lunchOrders)}
//       {renderTable("🌙 Dinner Orders", dinnerOrders)}
//     </div>
//   );
// };

// export default VendorOrdersPage;

import { useEffect, useState } from "react";
import axios from "axios";
import "./VendorOrdersPage.css";

const VendorOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/vendor/orders",
      { withCredentials: true }
    );
    setOrders(res.data || []);
  };

  const filteredOrders = orders.filter(o => {
    const statusOk =
      statusFilter === "all" || o.order_status === statusFilter;
    const searchOk =
      o.user_name?.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).includes(search);
    return statusOk && searchOk;
  });

  return (
    <div className="admin-orders">
      {/* HEADER */}
      <div className="orders-header">
        <div>
          <h2>Orders</h2>
          <p className="subtitle">
            Manage customer orders, approvals and delivery status
          </p>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="orders-controls">
        <input
          className="search"
          placeholder="Quick search (order id, user)"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          className="status-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">Status: All</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* TABLE */}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>USER</th>
              <th>MEAL</th>
              <th>TOTAL</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="6" className="empty">
                  No orders found
                </td>
              </tr>
            )}

            {filteredOrders.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>
                  <div className="user">
                    <b>{o.user_name}</b>
                    <span>{o.phone || "-"}</span>
                  </div>
                </td>
                <td className="cap">{o.meal_type}</td>
                <td>₹ {o.amount}</td>
                <td>
                  <span className={`status ${o.order_status}`}>
                    {o.order_status}
                  </span>
                </td>
                <td>
                  <button className="action-btn">Update</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorOrdersPage;

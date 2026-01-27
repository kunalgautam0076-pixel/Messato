// // // // import { useEffect, useState } from "react";
// // // // import API from "../services/api";
// // // // import "./AdminDashboard.css";
// // // // import "./Vendors.css";

// // // // // const Vendors = () => {
// // // // //   const [vendors, setVendors] = useState([]);
// // // // //   const [loading, setLoading] = useState(true);

// // // // //   useEffect(() => {
// // // // //     fetchVendors();
// // // // //   }, []);

// // // // //   const fetchVendors = async () => {
// // // // //     try {
// // // // //       const res = await API.get("/admin/vendors");
// // // // //       setVendors(res.data);
// // // // //     } catch (err) {
// // // // //       console.error(err);
// // // // //     } finally {
// // // // //       setLoading(false);
// // // // //     }
// // // // //   };

// // // // //   const updateStatus = async (id, status) => {
// // // // //     try {
// // // // //       await API.put(`/admin/vendors/${id}/status`, { status });
// // // // //       fetchVendors(); // refresh list
// // // // //     } catch (err) {
// // // // //       console.error(err);
// // // // //     }
// // // // //   };

// // // // //   if (loading) return <p>Loading vendors...</p>;

// // // // //   return (
// // // // //     <div className="page">
// // // // //       <h2>Vendors</h2>

// // // // //       <div className="table-wrapper">
// // // // //         <table className="table">
// // // // //           <thead>
// // // // //             <tr>
// // // // //               <th>ID</th>
// // // // //               <th>Shop</th>
// // // // //               <th>Owner</th>
// // // // //               <th>Email</th>
// // // // //               <th>Status</th>
// // // // //               <th>Action</th>
// // // // //             </tr>
// // // // //           </thead>
// // // // //           <tbody>
// // // // //             {vendors.length === 0 ? (
// // // // //               <tr>
// // // // //                 <td colSpan="6">No vendors found</td>
// // // // //               </tr>
// // // // //             ) : (
// // // // //               vendors.map((v) => (
// // // // //                 <tr key={v.id}>
// // // // //                   <td>{v.id}</td>
// // // // //                   <td>{v.shop_name}</td>
// // // // //                   <td>{v.owner_name}</td>
// // // // //                   <td>{v.email}</td>
// // // // //                   <td>
// // // // //                     <span className={`status ${v.status}`}>
// // // // //                       {v.status}
// // // // //                     </span>
// // // // //                   </td>
// // // // //                   <td>
// // // // //                     {v.status === "pending" && (
// // // // //                       <>
// // // // //                         <button
// // // // //                           className="approve"
// // // // //                           onClick={() =>
// // // // //                             updateStatus(v.id, "approved")
// // // // //                           }
// // // // //                         >
// // // // //                           Approve
// // // // //                         </button>
// // // // //                         <button
// // // // //                           className="reject"
// // // // //                           onClick={() =>
// // // // //                             updateStatus(v.id, "rejected")
// // // // //                           }
// // // // //                         >
// // // // //                           Reject
// // // // //                         </button>
// // // // //                       </>
// // // // //                     )}
// // // // //                   </td>
// // // // //                 </tr>
// // // // //               ))
// // // // //             )}
// // // // //           </tbody>
// // // // //         </table>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export default Vendors;


// // // // import ConfirmModal from "../components/ConfirmModal";

// // // // const [confirmOpen, setConfirmOpen] = useState(false);
// // // // const [selectedVendor, setSelectedVendor] = useState(null);
// // // // const [selectedStatus, setSelectedStatus] = useState("");


// // // // const Vendors = () => {
// // // //   const [vendors, setVendors] = useState([]);
// // // //   const [error, setError] = useState("");

// // // //   useEffect(() => {
// // // //     fetchVendors();
// // // //   }, []);

// // // //   const fetchVendors = async () => {
// // // //     try {
// // // //       const res = await API.get("/admin/vendors");
// // // //       setVendors(res.data);
// // // //     } catch (err) {
// // // //       console.error(err);
// // // //       setError("Failed to load vendors");
// // // //     }
// // // //   };

// // // //   const updateStatus = async (id, status) => {
// // // //     try {
// // // //       await API.put(`/admin/vendors/${id}/status`, { status });
// // // //       fetchVendors(); // refresh list
// // // //     } catch (err) {
// // // //       console.error(err);
// // // //     }
// // // //   };

// // // //   if (error) return <p>{error}</p>;

// // // //   return (
// // // //     <div className="page">
// // // //       <h2>Vendors</h2>

// // // //       {vendors.length === 0 ? (
// // // //         <p>No vendors found</p>
// // // //       ) : (
// // // //         <table className="table">
// // // //           <thead>
// // // //             <tr>
// // // //               <th>ID</th>
// // // //               <th>Shop</th>
// // // //               <th>Owner</th>
// // // //               <th>Status</th>
// // // //               <th>Action</th>
// // // //             </tr>
// // // //           </thead>
// // // //           <tbody>
// // // //             {vendors.map((v) => (
// // // //               <tr key={v.id}>
// // // //                 <td>{v.id}</td>
// // // //                 <td>{v.shop_name}</td>
// // // //                 <td>{v.owner_name}</td>
// // // //                 <td>{v.status}</td>
// // // //                 <td>
// // // //                   {v.status === "pending" && (
// // // //                     <>
// // // //                       <button
// // // //                         onClick={() =>
// // // //                           updateStatus(v.id, "approved")
// // // //                         }
// // // //                       >
// // // //                         Approve
// // // //                       </button>
// // // //                       <button
// // // //                         onClick={() =>
// // // //                           updateStatus(v.id, "rejected")
// // // //                         }
// // // //                       >
// // // //                         Reject
// // // //                       </button>
// // // //                     </>
// // // //                   )}
// // // //                 </td>
// // // //               </tr>
// // // //             ))}
// // // //           </tbody>
// // // //         </table>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // };

// // // // export default Vendors;

// // // import { useEffect, useState } from "react";
// // // import API from "../services/api";
// // // import ConfirmModal from "../components/ConfirmModal";
// // // import "./Vendors.css";

// // // const Vendors = () => {
// // //   const [vendors, setVendors] = useState([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState("");

// // //   // 🔥 Modal state
// // //   const [confirmOpen, setConfirmOpen] = useState(false);
// // //   const [selectedVendorId, setSelectedVendorId] = useState(null);
// // //   const [selectedStatus, setSelectedStatus] = useState("");

// // //   useEffect(() => {
// // //     fetchVendors();
// // //   }, []);

// // //   /* =========================
// // //      FETCH VENDORS
// // //   ========================= */
// // //   const fetchVendors = () => {
// // //     setLoading(true);
// // //     API.get("/admin/vendors")
// // //       .then((res) => {
// // //         setVendors(res.data);
// // //         setError("");
// // //       })
// // //       .catch((err) => {
// // //         console.error(err);
// // //         setError("Failed to load vendors");
// // //       })
// // //       .finally(() => {
// // //         setLoading(false);
// // //       });
// // //   };

// // //   /* =========================
// // //      OPEN CONFIRM MODAL
// // //   ========================= */
// // //   const openConfirmModal = (vendorId, status) => {
// // //     setSelectedVendorId(vendorId);
// // //     setSelectedStatus(status);
// // //     setConfirmOpen(true);
// // //   };

// // //   /* =========================
// // //      CONFIRM ACTION
// // //   ========================= */
// // //   const confirmAction = async () => {
// // //     try {
// // //       await API.put(
// // //         `/admin/vendors/${selectedVendorId}/status`,
// // //         { status: selectedStatus }
// // //       );
// // //       setConfirmOpen(false);
// // //       fetchVendors(); // refresh list
// // //     } catch (err) {
// // //       console.error(err);
// // //       alert("Status update failed");
// // //     }
// // //   };

// // //   /* =========================
// // //      UI STATES
// // //   ========================= */
// // //   if (loading) return <p>Loading vendors...</p>;
// // //   if (error) return <p>{error}</p>;

// // //   return (
// // //     <div className="page">
// // //       <h2>Vendors</h2>

// // //       {vendors.length === 0 ? (
// // //         <p>No vendors found</p>
// // //       ) : (
// // //         <div className="table-wrapper">
// // //           <table className="table">
// // //             <thead>
// // //               <tr>
// // //                 <th>ID</th>
// // //                 <th>Shop</th>
// // //                 <th>Owner</th>
// // //                 <th>Email</th>
// // //                 <th>Status</th>
// // //                 <th>Action</th>
// // //               </tr>
// // //             </thead>

// // //             <tbody>
// // //               {vendors.map((v) => (
// // //                 <tr key={v.id}>
// // //                   <td>{v.id}</td>
// // //                   <td>{v.shop_name}</td>
// // //                   <td>{v.owner_name}</td>
// // //                   <td>{v.email}</td>
// // //                   <td>
// // //                     <span className={`status ${v.status}`}>
// // //                       {v.status}
// // //                     </span>
// // //                   </td>
// // //                   <td>
// // //                     {v.status === "pending" ? (
// // //                       <div className="action-buttons">
// // //                         <button
// // //                           className="btn-approve"
// // //                           onClick={() =>
// // //                             openConfirmModal(v.id, "approved")
// // //                           }
// // //                         >
// // //                           Approve
// // //                         </button>
// // //                         <button
// // //                           className="btn-reject"
// // //                           onClick={() =>
// // //                             openConfirmModal(v.id, "rejected")
// // //                           }
// // //                         >
// // //                           Reject
// // //                         </button>
// // //                       </div>
// // //                     ) : (
// // //                       "-"
// // //                     )}
// // //                   </td>
// // //                 </tr>
// // //               ))}
// // //             </tbody>
// // //           </table>
// // //         </div>
// // //       )}

// // //       {/* 🔥 CONFIRM MODAL */}
// // //       <ConfirmModal
// // //         open={confirmOpen}
// // //         title="Confirm Action"
// // //         message={`Are you sure you want to ${selectedStatus} this vendor?`}
// // //         onCancel={() => setConfirmOpen(false)}
// // //         onConfirm={confirmAction}
// // //       />
// // //     </div>
// // //   );
// // // };

// // // export default Vendors;


// // import { useEffect, useState } from "react";
// // import API from "../services/api";
// // import ConfirmModal from "../components/ConfirmModal";
// // import "./Vendors.css";

// // const Vendors = () => {
// //   const [vendors, setVendors] = useState([]);
// //   const [confirmOpen, setConfirmOpen] = useState(false);
// //   const [selectedVendorId, setSelectedVendorId] = useState(null);
// //   const [selectedStatus, setSelectedStatus] = useState("");
// //   const [rejectReason, setRejectReason] = useState("");

// //   useEffect(() => {
// //     fetchVendors();
// //   }, []);

// //   const fetchVendors = () => {
// //     API.get("/admin/vendors").then((res) => setVendors(res.data));
// //   };

// //   const openModal = (id, status) => {
// //     setSelectedVendorId(id);
// //     setSelectedStatus(status);
// //     setRejectReason("");
// //     setConfirmOpen(true);
// //   };

// //   const confirmAction = async () => {
// //     await API.put(`/admin/vendors/${selectedVendorId}/status`, {
// //       status: selectedStatus,
// //       reason: rejectReason,
// //     });
// //     setConfirmOpen(false);
// //     fetchVendors();
// //   };

// //   return (
// //     <div className="page">
// //       <h2>Vendors</h2>

// //       <div className="table-wrapper">
// //         <table className="table">
// //           <thead>
// //             <tr>
// //               <th>Shop</th>
// //               <th>Owner</th>
// //               <th>Status</th>
// //               <th>Reason</th>
// //               <th>Action</th>
// //             </tr>
// //           </thead>

// //           <tbody>
// //             {vendors.map((v) => (
// //               <tr key={v.id}>
// //                 <td>{v.shop_name}</td>
// //                 <td>{v.owner_name}</td>
// //                 <td>
// //                   <span className={`status ${v.status}`}>
// //                     {v.status}
// //                   </span>
// //                 </td>
// //                 <td>{v.reject_reason || "-"}</td>
// //                 <td>
// //                   {v.status !== "approved" && (
// //                     <button
// //                       className="btn-approve"
// //                       onClick={() => openModal(v.id, "approved")}
// //                     >
// //                       Approve
// //                     </button>
// //                   )}
// //                   {v.status !== "rejected" && (
// //                     <button
// //                       className="btn-reject"
// //                       onClick={() => openModal(v.id, "rejected")}
// //                     >
// //                       Reject
// //                     </button>
// //                   )}
// //                 </td>
// //               </tr>
// //             ))}
// //           </tbody>
// //         </table>
// //       </div>

// //       <ConfirmModal
// //         open={confirmOpen}
// //         title="Confirm Action"
// //         message={
// //           selectedStatus === "rejected"
// //             ? "Please provide a reason for rejection"
// //             : "Are you sure you want to approve this vendor?"
// //         }
// //         showInput={selectedStatus === "rejected"}
// //         inputValue={rejectReason}
// //         setInputValue={setRejectReason}
// //         onCancel={() => setConfirmOpen(false)}
// //         onConfirm={confirmAction}
// //       />
// //     </div>
// //   );
// // };

// // export default Vendors;



// import { useEffect, useState } from "react";
// import API from "../services/api";
// import ConfirmModal from "../components/ConfirmModal";
// import "./Vendors.css";

// const Vendors = () => {
//   const [vendors, setVendors] = useState([]);
//   const [q, setQ] = useState("");
//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const [selectedVendorId, setSelectedVendorId] = useState(null);
//   const [selectedStatus, setSelectedStatus] = useState("");
//   const [rejectReason, setRejectReason] = useState("");

//   const fetchVendors = async () => {
//     const res = await API.get("/admin/vendors", { params: { q } });
//     setVendors(res.data);
//   };

//   useEffect(() => {
//     fetchVendors();
//   }, [q]);

//   const openModal = (id, status) => {
//     setSelectedVendorId(id);
//     setSelectedStatus(status);
//     setRejectReason("");
//     setConfirmOpen(true);
//   };

//   const confirmAction = async () => {
//     await API.put(`/admin/vendors/${selectedVendorId}/status`, {
//       status: selectedStatus,
//       reason: rejectReason,
//     });
//     setConfirmOpen(false);
//     fetchVendors();
//   };

//   return (
//     <div className="vendors-page">
//       <h2>Vendor Management</h2>
//       <p className="subtitle">Manage and monitor mess partners on the platform</p>

//       <input
//         className="search"
//         placeholder="Search vendors by name, owner or city..."
//         value={q}
//         onChange={(e) => setQ(e.target.value)}
//       />

//       <div className="vendor-list">
//         {vendors.map((v) => (
//           <div className="vendor-card" key={v.id}>
//             <div className="vc-name">
//               <strong>{v.shop_name}</strong>
//               <span>{v.owner_name}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Status</span>
//               <span className={`value ${v.status}`}>{v.status}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Contact</span>
//               <span className="value">{v.phone}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Rating</span>
//               <span className="value">⭐ {v.rating || 0}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Subscriptions</span>
//               <span className="value">{v.subscriptions_count}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Complaints</span>
//               <span className="value">{v.complaints_count}%</span>
//             </div>

//             <div className="vc-action">
//               <button className="link">View Details</button>
//               {v.status !== "approved" && (
//                 <button
//                   className="approve"
//                   onClick={() => openModal(v.id, "approved")}
//                 >
//                   Approve
//                 </button>
//               )}
//               {v.status !== "rejected" && (
//                 <button
//                   className="reject"
//                   onClick={() => openModal(v.id, "rejected")}
//                 >
//                   Reject
//                 </button>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>

//       <ConfirmModal
//         open={confirmOpen}
//         title="Confirm Action"
//         message={
//           selectedStatus === "rejected"
//             ? "Please provide a reason for rejection"
//             : "Approve this vendor?"
//         }
//         showInput={selectedStatus === "rejected"}
//         inputValue={rejectReason}
//         setInputValue={setRejectReason}
//         onCancel={() => setConfirmOpen(false)}
//         onConfirm={confirmAction}
//       />
//     </div>
//   );
// };

// export default Vendors;



// import { useEffect, useState } from "react";
// import API from "../services/api";
// import VendorDetails from "./VendorDetails";
// import "./Vendors.css";

// const Vendors = () => {
//   const [vendors, setVendors] = useState([]);
//   const [search, setSearch] = useState("");
//   const [selectedVendor, setSelectedVendor] = useState(null);

//   const fetchVendors = async () => {
//     const res = await API.get("/admin/vendors", {
//       params: { q: search },
//     });
//     setVendors(res.data);
//   };

//   useEffect(() => {
//     fetchVendors();
//   }, [search]);

//   return (
//     <div className="vendors-page">
//       <h2>Vendor Management</h2>
//       <p className="subtitle">
//         Manage and monitor mess partners on the platform
//       </p>

//       <input
//         className="search"
//         placeholder="Search vendors by name, owner or city..."
//         value={search}
//         onChange={(e) => setSearch(e.target.value)}
//       />

//       <div className="vendor-list">
//         {vendors.map((v) => (
//           <div
//             className="vendor-card hover-card"
//             key={v.id}
//           >
//             <div className="vc-name">
//               <strong>{v.shop_name}</strong>
//               <span>{v.owner_name}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Status</span>
//               <span className={`value ${v.status}`}>
//                 {v.status}
//               </span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Contact</span>
//               <span className="value">{v.phone}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Rating</span>
//               <span className="value rating">⭐ {v.rating || 0}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Subscriptions</span>
//               <span className="value">{v.subscriptions_count || 0}</span>
//             </div>

//             <div className="vc-col">
//               <span className="label">Complaints</span>
//               <span className="value">{v.complaints_count || 0}%</span>
//             </div>

//             <div className="vc-action">
//               <button
//                 className="link"
//                 onClick={() => setSelectedVendor(v)}
//               >
//                 View Details
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       {selectedVendor && (
//         <VendorDetails
//           vendor={selectedVendor}
//           onClose={() => setSelectedVendor(null)}
//           refresh={fetchVendors}
//         />
//       )}
//     </div>
//   );
// };

// export default Vendors;


import { useEffect, useState } from "react";
import API from "../services/api";
import "./Vendors.css";

const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  // 🔹 suspend reason states
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState("");

  const fetchVendors = async () => {
    const res = await API.get("/admin/vendors", {
      params: { q: search },
    });
    setVendors(res.data);
  };

  useEffect(() => {
    fetchVendors();
  }, [search]);

  const openDetails = async (vendor) => {
    const res = await API.get(`/admin/vendors/${vendor.id}`);
    setSelected(res.data);
  };

  const approveVendor = async () => {
    await API.put(`/admin/vendors/${selected.id}/status`, {
      status: "approved",
    });
    setSelected(null);
    fetchVendors();
  };

  const confirmSuspend = async () => {
    if (!reason.trim()) {
      alert("Please enter suspend reason");
      return;
    }

    await API.put(`/admin/vendors/${selected.id}/status`, {
      status: "rejected",
      reason: reason,
    });

    setShowReason(false);
    setReason("");
    setSelected(null);
    fetchVendors();
  };

  return (
    <div className="vendors-page">
      <h2>Vendor Management</h2>
      <p className="subtitle">
        Manage and monitor mess partners on the platform
      </p>

      <input
        className="search"
        placeholder="Search vendors by name, owner or city..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="vendor-list">
        {vendors.map((v) => (
          <div className="vendor-card hover-card" key={v.id}>
            <div className="vc-name">
              <strong>{v.shop_name}</strong>
              <span>{v.owner_name}</span>
            </div>

            <div className="vc-col">
              <span className="label">Status</span>
              <span className={`value ${v.status}`}>{v.status}</span>
            </div>

            <div className="vc-col">
              <span className="label">Contact</span>
              <span className="value">{v.phone}</span>
            </div>

            <div className="vc-col">
              <span className="label">Location</span>
              <span className="value">{v.location}</span>
            </div>

            <div className="vc-action">
              <button className="link" onClick={() => openDetails(v)}>
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= DRAWER ================= */}
      {selected && (
        <div className="drawer-overlay" onClick={() => setSelected(null)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <h3>Vendor Details</h3>

            <div className="vd-header">
              <div className="avatar">
                {selected.shop_name?.[0]}
              </div>
              <div>
                <strong>{selected.shop_name}</strong>
                <p>{selected.owner_name}</p>
              </div>
            </div>

            <p><b>Phone:</b> {selected.phone}</p>
            <p><b>Location:</b> {selected.location}</p>

            {/* 🔴 SHOW SUSPEND REASON */}
            {selected.status === "rejected" && selected.reject_reason && (
              <div className="reject-reason">
                <b>Suspend Reason</b>
                <p>{selected.reject_reason}</p>
              </div>
            )}

            {/* ✅ APPROVE ONLY IF NOT APPROVED */}
            {selected.status !== "approved" && (
              <button className="approve-btn" onClick={approveVendor}>
                Approve Vendor
              </button>
            )}

            {/* ❌ SUSPEND ONLY IF NOT REJECTED */}
            {selected.status !== "rejected" && (
              <button
                className="danger"
                onClick={() => {
                  setReason("");
                  setShowReason(true);
                }}
              >
                Suspend Vendor
              </button>
            )}

            <button className="close" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* ============ SUSPEND REASON MODAL ============ */}
      {showReason && (
        <div className="drawer-overlay">
          <div className="reason-modal">
            <h4>Suspend Vendor</h4>

            <textarea
              placeholder="Enter suspend reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="reason-actions">
              <button
                className="close"
                onClick={() => setShowReason(false)}
              >
                Cancel
              </button>

              <button
                className="danger"
                onClick={confirmSuspend}
              >
                Confirm Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vendors;

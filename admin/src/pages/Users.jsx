import { useEffect, useState } from "react";
import API from "../services/api";
import "./Users.css";



const Users = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [selected, setSelected] = useState(null);

  // 🔴 block reason states
  const [showReason, setShowReason] = useState(false);
  const [blockReason, setBlockReason] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const usersRes = await API.get("/admin/users");
    const statsRes = await API.get("/admin/users/stats");
    setUsers(usersRes.data);
    setStats(statsRes.data);
  };

  /* ================= BLOCK / UNBLOCK ================= */
  const toggleStatus = async () => {
    // 👉 if active → ask reason
    if (selected.status === "active") {
      setBlockReason("");
      setShowReason(true);
      return;
    }

    // 👉 unblock directly
    await API.put(`/admin/users/${selected.id}/status`, {
      status: "active",
    });

    setSelected(null);
    fetchAll();
  };

  const confirmBlock = async () => {
    if (!blockReason.trim()) {
      alert("Please enter block reason");
      return;
    }

    await API.put(`/admin/users/${selected.id}/status`, {
      status: "blocked",
      reason: blockReason,
    });

    setShowReason(false);
    setSelected(null);
    setBlockReason("");
    fetchAll();
  };

  return (
    <div className="users-page">
      {/* HEADER */}
      <h2>User Management</h2>
      <p className="subtitle">View and manage platform users</p>

      {/* STATS */}
      <div className="user-stats">
        <div className="stat">Total <b>{stats.total || 0}</b></div>
        <div className="stat green">Active <b>{stats.active || 0}</b></div>
        <div className="stat red">Blocked <b>{stats.blocked || 0}</b></div>
        <div className="stat blue">New <b>{stats.newWeek || 0}</b></div>
      </div>

      {/* USER LIST */}
      <div className="user-list">
        {users.map((u) => (
          <div className="user-row" key={u.id}>
            <div className="user-name">
              <strong>{u.name}</strong>
              <span>{u.user_number}</span>
            </div>

            <div className="user-col">
              <span className="col-label">Status</span>
              <span className={`status-badge ${u.status}`}>
                {u.status === "active" ? "Active" : "Blocked"}
              </span>
            </div>

            <div className="user-col">
              <span className="col-label">Orders</span>
              <span className="col-value">30</span>
            </div>

            <div className="user-col">
              <span className="col-label">Location</span>
              <span className="col-value">Mumbai</span>
            </div>

            <div className="user-col">
              <span className="col-label">Subscriptions</span>
              <span className="col-value">145</span>
            </div>

            <div className="user-col">
              <span className="col-label">Joined</span>
              <span className="col-value">
                {new Date(u.created_at).toLocaleDateString()}
              </span>
            </div>

            <div className="user-action">
              <button className="view-btn" onClick={() => setSelected(u)}>
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= RIGHT DRAWER ================= */}
      {selected && (
        <div className="drawer-overlay" onClick={() => setSelected(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <h3>User Details</h3>

            <div className="drawer-profile">
              <div className="drawer-avatar">
                {selected.name?.[0]}
              </div>
              <strong>{selected.name}</strong>
            </div>

            <div className="drawer-info">
              <p><b>Email:</b> {selected.email}</p>
              <p><b>Phone:</b> {selected.user_number}</p>
              <p>
                <b>Joined:</b>{" "}
                {new Date(selected.created_at).toDateString()}
              </p>
            </div>

            {selected.status === "blocked" && (
              <div className="reason-box">
                <h4>Blocked Reason</h4>
                <p>
                  {selected.block_reason || "Violation of platform rules"}
                </p>
              </div>
            )}

            <button
              className={selected.status === "active" ? "danger" : "approve-btn"}
              onClick={toggleStatus}
            >
              {selected.status === "active" ? "Block User" : "Unblock User"}
            </button>

            <button className="close-btn" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* ================= BLOCK REASON MODAL ================= */}
      {showReason && (
        <div className="drawer-overlay">
          <div className="reason-modal">
            <h4>Block User</h4>

            <textarea
              placeholder="Enter block reason..."
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />

            <div className="reason-actions">
              <button className="close-btn" onClick={() => setShowReason(false)}>
                Cancel
              </button>

              <button className="danger" onClick={confirmBlock}>
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;

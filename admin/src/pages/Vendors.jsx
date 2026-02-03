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

  // ✅ ADD: helper for files (DOCUMENT IMAGES FIX)
  // ✅ FILE URL RESOLVER (Cloudinary + Local support)
const fileUrl = (path) => {
  if (!path) return null;

  // Already full URL (Cloudinary, S3, etc.)
  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  // Local upload (backend static folder)
  return `http://localhost:5000/${path}`;
};


  /* =========================
     FETCH VENDORS
  ========================= */
  const fetchVendors = async () => {
    try {
      const res = await API.get("/admin/vendors", {
        params: { q: search },
      });

      // ✅ normalize id (VERY IMPORTANT)
      const safeData = res.data.map((v) => ({
        ...v,
        id: v.id ?? v.vendor_id,
      }));

      setVendors(safeData);
    } catch (err) {
      console.error("Vendor fetch failed", err);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [search]);

  /* =========================
     OPEN DETAILS
  ========================= */
  const openDetails = async (vendor) => {
    if (!vendor?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    try {
      const res = await API.get(`/admin/vendors/${vendor.id}`);

      // ✅ normalize id AGAIN for safety
      setSelected({
        ...res.data,
        id: res.data.vendor_id ?? vendor.id,
      });
    } catch (err) {
      console.error("Vendor detail error", err);
    }
  };

  /* =========================
     APPROVE VENDOR
  ========================= */
  const approveVendor = async () => {
    if (!selected?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    try {
      await API.put(`/admin/vendors/${selected.id}/status`, {
        status: "approved",
      });

      setSelected(null);
      fetchVendors();
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  /* =========================
     REJECT / SUSPEND VENDOR
  ========================= */
  const confirmSuspend = async () => {
    if (!selected?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    if (!reason.trim()) {
      alert("Please enter suspend reason");
      return;
    }

    try {
      await API.put(`/admin/vendors/${selected.id}/status`, {
        status: "rejected",
        reason: reason,
      });

      setShowReason(false);
      setReason("");
      setSelected(null);
      fetchVendors();
    } catch (err) {
      console.error("Reject failed", err);
    }
  };
  const getImageUrl = (path) => {
  if (!path) return null;

  // Cloudinary or external URL
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Local upload
  return `http://localhost:5000/${path}`;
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

            {/* BASIC INFO */}
            <div className="vd-header">
              <div className="avatar">{selected.shop_name?.[0]}</div>
              <div>
                <strong>{selected.shop_name}</strong>
                <p>{selected.owner_name}</p>
              </div>
            </div>

            <p><b>Email:</b> {selected.email || "-"}</p>
            <p><b>Phone:</b> {selected.phone || "-"}</p>
            <p><b>Experience:</b> {selected.experience || "-"}</p>
            <p><b>Description:</b> {selected.description || "-"}</p>

            {/* SERVICE AREA */}
            <hr />
            <h4>Service Area</h4>
            <p><b>Location:</b> {selected.location || "-"}</p>
            <p><b>Town:</b> {selected.town || "-"}</p>
            <p><b>Radius:</b> {selected.service_radius || "-"} km</p>

            {/* FOOD TYPE */}
            <hr />
            <h4>Food Preferences</h4>
            <ul className="food-tags">
              {selected.pure_veg && <li>🌱 Pure Veg</li>}
              {selected.jain_food && <li>🥗 Jain</li>}
              {selected.satvik && <li>🧘 Satvik</li>}
              {selected.special_diet && <li>💪 Special Diet</li>}
            </ul>
            <p><b>Cuisine:</b> {selected.cuisine || "-"}</p>
            <p><b>Onion / Garlic:</b> {selected.onion_garlic || "-"}</p>
            <p><b>Operating Days:</b> {selected.operating_days || "-"}</p>

            {/* MEALS */}
            <hr />
            <h4>Meals Availability</h4>
            <p>Breakfast: {selected.breakfast ? "Yes" : "No"}</p>
            <p>Lunch: {selected.lunch ? "Yes" : "No"}</p>
            <p>Dinner: {selected.dinner ? "Yes" : "No"}</p>

            {/* DOCUMENTS */}
           <hr />
<h4>Documents</h4>

<div className="doc-grid">
  {fileUrl(selected.profile_image) && (
    <img
      src={fileUrl(selected.profile_image)}
      alt="Profile"
      className="doc-img"
      onClick={() => window.open(fileUrl(selected.profile_image))}
    />
  )}

  {fileUrl(selected.fssai_certificate) && (
    <img
      src={fileUrl(selected.fssai_certificate)}
      alt="FSSAI"
      className="doc-img"
      onClick={() => window.open(fileUrl(selected.fssai_certificate))}
    />
  )}

  {fileUrl(selected.gst_certificate) && (
    <img
      src={fileUrl(selected.gst_certificate)}
      alt="GST"
      className="doc-img"
      onClick={() => window.open(fileUrl(selected.gst_certificate))}
    />
  )}

  {fileUrl(selected.shop_act_license) && (
    <img
      src={fileUrl(selected.shop_act_license)}
      alt="Shop Act"
      className="doc-img"
      onClick={() => window.open(fileUrl(selected.shop_act_license))}
    />
  )}
</div>


            {/* BANK DETAILS */}
            <hr />
            <h4>Bank Details</h4>
            <p><b>Account Holder:</b> {selected.account_holder || "-"}</p>
            <p><b>Bank:</b> {selected.bank_name || "-"}</p>
            <p><b>Account No:</b> {selected.account_number || "-"}</p>
            <p><b>IFSC:</b> {selected.ifsc_code || "-"}</p>
            <p><b>Branch:</b> {selected.branch_name || "-"}</p>

            {/* REJECT REASON */}
            {selected.status === "rejected" && selected.reject_reason && (
              <div className="reject-reason">
                <b>Suspend Reason</b>
                <p>{selected.reject_reason}</p>
              </div>
            )}

            {/* ACTION BUTTONS */}
            {selected.status !== "approved" && (
              <button className="approve-btn" onClick={approveVendor}>
                Approve Vendor
              </button>
            )}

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

      {/* ============ SUSPEND MODAL ============ */}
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
              <button className="close" onClick={() => setShowReason(false)}>
                Cancel
              </button>

              <button className="danger" onClick={confirmSuspend}>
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
